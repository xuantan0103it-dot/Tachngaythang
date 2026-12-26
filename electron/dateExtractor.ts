import { GoogleGenAI, Type } from "@google/genai";

// Quy tắc trích xuất ngày tháng (prompt, schema, danh sách model, hậu xử lý) được giữ
// nguyên văn từ server.ts của công cụ "BT NGÀY THÁNG 2.2". Không sửa nội dung nếu không có yêu cầu.

// Officially supported, active models (prioritizing fastest, highest quality models)
const MODELS_TO_TRY = [
  "gemini-3.8-flash",
  "gemini-flash-latest",
  "gemini-3.1-flash-lite",
];

async function generateWithRetryAndFallback(
  ai: GoogleGenAI,
  mimeType: string,
  base64Data: string,
  promptText: string,
  schema: any,
  model: string
) {
  let lastError: any = null;

  for (const modelName of model ? [model] : MODELS_TO_TRY) {
    try {
      console.log(`[Gemini] Attempting extraction with model: ${modelName}...`);

      const config: any = {
        responseMimeType: "application/json",
        responseSchema: schema,
      };

      // Set thinkingLevel to LOW for gemini-3.8-flash to minimize processing latency
      if (modelName === "gemini-3.8-flash") {
        config.thinkingConfig = { thinkingLevel: "LOW" };
      }

      const generatePromise = ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: promptText,
            },
          ],
        },
        config,
      });

      // 75s timeout per model attempt to allow complex or scanned PDFs sufficient processing time
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error(`TIMEOUT_MODEL_${modelName}`)), 75000)
      );

      const response = await Promise.race([generatePromise, timeoutPromise]);
      console.log(`[Gemini] Successfully generated content with ${modelName}`);
      return response;
    } catch (err: any) {
      lastError = err;
      console.warn(`[Gemini Error] ${modelName} failed:`, err?.message || err);
      // Immediately proceed to the next fallback model
      continue;
    }
  }

  throw lastError || new Error("SERVICE_UNAVAILABLE");
}

