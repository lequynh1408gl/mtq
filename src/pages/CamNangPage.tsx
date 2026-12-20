import { useState } from "react";
import { CheckCircle2, Camera, Loader2, Lock, Send } from "lucide-react";
import { DisclaimerBanner } from "../components/DisclaimerBanner";

const DESK_IMG = "/src/assets/images/cam_nang_desk_1797785790173.jpg";

export function CamNangPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Hỗ trợ sử dụng & chụp ảnh");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, text: data?.error || "Không thể gửi yêu cầu lúc này." });
        return;
      }
      setFeedback({ ok: true, text: data.message });
      setFullName("");
      setEmail("");
      setMessage("");
    } catch {
      setFeedback({ ok: false, text: "Mất kết nối tới máy chủ. Vui lòng thử lại." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header banner */}
      <section className="overflow-hidden rounded-2xl border border-[#D9CBB8] bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-3">
            <p className="text-xs text-[#B58A4B] font-medium">Hướng dẫn & hỗ trợ</p>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#30251F]">
              Cẩm nang sử dụng Minh Tướng Quán
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#49372C]">
              Tổng hợp quy tắc chụp ảnh rõ nét cho cả 3 chuyên mục, nguyên tắc bảo mật quyền riêng tư và kênh liên hệ hỗ trợ khi cần giải đáp.
            </p>
          </div>
          <div className="lg:col-span-6 min-h-[200px] bg-[#EDE6DA]">
            <img
              src={DESK_IMG}
              alt="Bàn đọc sách cổ điển với sổ vải lanh và chén trà ngọc"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <DisclaimerBanner />

      {/* Photography Rules */}
      <section className="space-y-5">
        <div className="border-b border-[#D9CBB8] pb-3">
          <h2 className="font-serif-display text-3xl font-semibold text-[#30251F]">
            Quy tắc chụp ảnh rõ nét
          </h2>
          <p className="text-sm text-[#6E5C4E] mt-1">
            Ảnh đạt chuẩn giúp hệ thống nhận diện trung thực và giảm tối đa cảnh báo chụp lại.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              title: "Hoa Ấn (Vân tay)",
              dos: [
                "Chụp cận cảnh cách 8–12 cm, chạm lấy nét đúng tâm vân.",
                "Dùng ánh sáng trắng tản đều, tránh flash chói lóa.",
                "Rửa sạch và lau khô ngón tay trước khi chụp.",
              ],
              donts: [
                "Không chụp cả bàn tay từ xa khiến mất đường vân.",
                "Tránh chụp rung mờ hoặc bị bóng đổ nửa đầu ngón.",
              ],
            },
            {
              title: "Thủ Ấn (Chỉ tay)",
              dos: [
                "Mở phẳng hoàn toàn lòng bàn tay, các ngón hơi khép tự nhiên.",
                "Chụp thẳng từ trên xuống trên nền phẳng dịu mắt.",
                "Khuyến khích gửi cả tay trái và tay phải để đối chiếu.",
              ],
              donts: [
                "Không gập cong lòng bàn tay tạo bóng sâu sai lệch đường chỉ.",
                "Tránh đeo nhẫn lớn che vùng gốc ngón tay.",
              ],
            },
            {
              title: "Diện Ấn (Khuôn mặt)",
              dos: [
                "Chụp góc chính diện, mắt nhìn thẳng ngang tầm camera.",
                "Vén tóc mái gọn gàng để thấy rõ vùng Thượng đình.",
                "Biểu cảm thả lỏng tự nhiên, ánh sáng đều cả hai bên mặt.",
              ],
              donts: [
                "Không nghiêng mặt quá mức, cúi đầu hoặc ngửa cổ.",
                "Không đeo kính râm, khẩu trang hoặc che khuất gương mặt.",
              ],
            },
          ].map((group) => (
            <div key={group.title} className="rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E8DFD2] pb-3">
                <Camera className="h-4 w-4 text-[#155B52]" aria-hidden="true" />
                <h3 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                  {group.title}
                </h3>
              </div>
              <div className="space-y-2 text-xs leading-relaxed text-[#49372C]">
                <p className="font-semibold text-[#155B52]">Nên thực hiện</p>
                {group.dos.map((d) => (
                  <p key={d} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#155B52] shrink-0" />
                    <span>{d}</span>
                  </p>
                ))}
              </div>
              <div className="space-y-2 text-xs leading-relaxed text-[#5C291E] pt-2 border-t border-[#E8DFD2]">
                <p className="font-semibold text-[#8C3B2B]">Cần tránh</p>
                {group.donts.map((d) => (
                  <p key={d} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#8C3B2B] shrink-0" />
                    <span>{d}</span>
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Contact */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#155B52]" aria-hidden="true" />
            <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
              Cam kết quyền riêng tư
            </h2>
          </div>
          <ul className="space-y-3 text-sm leading-relaxed text-[#49372C]">
            <li>Không yêu cầu đăng ký tài khoản, không thu thập hồ sơ cá nhân.</li>
            <li>Ảnh được nén nhẹ bằng Canvas ngay trên trình duyệt để tăng tốc quét.</li>
            <li>Ảnh gửi phân tích chỉ xử lý tạm thời trong phiên và không lưu trữ lâu dài trên máy chủ.</li>
            <li>Mục Thư tịch lưu duy nhất báo cáo văn bản tại trình duyệt cục bộ — bạn có thể xóa toàn bộ bất kỳ lúc nào.</li>
          </ul>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-xl border border-[#D9CBB8] bg-white p-6 space-y-4"
        >
          <div className="border-b border-[#E8DFD2] pb-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
              Biểu mẫu liên hệ & hỗ trợ
            </h2>
            <p className="text-xs text-[#6E5C4E] mt-1">
              Gửi góp ý học thuật, báo lỗi giao diện hoặc đề xuất bổ sung tài liệu cho thư viện.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="block text-xs font-medium text-[#49372C] mb-1">
                Họ và tên
              </label>
              <input
                id="c-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Minh An"
                className="w-full rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="c-email" className="block text-xs font-medium text-[#49372C] mb-1">
                Địa chỉ email
              </label>
              <input
                id="c-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="w-full rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="c-topic" className="block text-xs font-medium text-[#49372C] mb-1">
              Chủ đề hỗ trợ
            </label>
            <select
              id="c-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
            >
              <option>Hỗ trợ sử dụng & chụp ảnh</option>
              <option>Góp ý nội dung tri thức</option>
              <option>Báo lỗi kỹ thuật</option>
              <option>Câu hỏi về quyền riêng tư</option>
            </select>
          </div>

          <div>
            <label htmlFor="c-msg" className="block text-xs font-medium text-[#49372C] mb-1">
              Nội dung chi tiết
            </label>
            <textarea
              id="c-msg"
              rows={4}
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mô tả câu hỏi hoặc phản hồi của bạn..."
              className="w-full resize-none rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#30251F] px-5 py-2.5 text-sm font-medium text-[#F3EEE5] hover:bg-[#155B52] disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4 text-[#B58A4B]" aria-hidden="true" />
            )}
            Gửi yêu cầu hỗ trợ
          </button>

          {feedback && (
            <div
              className={`flex items-start gap-2 rounded-lg border p-3 text-xs leading-relaxed ${
                feedback.ok
                  ? "border-[#155B52]/40 bg-[#155B52]/8 text-[#0F443D]"
                  : "border-[#C98D7E] bg-[#FDF3F0] text-[#7A3528]"
              }`}
            >
              {feedback.ok && <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#155B52]" />}
              <span>{feedback.text}</span>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
