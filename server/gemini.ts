import { GoogleGenAI } from "@google/genai";

export const GEMINI_MODEL = "gemini-helium";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("MISSING_GEMINI_API_KEY");
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedClient;
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("MISSING_GEMINI_API_KEY")) {
    return {
      status: 503,
      message:
        "Hệ thống phân tích AI chưa sẵn sàng. Vui lòng kiểm tra khóa GEMINI_API_KEY trong phần Settings > Secrets.",
    };
  }
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 403,
      message:
        "Khóa API Gemini không hợp lệ hoặc chưa đủ quyền truy cập. Vui lòng kiểm tra lại trong Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message:
        "Hạn mức yêu cầu AI tạm thời đạt giới hạn. Vui lòng đợi ít phút rồi thử lại hoặc kiểm tra gói khóa API.",
    };
  }
  if (raw.includes("NOT_FOUND") || raw.includes("404")) {
    return {
      status: 404,
      message: "Không tìm thấy mô hình AI được cấu hình. Vui lòng thử lại sau.",
    };
  }
  return {
    status: 500,
    message: "Không thể hoàn tất phân tích lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.",
  };
}
