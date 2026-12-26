import { GoogleGenAI } from "@google/genai";

function describeSetupError(message: string): string | null {
  if (/API_KEY_INVALID|API key not valid/i.test(message)) {
    return "Khóa Gemini API không hợp lệ. Mở Cấu hình để nhập lại khóa.";
  }
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|ETIMEDOUT/i.test(message)) {
    return "Không kết nối được tới Google Gemini. Kiểm tra Internet rồi chạy lại.";
  }
  if (/RESOURCE_EXHAUSTED|"code":\s*429/i.test(message)) {
    return "Khóa API đã hết hạn mức sử dụng của model này. Chờ ít phút hoặc chọn model khác trong Cấu hình.";
  }
  return null;
}

// Mọi model Gemini mà khóa này dùng được để đọc tài liệu.
export async function listModels(apiKey: string): Promise<{ id: string; label: string }[]> {
  const ai = new GoogleGenAI({ apiKey });
  const models: { id: string; label: string }[] = [];
  try {
    for await (const m of await ai.models.list({ config: { pageSize: 100 } })) {
      const id = (m.name || "").replace(/^models\//, "");
      if (id.startsWith("gemini") && m.supportedActions?.includes("generateContent")) {
        models.push({ id, label: m.displayName || id });
      }
    }
  } catch (err: any) {
    throw new Error(describeSetupError(err?.message || String(err)) || "Không tải được danh sách model.");
  }
  return models;
}
