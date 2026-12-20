import { useEffect, useRef, useState } from "react";
import { Loader2, Send, Trash2, X } from "lucide-react";
import type { ActiveChatContext, ChatMessage } from "../types";
import { ChatMarkdown } from "../components/ChatMarkdown";
import { DisclaimerBanner } from "../components/DisclaimerBanner";

interface MinhLuanPageProps {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  context: ActiveChatContext | null;
  onSend: (text: string) => void;
  onClearContext: () => void;
  onClearChat: () => void;
}

const SUGGESTIONS = [
  "So sánh chỉ số TFRC, PII và góc ATD trong sinh trắc vân tay.",
  "Giải thích cách xem cân bằng giữa 3 đường Sinh đạo, Trí đạo và Tâm đạo.",
  "Tam Đình và Ngũ Nhạc trong Diện Ấn nên hiểu theo góc nhìn khoa học thế nào?",
  "Sự khác nhau giữa đối chiếu tay trái và tay phải trong truyền thống Á Đông là gì?",
];

export function MinhLuanPage({
  messages,
  isLoading,
  error,
  context,
  onSend,
  onClearContext,
  onClearChat,
}: MinhLuanPageProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#D9CBB8] pb-4">
        <div>
          <p className="text-xs text-[#6E5C4E]">Trợ lý học giả AI · Phiên không lưu trên máy chủ</p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#30251F]">
            Minh Luận
          </h1>
          <p className="text-sm text-[#49372C] mt-1">
            Hỏi đáp tổng hợp về Hoa Ấn, Thủ Ấn, Diện Ấn hoặc thảo luận sâu về kết quả phân tích vừa thực hiện.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#D9CBB8] bg-white px-3.5 py-2 text-xs font-medium text-[#7A3528] hover:bg-[#FDF3F0] cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Xóa phiên trò chuyện
          </button>
        )}
      </div>

      <DisclaimerBanner compact />

      <div className="flex h-[62vh] min-h-[460px] flex-col overflow-hidden rounded-2xl border border-[#D9CBB8] bg-white">
        {context && (
          <div className="flex items-center justify-between gap-3 border-b border-[#E8DFD2] bg-[#FAF7F2] px-5 py-3 text-xs">
            <p className="text-[#49372C] truncate">
              Ngữ cảnh đang đính kèm:{" "}
              <span className="font-semibold text-[#155B52]">{context.title}</span>
            </p>
            <button
              type="button"
              onClick={onClearContext}
              className="inline-flex items-center gap-1 text-[#6E5C4E] hover:text-[#30251F] shrink-0 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Gỡ
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#FAF7F2]/60">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-2xl py-6 space-y-6 text-center">
              <div className="space-y-2">
                <h2 className="font-serif-display text-3xl font-semibold text-[#30251F]">
                  “Quan sát tĩnh tại, luận giải khách quan.”
                </h2>
                <p className="text-sm leading-relaxed text-[#49372C]">
                  Bạn có thể đặt bất kỳ câu hỏi nào liên quan đến hình thái vân tay, các đường chỉ tay, tỷ lệ khuôn mặt hay cách phân biệt tri thức văn hóa với bằng chứng khoa học.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-left">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onSend(item)}
                    className="rounded-xl border border-[#D9CBB8] bg-white p-3.5 text-xs leading-relaxed text-[#30251F] transition-colors hover:border-[#155B52] hover:bg-[#F3EEE5] cursor-pointer"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-[#155B52] text-white text-sm leading-relaxed"
                      : "border border-[#D9CBB8] bg-white text-[#30251F]"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    msg.content ? (
                      <ChatMarkdown content={msg.content} />
                    ) : (
                      <span className="inline-flex items-center gap-2 text-xs text-[#6E5C4E]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B58A4B]" />
                        Minh Luận đang soạn phản hồi...
                      </span>
                    )
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        {error && (
          <div className="border-t border-[#E6C5BC] bg-[#FDF3F0] px-5 py-2.5 text-xs text-[#7A3528]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="border-t border-[#D9CBB8] bg-white p-4">
          <div className="flex items-end gap-2.5">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  const trimmed = input.trim();
                  if (trimmed && !isLoading) {
                    onSend(trimmed);
                    setInput("");
                  }
                }
              }}
              placeholder="Nhập câu hỏi cho Minh Luận (Enter để gửi, Shift+Enter xuống dòng)..."
              disabled={isLoading}
              className="flex-1 resize-none rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#30251F] placeholder:text-[#8E7D6D] focus:border-[#155B52] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="flex h-11 items-center gap-2 rounded-xl bg-[#30251F] px-5 text-sm font-medium text-[#F3EEE5] transition-colors hover:bg-[#155B52] disabled:opacity-45 shrink-0 cursor-pointer"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4 text-[#B58A4B]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Gửi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
