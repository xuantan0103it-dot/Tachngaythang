
import { ExtractedData, ProcessedRecord, DateFormatType } from "./types";

/**
 * Formats a number to have a leading single quote without any leading zeros padding (e.g., 5 -> "'5").
 */
export const padNumber = (num: string | number | undefined): string => {
  if (num === undefined || num === null || num === '') return "'0";
  
  // Strip any existing quote to be safe
  const cleanNum = String(num).replace(/'/g, '').trim();
  const n = parseInt(cleanNum, 10);
  if (isNaN(n)) return "'0";
  
  // Return with a single quote prefix
  // If n is between 1 and 9 (inclusive), pad with leading zero
  if (n >= 1 && n <= 9) {
    return `'${String(n).padStart(2, '0')}`;
  }
  return `'${n}`;
};

/**
 * Normalizes a date string to DD/M/YYYY or DD/MM/YYYY.
 * Handles Vietnamese date strings ("ngày 15 tháng 03 năm 2023"), DD/MM/YYYY, YYYY-MM-DD, etc.
 */
export const normalizeDate = (d: string | undefined | null, padMonth = false): string => {
  if (!d) return "";
  let cleanD = String(d).trim();
  if (cleanD === "" || cleanD.toLowerCase() === "unknown" || cleanD.toLowerCase() === "null") return "";

  // 1. Check for Vietnamese text like: "ngày 15 tháng 03 năm 2023" or "ngày 05/09/2021"
  const textMatch = cleanD.match(/(?:ngày\s+)?(\d{1,2})[\s/.-]+(?:tháng\s+)?(\d{1,2})[\s/.-]+(?:năm\s+)?(\d{4})/i);
  if (textMatch) {
    const day = textMatch[1].padStart(2, '0');
    const rawMonth = textMatch[2];
    const mVal = parseInt(rawMonth, 10);
    const year = textMatch[3];
    let month = rawMonth;

    if (padMonth) {
      month = String(mVal).padStart(2, '0');
    } else if (!isNaN(mVal)) {
      if (mVal >= 1 && mVal <= 2) {
        month = String(mVal).padStart(2, '0');
      } else if (mVal >= 3 && mVal <= 12) {
        month = String(mVal);
      }
    }
    return `${day}/${month}/${year}`;
  }

  // 2. Check for standard separators
  cleanD = cleanD.replace(/[-.]/g, '/');
  const parts = cleanD.split('/');
  if (parts.length === 3) {
    let day = parts[0];
    let rawMonth = parts[1];
    let year = parts[2];

    // If format is YYYY/MM/DD
    if (parts[0].length === 4) {
      year = parts[0];
      rawMonth = parts[1];
      day = parts[2];
    }

    day = day.padStart(2, '0');
    const mVal = parseInt(rawMonth, 10);
    let month = rawMonth;

    if (padMonth) {
      month = String(mVal).padStart(2, '0');
    } else if (!isNaN(mVal)) {
      if (mVal >= 1 && mVal <= 2) {
        month = String(mVal).padStart(2, '0');
      } else if (mVal >= 3 && mVal <= 12) {
        month = String(mVal);
      }
    }
    return `${day}/${month}/${year}`;
  }

  return cleanD;
};

/**
 * Formats the date range based on configuration.
 * CRITICAL REQUIREMENT: "lấy đủ ngày bắt đầu và ngày kết thúc"
 * Always produces both Start Date and End Date.
 */
export const formatDateRange = (start: string, end: string, format: DateFormatType = 'quoted'): string => {
  // If end date is missing or empty, fallback to start date so BOTH are always present!
  const hasValidStart = !!start && start.trim() !== "" && start !== "Unknown";
  const hasValidEnd = !!end && end.trim() !== "" && end !== "Unknown";

  let effectiveStart = hasValidStart ? start : (hasValidEnd ? end : "");
  let effectiveEnd = hasValidEnd ? end : (hasValidStart ? start : "");

  if (!effectiveStart && !effectiveEnd) {
    return "";
  }

  const isFullZero = format === 'fullZero';
  const s = normalizeDate(effectiveStart, isFullZero);
  const e = normalizeDate(effectiveEnd, isFullZero);

  const toISO = (d: string): string => {
    const parts = d.split('/');
    if (parts.length === 3) {
      const day = parts[0].padStart(2, '0');
      const month = parts[1].padStart(2, '0');
      const year = parts[2];
      return `${year}-${month}-${day}`;
    }
    return d;
  };

  switch (format) {
    case 'quoted':
      // Standard Excel format with single quote prefix
      return `'${s} - ${e}`;
    case 'fullZero':
      // Excel format with full 2-digit months (01/01/2023 - 31/12/2023)
      return `'${s} - ${e}`;
    case 'plain':
      return `${s} - ${e}`;
    case 'startOnly':
      return s;
    case 'iso':
      return `${toISO(s)} - ${toISO(e)}`;
    default:
      return `'${s} - ${e}`;
  }
};

export const transformData = (fileName: string, raw: ExtractedData, format: DateFormatType = 'quoted'): ProcessedRecord => {
  // Ensure both start and end date are populated
  const rawStart = (raw.ngayBatDau || "").trim();
  const rawEnd = (raw.ngayKetThuc || "").trim();

  const finalStart = rawStart || rawEnd;
  const finalEnd = rawEnd || rawStart;

  return {
    id: crypto.randomUUID(),
    fileName,
    hoSoSo: raw.hoSoSo || "N/A",
    rawDateStart: finalStart,
    rawDateEnd: finalEnd,
    formattedDateRange: formatDateRange(finalStart, finalEnd, format),
    formattedPageCount: padNumber(raw.soTrang),
  };
};
