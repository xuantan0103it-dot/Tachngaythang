// Lỗi mà file nào cũng sẽ gặp: dừng cả lượt chạy thay vì thử tiếp từng file.
export const isFatal = (text: string) =>
  /API_KEY_ERROR|QUOTA_EXHAUSTED|NETWORK_ERROR|api key not valid|fetch failed|is not found for api/i.test(text);

export const describeError = (error: any): string => {
  if (/api key not valid/i.test(error?.message)) return "Khóa Gemini API không hợp lệ. Mở Cấu hình để nhập lại khóa.";
  if (/fetch failed/i.test(error?.message)) return "Không kết nối được tới Google Gemini. Kiểm tra Internet rồi chạy lại.";
  if (/is not found for api/i.test(error?.message)) return "Khóa API không dùng được model này. Chọn model khác trong Cấu hình.";
  let message = "";
  switch (error.message) {
    case "FILE_TOO_LARGE":
      message = "Dung lượng file quá lớn. Vui lòng nén bớt dung lượng hoặc chia nhỏ file PDF trước khi tải lên.";
      break;
    case "SERVICE_UNAVAILABLE":
      message = "Hệ thống AI đang phản hồi chậm hoặc tạm thời quá tải. Vui lòng đợi vài giây và bấm 'Bắt đầu'.";
      break;
    case "QUOTA_EXHAUSTED":
      message = "Lỗi giới hạn: Bạn đã sử dụng hết hạn mức (quota) của API Gemini. Vui lòng đợi một lát hoặc thử lại sau.";
      break;
    case "API_KEY_ERROR":
      message = "Lỗi xác thực: API Key không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra cấu hình.";
      break;
    case "INVALID_JSON_FORMAT":
      message = "Lỗi định dạng: AI không thể trích xuất dữ liệu có cấu trúc từ file này. Nguyên nhân có thể do file bị mờ, scan lệch hoặc không chứa thông tin hồ sơ.";
      break;
    case "EMPTY_RESPONSE":
      message = "Lỗi phản hồi: AI không trả về dữ liệu nào.";
      break;
    case "FAILED_TO_READ_FILE":
      message = "Lỗi trình duyệt: Không thể đọc file này. Vui lòng thử lại.";
      break;
    case "NETWORK_ERROR":
      message = "Lỗi kết nối mạng hoặc file quá lớn. Vui lòng kiểm tra internet hoặc thử nén file nhỏ hơn.";
      break;
    case "BAD_REQUEST":
      message = "Yêu cầu không hợp lệ. File có thể bị hỏng.";
      break;
    default:
      if (error.message?.includes("Network") || error.message?.includes("fetch")) {
        message = "Lỗi kết nối mạng. Vui lòng kiểm tra đường truyền internet.";
      } else if (error.message?.includes("abort") || error.message?.includes("signal")) {
        message = "Yêu cầu xử lý quá thời gian quy định. Vui lòng bấm 'Bắt đầu' hoặc chia nhỏ file PDF.";
      } else if (error.message) {
        // Display the actual error message instead of generic "system error" if possible
        message = `Lỗi hệ thống: ${error.message}`;
      } else {
        message = "Lỗi hệ thống không xác định. Vui lòng thử lại sau.";
      }
  }
  return message;
};