export async function extractDates(
  request: { base64Data: string; mimeType: string },
  apiKey: string,
  model = ""
): Promise<{ status: number; body: any }> {
  if (!apiKey) return { status: 401, body: { error: "API_KEY_ERROR" } };
  try {
    const { base64Data, mimeType } = request;
    const ai = new GoogleGenAI({ apiKey });

    const schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          hoSoSo: {
            type: Type.STRING,
            description: "Số hồ sơ, mã hồ sơ hoặc số ký hiệu văn bản tìm thấy (Ví dụ: 01, HS-001, 123/QĐ-UBND...).",
          },
          ngayBatDau: {
            type: Type.STRING,
            description: "Ngày bắt đầu hoặc ngày sớm nhất của hồ sơ/văn bản (ngày bắt đầu hiệu lực, ngày ký văn bản sớm nhất, ngày mở hồ sơ). Định dạng DD/MM/YYYY. BẮT BUỘC PHẢI CÓ.",
          },
          ngayKetThuc: {
            type: Type.STRING,
            description: "Ngày kết thúc hoặc ngày muộn nhất của hồ sơ/văn bản (ngày kết thúc hiệu lực, ngày ký văn bản muộn nhất, ngày đóng hồ sơ). Định dạng DD/MM/YYYY. BẮT BUỘC PHẢI CÓ: Nếu hồ sơ chỉ có 1 ngày duy nhất thì gán bằng chính ngayBatDau, tuyệt đối không để trống.",
          },
          soTrang: {
            type: Type.INTEGER,
            description: "Số trang thực tế của hồ sơ/văn bản (hoặc số tờ/số trang ghi trong văn bản).",
          },
        },
        required: ["hoSoSo", "ngayBatDau", "ngayKetThuc", "soTrang"],
      },
    };

    const promptText = `Bạn là một chuyên gia bóc tách dữ liệu hồ sơ lưu trữ và văn bản hành chính Việt Nam.
YÊU CẦU TỐI QUAN TRỌNG:
PHẢI LẤY ĐỦ CẢ NGÀY BẮT ĐẦU VÀ NGÀY KẾT THÚC cho từng hồ sơ/văn bản trong toàn bộ file PDF.
Nhiệm vụ của bạn là đọc và phân tích TOÀN BỘ tất cả các trang của file PDF đính kèm (từ trang đầu tiên đến trang cuối cùng), bóc tách đầy đủ thông tin của TẤT CẢ các hồ sơ/văn bản tìm thấy.

QUY TẮC BÓC TÁCH CHI TIẾT:
1. "hoSoSo":
   - Tìm số hiệu hồ sơ (ví dụ: 01, 02, HS-001, ...) hoặc số quyết định, số văn bản (ví dụ: 123/QĐ-UBND, 45/BC-STNMT).
   - Ưu tiên số hồ sơ ghi trên Bìa hồ sơ ("Hồ sơ số: ...") hoặc góc trên của văn bản.

2. "ngayBatDau" (Ngày bắt đầu) & "ngayKetThuc" (Ngày kết thúc) - BẮT BUỘC LẤY ĐỦ CẢ HAI:
   - Nếu có Bìa hồ sơ hoặc Mục lục hồ sơ:
     + Lấy ngày bắt đầu và ngày kết thúc ghi rõ trên bìa/mục lục (thường ghi "Thời gian bắt đầu: ...", "Thời gian kết thúc: ...", "Từ ngày ... đến ngày ...").
   - Nếu là tập hồ sơ gồm nhiều tài liệu/văn bản liên tiếp:
     + "ngayBatDau" là ngày của văn bản/tờ trình/quyết định có mốc thời gian SỚM NHẤT trong tập hồ sơ.
     + "ngayKetThuc" là ngày của văn bản/nghiệm thu/quyết định có mốc thời gian MUỘN NHẤT trong tập hồ sơ.
   - NẾU HỒ SƠ HOẶC VĂN BẢN CHỈ CÓ 1 MỐC THỜI GIAN DUY NHẤT (ví dụ văn bản đơn lẻ, quyết định chỉ có 1 ngày ban hành/ngày ký):
     + BẮT BUỘC gán "ngayKetThuc" BẰNG CHÍNH "ngayBatDau" (Ví dụ: ngayBatDau là "15/03/2023" thì ngayKetThuc cũng là "15/03/2023").
     + TUYỆT ĐỐI KHÔNG ĐƯỢC ĐỂ TRỐNG TRƯỜNG "ngayKetThuc". Cả hai trường đều phải có ngày dạng DD/MM/YYYY.
   - Chuyển đổi định dạng ngày:
     + Nếu ghi chữ "ngày 05 tháng 9 năm 2022" -> "05/09/2022".
     + Nếu ghi tháng/năm "từ tháng 3/2022 đến tháng 11/2022" -> ngayBatDau: "01/03/2022", ngayKetThuc: "30/11/2022" (hoặc ngày cụ thể trong tài liệu).

3. "soTrang":
   - Số lượng trang thực tế của hồ sơ/văn bản cụ thể đó (dựa vào số trang thực tế của hồ sơ đó hoặc số trang/số tờ ghi trong văn bản). Trả về số nguyên.

Trả về kết quả dưới dạng mảng JSON. Đảm bảo mỗi phần tử BẮT BUỘC PHẢI CÓ ĐẦY ĐỦ các trường trên.`;

    const response = await generateWithRetryAndFallback(
      ai,
      mimeType,
      base64Data,
      promptText,
      schema,
      model
    );

    const textResponse = response.text;
    if (!textResponse) {
      return { status: 500, body: { error: "EMPTY_RESPONSE" } };
    }

    let cleanedText = textResponse.trim();
    if (cleanedText.startsWith("```json")) {
      cleanedText = cleanedText.slice(7);
    } else if (cleanedText.startsWith("```")) {
      cleanedText = cleanedText.slice(3);
    }
    if (cleanedText.endsWith("```")) {
      cleanedText = cleanedText.slice(0, -3);
    }
    cleanedText = cleanedText.trim();

    // Extract innermost or matching JSON array or object if surrounded by extra text
    const firstBracket = cleanedText.indexOf("[");
    const firstBrace = cleanedText.indexOf("{");
    if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
      const lastBracket = cleanedText.lastIndexOf("]");
      if (lastBracket > firstBracket) {
        cleanedText = cleanedText.substring(firstBracket, lastBracket + 1);
      }
    } else if (firstBrace !== -1) {
      const lastBrace = cleanedText.lastIndexOf("}");
      if (lastBrace > firstBrace) {
        cleanedText = cleanedText.substring(firstBrace, lastBrace + 1);
      }
    }

    let parsed: any;
    try {
      parsed = JSON.parse(cleanedText);
    } catch (parseErr) {
      console.error("JSON parse error on text:", cleanedText);
      return { status: 500, body: { error: "INVALID_JSON_FORMAT" } };
    }

    let data = Array.isArray(parsed) ? parsed : [parsed];

    // Post-process to strictly guarantee both start and end date are present and strings are clean
    data = data.map((item: any) => {
      let ngayBatDau = String(item.ngayBatDau || "").trim();
      let ngayKetThuc = String(item.ngayKetThuc || "").trim();

      if (!ngayKetThuc || ngayKetThuc.toLowerCase() === "unknown" || ngayKetThuc.toLowerCase() === "null") {
        ngayKetThuc = ngayBatDau;
      }
      if (!ngayBatDau || ngayBatDau.toLowerCase() === "unknown" || ngayBatDau.toLowerCase() === "null") {
        ngayBatDau = ngayKetThuc;
      }

      return {
        ...item,
        ngayBatDau,
        ngayKetThuc,
      };
    });

    return { status: 200, body: { data } };
  } catch (error: any) {
    console.error("Server Gemini extraction error:", error);
    let errorMessage = error?.message || "An error occurred during processing.";

    // If error.message is stringified JSON containing error details
    try {
      const parsedError = JSON.parse(errorMessage);
      if (parsedError?.error?.message) {
        errorMessage = parsedError.error.message;
      }
    } catch {
      // Not JSON string, keep as is
    }

    return { status: 500, body: { error: errorMessage } };
  }
}
