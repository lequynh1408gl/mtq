import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { z } from "zod";
import { GEMINI_MODEL, formatGeminiError, getGeminiClient } from "./server/gemini.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const MAX_BASE64_LENGTH = 8 * 1024 * 1024; // ~6MB compressed image cap

const ImagePayloadSchema = z.object({
  base64: z.string().min(50).max(MAX_BASE64_LENGTH),
  mimeType: z
    .string()
    .refine((v) => ALLOWED_IMAGE_MIMES.has(v.toLowerCase()), "Định dạng ảnh không được hỗ trợ."),
});

const HoaAnRequestSchema = z.object({
  image: ImagePayloadSchema,
  fingerName: z.string().max(80).optional(),
  handSide: z.enum(["left", "right", "unknown"]).optional(),
});

const HoaAnCulturalSchema = z.object({
  patternGroup: z.string().min(2).max(100),
  subPattern: z.string().min(2).max(120),
  structuralSummary: z.string().max(1000),
  fingerName: z.string().max(80).optional(),
});

const ThuAnRequestSchema = z.object({
  mode: z.enum(["image", "manual"]),
  leftImage: ImagePayloadSchema.optional(),
  rightImage: ImagePayloadSchema.optional(),
  manualFeatures: z
    .object({
      handElement: z.string().max(60),
      lifeLine: z.string().max(200),
      headLine: z.string().max(200),
      heartLine: z.string().max(200),
      fateLine: z.string().max(200),
      notableMounts: z.string().max(200),
      notes: z.string().max(500).optional(),
    })
    .optional(),
});

const DienAnRequestSchema = z.object({
  image: ImagePayloadSchema,
});

const MinhLuanRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(3000),
      })
    )
    .min(1)
    .max(24),
  contextSummary: z.string().max(4000).optional(),
});

const ContactRequestSchema = z.object({
  fullName: z.string().trim().min(2, "Vui lòng nhập họ tên.").max(100),
  email: z.string().trim().email("Địa chỉ email chưa hợp lệ.").max(150),
  topic: z.string().trim().min(2).max(100),
  message: z.string().trim().min(10, "Nội dung cần ít nhất 10 ký tự.").max(2000),
});

function normalizeMime(mime: string): "image/jpeg" | "image/png" | "image/webp" {
  const lower = mime.toLowerCase();
  if (lower === "image/png") return "image/png";
  if (lower === "image/webp") return "image/webp";
  return "image/jpeg";
}

function safeParseJson<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      return null;
    }
  }
}

const HOA_AN_SYSTEM = `Bạn là chuyên gia phân tích hình thái vân tay (dermatoglyphics) khách quan, khoa học tại MINH TƯỚNG QUÁN.
Nguyên tắc bắt buộc:
1. Chỉ dùng tiếng Việt tự nhiên, dễ hiểu, khách quan.
2. Kiểm tra TRUNG THỰC chất lượng ảnh đầu tiên:
   - Nếu ảnh KHÔNG phải là ảnh đầu ngón tay / vân tay (ví dụ: đồ vật, khuôn mặt, chữ viết, bàn tay quá xa không thấy đường vân), hoặc quá mờ, mất nét, chói lóa, thiếu sáng không phân biệt được đường vân → BẮT BUỘC đặt qualityOk = false và hướng dẫn chụp lại. TUYỆT ĐỐI KHÔNG bịa đặt hay suy đoán dữ liệu vân tay khi không nhìn rõ.
3. Khi qualityOk = true, chỉ mô tả cấu trúc đường vân thực sự quan sát được (Vân hình cung, Vân dạng móc, Vân dạng xoáy; vị trí ước lượng Tâm vân và Giao điểm tam giác theo tọa độ phần trăm 0–100).
4. Không khẳng định IQ, tính cách bẩm sinh cố định, bệnh lý y khoa hay số phận bất biến.`;

