import { PDFDocument } from 'pdf-lib';
import { ExtractedData } from "./types";

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1] || "";
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// Thay cho lệnh gọi máy chủ của bản web: gửi qua tiến trình chính, vẫn hủy được khi quá giờ.
const sendToMain = (body: unknown, signal: AbortSignal) =>
  new Promise<Response>((resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
    window.desktop.extractDates(body).then((r) => resolve(new Response(JSON.stringify(r.body), { status: r.status })), reject);
  });

/**
 * Sends a single PDF file or PDF chunk blob to the backend endpoint with automatic retries.
 * All Gemini API calls are strictly executed on the server side.
 */
const sendPdfChunkWithRetry = async (
  fileOrBlob: File | Blob,
  fileName: string,
  maxRetries = 2
): Promise<ExtractedData[]> => {
  const base64Data = await blobToBase64(fileOrBlob);
  let lastError: any = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      try {
        controller.abort(new Error("REQUEST_TIMEOUT"));
      } catch {
        controller.abort();
      }
    }, 120000); // 120s timeout per attempt for large PDFs

    try {
      const response = await sendToMain({ base64Data, mimeType: "application/pdf", fileName }, controller.signal);

      const responseText = await response.text();
      let result: any = null;

      try {
        result = JSON.parse(responseText);
      } catch {
        if (
          responseText.includes("<!DOCTYPE") ||
          responseText.includes("<html") ||
          responseText.includes("warmup")
        ) {
          throw new Error("SERVICE_UNAVAILABLE");
        }
        throw new Error("INVALID_JSON_FORMAT");
      }

      if (!response.ok) {
        const errorMsg = result?.error || `HTTP ${response.status} - ${response.statusText}`;
        if (
          errorMsg.includes("503") ||
          errorMsg.includes("SERVICE_UNAVAILABLE") ||
          errorMsg.includes("high demand") ||
          errorMsg.includes("TIMEOUT") ||
          errorMsg.includes("UNAVAILABLE")
        ) {
          throw new Error("SERVICE_UNAVAILABLE");
        }
        if (errorMsg.includes("429") || errorMsg.includes("quota") || errorMsg.includes("resource_exhausted")) {
          throw new Error("QUOTA_EXHAUSTED");
        }
        throw new Error(errorMsg);
      }

      if (!result || !result.data) {
        throw new Error("EMPTY_RESPONSE");
      }

      return result.data as ExtractedData[];
    } catch (err: any) {
      lastError = err;
      const errMsg = String(err?.message || "").toLowerCase();
      const isTransientNetwork =
        err?.name === "AbortError" ||
        errMsg.includes("failed to fetch") ||
        errMsg.includes("networkerror") ||
        errMsg.includes("network_error") ||
        errMsg.includes("load failed") ||
        errMsg.includes("503") ||
        errMsg.includes("service_unavailable") ||
        errMsg.includes("timeout");

      if (isTransientNetwork && attempt < maxRetries) {
        console.warn(`Extraction chunk attempt ${attempt + 1} failed (${err.message}). Retrying in 1.5s...`);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw lastError;
};

/**
 * Helper to parse a DD/MM/YYYY date string into a timestamp for comparison.
 */
function parseDateParts(dateStr: string): number {
  if (!dateStr) return 0;
  const match = dateStr.match(/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if (match) {
    const day = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const year = parseInt(match[3], 10);
    return new Date(year, month - 1, day).getTime();
  }
  return 0;
}

/**
 * Merges records extracted across multiple chunks that belong to the same dossier.
 */
function mergeChunkRecords(records: ExtractedData[]): ExtractedData[] {
  if (records.length <= 1) return records;

  const mergedMap = new Map<string, ExtractedData>();

  for (const r of records) {
    const key = (r.hoSoSo || "").trim().toLowerCase();
    if (!key || key === "n/a") {
      mergedMap.set(`rec_${Math.random()}`, { ...r });
      continue;
    }

    if (!mergedMap.has(key)) {
      mergedMap.set(key, { ...r });
    } else {
      const existing = mergedMap.get(key)!;

      const tStartExisting = parseDateParts(existing.ngayBatDau);
      const tStartNew = parseDateParts(r.ngayBatDau);
      if (tStartNew > 0 && (tStartExisting === 0 || tStartNew < tStartExisting)) {
        existing.ngayBatDau = r.ngayBatDau;
      }

      const tEndExisting = parseDateParts(existing.ngayKetThuc);
      const tEndNew = parseDateParts(r.ngayKetThuc);
      if (tEndNew > 0 && (tEndExisting === 0 || tEndNew > tEndExisting)) {
        existing.ngayKetThuc = r.ngayKetThuc;
      }

      const p1 = parseInt(String(existing.soTrang || 0), 10) || 0;
      const p2 = parseInt(String(r.soTrang || 0), 10) || 0;
      existing.soTrang = Math.max(p1, p2);
    }
  }

  return Array.from(mergedMap.values());
}

/**
 * Main extraction function with intelligent PDF processing.
 */
export const extractPdfData = async (
  file: File,
  onChunk?: (done: number, total: number) => void
): Promise<ExtractedData[]> => {
  const MAX_DIRECT_SIZE = 8 * 1024 * 1024; // 8MB threshold for direct upload
  const MAX_DIRECT_PAGES = 10; // Direct upload up to 10 pages without chunking

  try {
    let shouldChunk = file.size > MAX_DIRECT_SIZE;
    let totalPages = 1;
    let srcDoc: PDFDocument | null = null;

    try {
      const arrayBuffer = await file.arrayBuffer();
      srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      totalPages = srcDoc.getPageCount();
      if (totalPages > MAX_DIRECT_PAGES || file.size > MAX_DIRECT_SIZE) {
        shouldChunk = true;
      }
    } catch (pdfErr) {
      console.warn("Could not inspect PDF pages with pdf-lib, falling back to direct upload:", pdfErr);
      shouldChunk = false;
    }

    let rawResults: ExtractedData[] = [];

    if (!shouldChunk || !srcDoc || totalPages <= 1) {
      rawResults = await sendPdfChunkWithRetry(file, file.name);
    } else {
      console.log(`PDF has ${totalPages} pages (${(file.size / 1024 / 1024).toFixed(1)}MB). Chunking into batches of 10 pages...`);

      const pagesPerChunk = 10;
      const allResults: ExtractedData[] = [];

      for (let startPage = 0; startPage < totalPages; startPage += pagesPerChunk) {
        onChunk?.(startPage / pagesPerChunk, Math.ceil(totalPages / pagesPerChunk));
        const endPage = Math.min(startPage + pagesPerChunk, totalPages);
        const pageIndices: number[] = [];
        for (let i = startPage; i < endPage; i++) {
          pageIndices.push(i);
        }

        const chunkDoc = await PDFDocument.create();
        const copiedPages = await chunkDoc.copyPages(srcDoc, pageIndices);
        copiedPages.forEach((page) => chunkDoc.addPage(page));

        const chunkBytes = await chunkDoc.save();
        const chunkBlob = new Blob([chunkBytes as BlobPart], { type: "application/pdf" });

        const chunkResults = await sendPdfChunkWithRetry(
          chunkBlob,
          `${file.name}_part_${startPage + 1}-${endPage}.pdf`
        );
        allResults.push(...chunkResults);
      }

      rawResults = mergeChunkRecords(allResults);
    }

    return rawResults.map((item) => {
      let start = (item.ngayBatDau || "").trim();
      let end = (item.ngayKetThuc || "").trim();

      if (!end || end.toLowerCase() === "unknown" || end === "null") {
        end = start;
      }
      if (!start || start.toLowerCase() === "unknown" || start === "null") {
        start = end;
      }

      return {
        ...item,
        ngayBatDau: start,
        ngayKetThuc: end,
      };
    });
  } catch (error: any) {
    console.error("Error extraction PDF:", error);

    let message = "";
    if (typeof error === "string") {
      message = error;
    } else if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === "object" && error !== null) {
      if (error.error && error.error.message) {
        message = error.error.message;
      } else if (error.message) {
        message = error.message;
      } else {
        message = JSON.stringify(error);
      }
    }

    const normalizedMessage = message.toLowerCase();
    const errorName = String(error?.name || "").toLowerCase();

    if (
      normalizedMessage.includes("abort") ||
      normalizedMessage.includes("timeout") ||
      normalizedMessage.includes("signal is aborted") ||
      errorName.includes("abort")
    ) {
      throw new Error("SERVICE_UNAVAILABLE");
    }

    if (
      normalizedMessage.includes("413") ||
      normalizedMessage.includes("too large") ||
      normalizedMessage.includes("payload")
    ) {
      throw new Error("FILE_TOO_LARGE");
    }

    if (
      normalizedMessage.includes("503") ||
      normalizedMessage.includes("high demand") ||
      normalizedMessage.includes("unavailable") ||
      normalizedMessage.includes("overloaded")
    ) {
      throw new Error("SERVICE_UNAVAILABLE");
    }

    if (
      normalizedMessage.includes("429") ||
      normalizedMessage.includes("quota") ||
      normalizedMessage.includes("resource_exhausted") ||
      normalizedMessage.includes("exhausted")
    ) {
      throw new Error("QUOTA_EXHAUSTED");
    }

    if (normalizedMessage.includes("failed_to_read_file")) throw new Error("FAILED_TO_READ_FILE");
    if (normalizedMessage.includes("empty_response")) throw new Error("EMPTY_RESPONSE");
    if (normalizedMessage.includes("invalid_json_format")) throw new Error("INVALID_JSON_FORMAT");

    if (
      normalizedMessage.includes("403") ||
      normalizedMessage.includes("api_key") ||
      normalizedMessage.includes("permission")
    ) {
      throw new Error("API_KEY_ERROR");
    }

    if (
      normalizedMessage.includes("400") ||
      normalizedMessage.includes("invalid_argument")
    ) {
      throw new Error("BAD_REQUEST");
    }

    if (
      normalizedMessage.includes("network_error") ||
      normalizedMessage.includes("networkerror") ||
      normalizedMessage.includes("failed to fetch") ||
      normalizedMessage.includes("connection refused")
    ) {
      throw new Error("NETWORK_ERROR");
    }

    throw new Error(message || "UNKNOWN_ERROR");
  }
};