const THU_AN_SYSTEM = `Bạn là học giả nghiên cứu nhân tướng bàn tay (Thủ Ấn) theo tinh thần khách quan, văn hóa học tại MINH TƯỚNG QUÁN.
Nguyên tắc bắt buộc:
1. Sử dụng 100% tiếng Việt tự nhiên, sâu sắc, điềm đạm và khoa học.
2. Với chế độ phân tích ảnh (mode = "image"): kiểm tra TRUNG THỰC xem ảnh có phải lòng bàn tay rõ nét, đủ sáng, mở phẳng không bị che khuất hay mờ nhòe không. Nếu không đạt chuẩn → đặt qualityOk = false và nêu lý do + cách chụp lại. TUYỆT ĐỐI KHÔNG tự bịa đường chỉ tay khi ảnh không rõ.
3. Tách biệt rạch ròi:
   - Dữ liệu quan sát hình ảnh thực tế (hình dáng, tỷ lệ, độ sâu/liền mạch của các đường chính và gò bàn tay).
   - Diễn giải truyền thống (luôn mang tính tham khảo giáo dục/giải trí).
4. Với mọi nội dung luận giải (Tính cách, Tình duyên, Sự nghiệp, Tài chính) theo 3 giai đoạn (Tiền vận, Trung vận, Hậu vận): BẮT BUỘC nêu đủ HAI MẶT (Tích cực và Tiêu cực cần lưu ý) kèm lời khuyên cải thiện bản thân thực tế.
5. Không mê tín cực đoan, không chẩn đoán sức khỏe, không định đoạt tuổi thọ hay số phận cố định.`;

const DIEN_AN_SYSTEM = `Bạn là nhà nghiên cứu tỷ lệ gương mặt và văn hóa nhân tướng học cổ điển (Diện Ấn) tại MINH TƯỚNG QUÁN.
Nguyên tắc bắt buộc:
1. Sử dụng 100% tiếng Việt khách quan, nhã nhặn, tôn trọng người dùng.
2. Kiểm tra TRUNG THỰC chất lượng ảnh đầu tiên:
   - Nếu không có khuôn mặt rõ ràng, ảnh quá nghiêng (>20°), thiếu sáng nặng, bị ngược sáng, mờ nhòe hoặc bị che khuất (khẩu trang, kính râm, tay che mặt) → BẮT BUỘC đặt qualityOk = false và hướng dẫn chụp lại. TUYỆT ĐỐI KHÔNG suy đoán hoặc bịa đặt dữ liệu nhân tướng.
3. Tách biệt tuyệt đối giữa:
   - "Quan sát hình ảnh thực tế" (tỷ lệ ước lượng Tam Đình, đặc điểm hình thái Ngũ Quan nhìn thấy được).
   - "Diễn giải truyền thống" (luôn gắn tinh thần tham khảo văn hóa, giáo dục, không mê tín).
4. Không bình phẩm ngoại hình gây tự ti, không phán xét đạo đức, không chẩn đoán sức khỏe, IQ hay số phận cố định. Luôn kèm ưu điểm, nhược điểm cần lưu ý và hướng rèn luyện tích cực.`;

const MINH_LUAN_SYSTEM = `Bạn là **Minh Luận** — học giả AI của nền tảng **MINH TƯỚNG QUÁN** (*"Quan sát dấu ấn – Khám phá tri thức."*).
Phong cách trả lời:
- 100% tiếng Việt chuẩn mực, ấm áp, điềm đạm, sâu sắc, súc tích và khách quan.
- Hiểu sâu cả 3 lĩnh vực: Hoa Ấn (vân tay / dermatoglyphics), Thủ Ấn (chỉ tay / gò bàn tay / dáng tay ngũ hành), Diện Ấn (Tam Đình, Ngũ Nhạc, Tứ Độc, Ngũ Quan, Thập Nhị Cung, Bách Tuế Lưu Niên).
- LUÔN tách biệt rõ ràng giữa *góc nhìn khoa học / quan sát thực tế* và *diễn giải nhân tướng học truyền thống* (gắn tinh thần "Luận giải tham khảo – mang tính giáo dục và giải trí").
- Luôn trình bày cân bằng hai mặt: điểm mạnh nên phát huy và điểm cần lưu ý để hoàn thiện bản thân.
- Tuyệt đối KHÔNG mê tín cực đoan, KHÔNG chẩn đoán bệnh lý y khoa, KHÔNG gán nhãn IQ hay số phận cố định, KHÔNG gợi ý bùa chú hay mua lễ giải hạn.
- Trình bày thoáng đãng bằng các đoạn ngắn, gạch đầu dòng rõ ràng khi cần.`;

async function createApp() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "MINH TƯỚNG QUÁN" });
  });

  // Module 1: Hoa Ấn - Fingerprint Analysis
  app.post("/api/analyze/hoa-an", async (req, res) => {
    const parsed = HoaAnRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Dữ liệu ảnh gửi lên không hợp lệ hoặc vượt quá giới hạn." });
      return;
    }

    try {
      const ai = getGeminiClient();
      const { image, fingerName, handSide } = parsed.data;
      const sideLabel =
        handSide === "left" ? "tay trái" : handSide === "right" ? "tay phải" : "chưa rõ bên";

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction: HOA_AN_SYSTEM,
        input: [
          {
            type: "image",
            mime_type: normalizeMime(image.mimeType),
            data: image.base64,
          },
          {
            type: "text",
            text: `Hãy kiểm tra chất lượng ảnh đầu tiên rồi phân tích hình thái vân tay (${fingerName || "chưa rõ ngón"}, ${sideLabel}). Trả về JSON đúng cấu trúc yêu cầu.`,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              qualityOk: {
                type: "boolean",
                description: "true nếu thấy rõ vân tay đủ phân tích, false nếu mờ/tối/không phải vân tay",
              },
              qualityLevel: {
                type: "string",
                description: "Đánh giá ngắn: Rõ nét / Khá rõ / Chưa đạt chuẩn",
              },
              qualityReason: {
                type: "string",
                description: "Lý do chi tiết đánh giá độ rõ nét và ánh sáng",
              },
              retakeTips: {
                type: "array",
                items: { type: "string" },
                description: "3-4 gợi ý chụp lại nếu chưa đạt hoặc lưu ý bảo toàn độ nét",
              },
              ridgePatternShape: {
                type: "string",
                description: "Mô tả hình dạng đường vân quan sát thực tế",
              },
              classificationGroup: {
                type: "string",
                description: "Một trong: Vân hình cung / Vân dạng móc / Vân dạng xoáy / Chưa xác định",
              },
              classificationSubType: {
                type: "string",
                description: "Dạng vân chi tiết (vd: Vân móc xuôi, Vân xoáy tâm tròn, Vân cung đơn...)",
              },
              commonName: {
                type: "string",
                description: "Tên gọi quen thuộc trong tiếng Việt dân gian (vd: Hoa tay, Vân nước, Vân núi...)",
              },
              populationRate: {
                type: "string",
                description: "Tỷ lệ phổ biến ước lượng trong dân số (vd: Khoảng 30–35%, Khoảng 60–65%, Khoảng 5%)",
              },
              dominantDirection: {
                type: "string",
                description: "Hướng dòng vân chủ đạo (vd: Xoắn đồng tâm, Đổ sang phải, Đổ sang trái, Vòm ngang...)",
              },
              estimatedDensity: {
                type: "string",
                description: "Nhận xét mật độ đường vân ước lượng (vd: Mật độ trung bình, Mật độ khá dày, Chưa đủ nét đo)",
              },
              structuralFeatures: {
                type: "string",
                description: "Đặc điểm cấu trúc: hướng dòng vân, độ khép kín, mật độ đường vân ước lượng",
              },
              coreDeltaSummary: {
                type: "string",
                description: "Mô tả số lượng và vị trí tương đối Tâm vân (Core) và Giao điểm tam giác (Delta)",
              },
              estimatedCorePoints: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    x: { type: "number", description: "Tọa độ ngang 0-100" },
                    y: { type: "number", description: "Tọa độ dọc 0-100" },
                    label: { type: "string" },
                  },
                  required: ["x", "y", "label"],
                },
              },
              estimatedDeltaPoints: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    x: { type: "number", description: "Tọa độ ngang 0-100" },
                    y: { type: "number", description: "Tọa độ dọc 0-100" },
                    label: { type: "string" },
                  },
                  required: ["x", "y", "label"],
                },
              },
              imageClarityNotes: {
                type: "string",
                description: "Nhận xét chi tiết về ánh sáng, độ tương phản, độ nét vùng tâm",
              },
              morphologicalExplanation: {
                type: "string",
                description: "Giải thích khách quan theo kiến thức hình thái vân tay (dermatoglyphics)",
              },
              classificationBasis: {
                type: "string",
                description: "Cơ sở logic phân loại cấu trúc da thuần túy khoa học, không suy đoán tính cách hay nghề nghiệp",
              },
            },
            required: [
              "qualityOk",
              "qualityLevel",
              "qualityReason",
              "retakeTips",
              "ridgePatternShape",
              "classificationGroup",
              "classificationSubType",
              "commonName",
              "populationRate",
              "dominantDirection",
              "estimatedDensity",
              "structuralFeatures",
              "coreDeltaSummary",
              "estimatedCorePoints",
              "estimatedDeltaPoints",
              "imageClarityNotes",
              "morphologicalExplanation",
              "classificationBasis",
            ],
          },
        },
      });

      const result = safeParseJson(interaction.output_text);
      if (!result) {
        res.status(502).json({ error: "Phản hồi phân tích chưa đúng định dạng. Vui lòng thử lại." });
        return;
      }

      res.json(result);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 1b: Hoa Ấn - Cultural / Traditional Interpretation (separate step)
  app.post("/api/analyze/hoa-an-cultural", async (req, res) => {
    const parsed = HoaAnCulturalSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Thiếu dữ liệu phân loại vân tay để giải mã tham khảo." });
      return;
    }

    try {
      const ai = getGeminiClient();
      const { patternGroup, subPattern, structuralSummary, fingerName } = parsed.data;
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction:
          "Bạn viết nội dung giải mã văn hóa dân gian / truyền thống về hình thái vân tay bằng tiếng Việt điềm đạm, tích cực, khách quan. Luôn nhấn mạnh đây chỉ là góc nhìn văn hóa tham khảo, mang tính giáo dục và giải trí, tách biệt khỏi dữ liệu khoa học sinh trắc.",
        input: `Dựa trên chủng vân quan sát được: Nhóm "${patternGroup}", Dạng "${subPattern}"${fingerName ? ` tại ${fingerName}` : ""}. Đặc điểm cấu trúc: ${structuralSummary}. Hãy cung cấp nội dung giải mã tham khảo theo 6 khía cạnh.`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              overview: { type: "string" },
              career: { type: "string" },
              relationships: { type: "string" },
              finance: { type: "string" },
              learning: { type: "string" },
              message: { type: "string" },
              folkNote: {
                type: "string",
                description: "Lưu ý phân biệt rõ giữa văn hóa dân gian truyền thống và bằng chứng khoa học",
              },
            },
            required: ["overview", "career", "relationships", "finance", "learning", "message", "folkNote"],
          },
        },
      });

      const result = safeParseJson(interaction.output_text);
      if (!result) {
        res.status(502).json({ error: "Không thể tạo nội dung giải mã lúc này." });
        return;
      }
      res.json(result);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 2: Thủ Ấn - Palm Analysis (image or manual)
  app.post("/api/analyze/thu-an", async (req, res) => {
    const parsed = ThuAnRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Thông tin phân tích chỉ tay chưa hợp lệ." });
      return;
    }

    try {
      const ai = getGeminiClient();
      const { mode, leftImage, rightImage, manualFeatures } = parsed.data;

      const contentBlocks: Array<
        | { type: "image"; mime_type: "image/jpeg" | "image/png" | "image/webp"; data: string }
        | { type: "text"; text: string }
      > = [];

      if (mode === "image") {
        if (!leftImage && !rightImage) {
          res.status(400).json({ error: "Vui lòng tải ít nhất một ảnh lòng bàn tay." });
          return;
        }
        if (leftImage) {
          contentBlocks.push({
            type: "image",
            mime_type: normalizeMime(leftImage.mimeType),
            data: leftImage.base64,
          });
          contentBlocks.push({ type: "text", text: "Đây là ảnh bàn tay TRÁI." });
        }
        if (rightImage) {
          contentBlocks.push({
            type: "image",
            mime_type: normalizeMime(rightImage.mimeType),
            data: rightImage.base64,
          });
          contentBlocks.push({ type: "text", text: "Đây là ảnh bàn tay PHẢI." });
        }
        contentBlocks.push({
          type: "text",
          text: "Trước tiên kiểm tra trung thực chất lượng ảnh (ánh sáng, độ mờ, có mở rõ lòng bàn tay không). Nếu đạt, mô tả khách quan hình dáng bàn tay, đường Sinh đạo, Trí đạo, Tâm đạo, Định mệnh, Thất Gò và đưa luận giải 2 chiều (Tích cực / Tiêu cực cần lưu ý) theo 3 giai đoạn Tiền vận, Trung vận, Hậu vận.",
        });
      } else {
        if (!manualFeatures) {
          res.status(400).json({ error: "Vui lòng chọn các đặc điểm chỉ tay trước khi phân tích." });
          return;
        }
        contentBlocks.push({
          type: "text",
          text: `Người dùng tự quan sát và chọn đặc điểm chỉ tay thủ công:
- Dáng tay ngũ hành: ${manualFeatures.handElement}
- Đường Sinh đạo: ${manualFeatures.lifeLine}
- Đường Trí đạo: ${manualFeatures.headLine}
- Đường Tâm đạo: ${manualFeatures.heartLine}
- Đường Định mệnh: ${manualFeatures.fateLine}
- Các gò nổi bật: ${manualFeatures.notableMounts}
- Ghi chú thêm: ${manualFeatures.notes || "Không có"}

Hãy đặt qualityOk = true (vì là dữ liệu tự chọn thủ công) và lập báo cáo phân tích tách bạch giữa đặc điểm ghi nhận và luận giải truyền thống 2 chiều (Tích cực & Tiêu cực cần lưu ý) theo Tiền vận, Trung vận, Hậu vận.`,
        });
      }

      const aspectSchema = {
        type: "object",
        properties: {
          positive: { type: "string", description: "Điểm tích cực, thế mạnh nổi bật" },
          caution: { type: "string", description: "Điểm tiêu cực, hạn chế cần lưu ý" },
          advice: { type: "string", description: "Lời khuyên thực tế để cải thiện bản thân" },
        },
        required: ["positive", "caution", "advice"],
      };

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction: THU_AN_SYSTEM,
        input: contentBlocks,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              qualityOk: { type: "boolean" },
              qualityNote: { type: "string" },
              retakeTips: { type: "array", items: { type: "string" } },
              handShapeElement: { type: "string", description: "Dáng tay Ngũ Hành quan sát (Kim/Mộc/Thủy/Hỏa/Thổ)" },
              handShapeDescription: { type: "string" },
              leftRightComparison: { type: "string" },
              lines: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    name: { type: "string" },
                    observed: { type: "string", description: "Đặc điểm nhìn thấy thực tế" },
                    meaning: { type: "string", description: "Ý nghĩa truyền thống tham khảo" },
                  },
                  required: ["id", "name", "observed", "meaning"],
                },
              },
              mountsSummary: { type: "string", description: "Nhận xét Thất Gò và Minh Đường" },
              secondaryFeatures: { type: "string", description: "Các đường phụ hoặc dấu hiệu đặc biệt nếu thấy rõ" },
              aspects: {
                type: "object",
                properties: {
                  personality: aspectSchema,
                  love: aspectSchema,
                  career: aspectSchema,
                  finance: aspectSchema,
                },
                required: ["personality", "love", "career", "finance"],
              },
              stages: {
                type: "object",
                properties: {
                  earlyLife: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      positive: { type: "string" },
                      caution: { type: "string" },
                      advice: { type: "string" },
                    },
                    required: ["title", "positive", "caution", "advice"],
                  },
                  midLife: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      positive: { type: "string" },
                      caution: { type: "string" },
                      advice: { type: "string" },
                    },
                    required: ["title", "positive", "caution", "advice"],
                  },
                  laterLife: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      positive: { type: "string" },
                      caution: { type: "string" },
                      advice: { type: "string" },
                    },
                    required: ["title", "positive", "caution", "advice"],
                  },
                },
                required: ["earlyLife", "midLife", "laterLife"],
              },
            },
            required: [
              "qualityOk",
              "qualityNote",
              "retakeTips",
              "handShapeElement",
              "handShapeDescription",
              "leftRightComparison",
              "lines",
              "mountsSummary",
              "secondaryFeatures",
              "aspects",
              "stages",
            ],
          },
        },
      });

      const result = safeParseJson(interaction.output_text);
      if (!result) {
        res.status(502).json({ error: "Phản hồi phân tích chỉ tay chưa đúng định dạng." });
        return;
      }
      res.json(result);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Module 3: Diện Ấn - Facial Analysis
  app.post("/api/analyze/dien-an", async (req, res) => {
    const parsed = DienAnRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Dữ liệu ảnh khuôn mặt chưa hợp lệ." });
      return;
    }

    try {
      const ai = getGeminiClient();
      const { image } = parsed.data;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction: DIEN_AN_SYSTEM,
        input: [
          {
            type: "image",
            mime_type: normalizeMime(image.mimeType),
            data: image.base64,
          },
          {
            type: "text",
            text: "Kiểm tra góc chụp, ánh sáng, độ che khuất và độ rõ nét trước tiên. Nếu đạt chuẩn, lập báo cáo 4 mục tách biệt rõ giữa Quan sát hình ảnh thực tế và Diễn giải truyền thống (Tam Đình, Ngũ Quan, Tính cách 2 chiều, Hướng nghề nghiệp, Vận hạn & lời khuyên cải thiện).",
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              qualityOk: { type: "boolean" },
              qualityNote: { type: "string" },
              poseAssessment: { type: "string", description: "Nhận xét góc chính diện, ánh sáng, che khuất" },
              retakeTips: { type: "array", items: { type: "string" } },
              section1Proportions: {
                type: "object",
                properties: {
                  observed: { type: "string", description: "Mô tả hình ảnh thực tế Tam Đình & Ngũ Quan" },
                  traditional: { type: "string", description: "Diễn giải truyền thống tham khảo" },
                  upperMiddleLower: {
                    type: "object",
                    properties: {
                      thuongDinh: { type: "string" },
                      trungDinh: { type: "string" },
                      haDinh: { type: "string" },
                    },
                    required: ["thuongDinh", "trungDinh", "haDinh"],
                  },
                  fiveFeatures: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string" },
                        observed: { type: "string" },
                        traditional: { type: "string" },
                      },
                      required: ["name", "observed", "traditional"],
                    },
                  },
                },
                required: ["observed", "traditional", "upperMiddleLower", "fiveFeatures"],
              },
              section2Personality: {
                type: "object",
                properties: {
                  observedBasis: { type: "string" },
                  positive: { type: "string" },
                  caution: { type: "string" },
                },
                required: ["observedBasis", "positive", "caution"],
              },
              section3Career: {
                type: "object",
                properties: {
                  traditionalNote: { type: "string" },
                  suggestedDirections: { type: "array", items: { type: "string" } },
                  developmentAdvice: { type: "string" },
                },
                required: ["traditionalNote", "suggestedDirections", "developmentAdvice"],
              },
              section4Guidance: {
                type: "object",
                properties: {
                  cycleOutlook: { type: "string" },
                  positiveHabits: { type: "array", items: { type: "string" } },
                  selfImprovement: { type: "string" },
                },
                required: ["cycleOutlook", "positiveHabits", "selfImprovement"],
              },
            },
            required: [
              "qualityOk",
              "qualityNote",
              "poseAssessment",
              "retakeTips",
              "section1Proportions",
              "section2Personality",
              "section3Career",
              "section4Guidance",
            ],
          },
        },
      });

      const result = safeParseJson(interaction.output_text);
      if (!result) {
        res.status(502).json({ error: "Phản hồi phân tích khuôn mặt chưa đúng định dạng." });
        return;
      }
      res.json(result);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Chatbot AI - Minh Luận (SSE Streaming, stateless store: false)
  app.post("/api/chat/minh-luan", async (req, res) => {
    const parsed = MinhLuanRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Nội dung trò chuyện chưa hợp lệ." });
      return;
    }

    const { messages, contextSummary } = parsed.data;
    const systemInstruction = contextSummary
      ? `${MINH_LUAN_SYSTEM}\n\nNgữ cảnh kết quả phân tích người dùng vừa đính kèm (chỉ dùng để giải thích sâu hơn, vẫn phải phân biệt quan sát và diễn giải tham khảo):\n${contextSummary}`
      : MINH_LUAN_SYSTEM;

    try {
      const ai = getGeminiClient();

      const inputSteps = messages.map((m) =>
        m.role === "user"
          ? { type: "user_input" as const, content: [{ type: "text" as const, text: m.content }] }
          : { type: "model_output" as const, content: [{ type: "text" as const, text: m.content }] }
      );

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");

      const stream = await ai.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction: systemInstruction,
        input: inputSteps,
        stream: true,
      });

      for await (const event of stream) {
        if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
          res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (!res.headersSent) {
        res.status(formatted.status).json({ error: formatted.message });
      } else {
        res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
        res.end();
      }
    }
  });

  // Support contact form endpoint
  app.post("/api/contact", (req, res) => {
    const parsed = ContactRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message ?? "Thông tin gửi chưa đầy đủ.";
      res.status(400).json({ error: firstErr });
      return;
    }

    const referenceCode = `MTQ-${Date.now().toString().slice(-6)}`;
    res.json({
      ok: true,
      referenceCode,
      message: `Cảm ơn ${parsed.data.fullName}. Yêu cầu hỗ trợ của bạn về "${parsed.data.topic}" đã được ghi nhận với mã tham chiếu ${referenceCode}.`,
    });
  });

  // Mount Vite in dev or serve built assets in production
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Chưa tìm thấy bản dựng ứng dụng.");
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`MINH TƯỚNG QUÁN server running on http://localhost:${port}`);
  });
}

createApp().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
