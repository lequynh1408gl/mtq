import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageSquareText, Send, Trash2, X } from "lucide-react";
import type { ActiveChatContext, ChatMessage, PageId } from "../types";
import { ChatMarkdown } from "./ChatMarkdown";

interface MinhLuanWidgetProps {
  messages: ChatMessage[];
  isLoading: boolean;
  context: ActiveChatContext | null;
  onSend: (text: string) => void;
  onClearContext: () => void;
  onClearChat: () => void;
  onNavigate: (page: PageId) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const QUICK_PROMPTS = [
  "Phân biệt Vân hình cung, Móc và Xoáy?",
  "Tam đình cân đối nói lên điều gì?",
  "Cách phân biệt Sinh đạo và Trí đạo?",
];

export function MinhLuanWidget({
  messages,
  isLoading,
  context,
  onSend,
  onClearContext,
  onClearChat,
  onNavigate,
  isOpen,
  setIsOpen,
}: MinhLuanWidgetProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSend(trimmed);
    setInput("");
  };

  return (
    <div className="no-print">
      {/* Floating quick-launch button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-4 z-40 lg:bottom-6 lg:right-6 flex items-center gap-2 rounded-full bg-[#30251F] px-4 py-3 text-sm font-medium text-[#F3EEE5] shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#49372C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155B52] cursor-pointer"
          aria-label="Mở nhanh Minh Luận AI"
        >
          <MessageSquareText className="h-4 w-4 text-[#B58A4B]" aria-hidden="true" />
          <span className="whitespace-nowrap">Minh Luận</span>
        </button>
      )}

      {/* Docked chat drawer */}
      {isOpen && (
        <div
          className="fixed inset-x-3 bottom-20 z-50 flex h-[70vh] max-h-[540px] flex-col overflow-hidden rounded-2xl border border-[#D9CBB8] bg-[#FAF7F2] shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[390px]"
          role="dialog"
          aria-label="Cửa sổ hỏi đáp Minh Luận AI"
        >
          <div className="flex items-center justify-between border-b border-[#E8DFD2] bg-[#30251F] px-4 py-3 text-[#F3EEE5]">
            <div className="min-w-0">
              <h3 className="font-serif-display text-xl font-semibold leading-none">Minh Luận</h3>
              <p className="mt-1 text-[11px] text-[#D9CBB8] truncate">
                Giải đáp học thuật · Quan sát tách biệt luận giải
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onNavigate("minh-luan");
                }}
                title="Mở toàn màn hình"
                className="rounded p-1.5 text-[#D9CBB8] hover:bg-[#49372C] hover:text-white cursor-pointer"
                aria-label="Mở trang Minh Luận đầy đủ"
              >
                <ArrowUpRight className="h-4 w-4" />
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={onClearChat}
                  title="Xóa hội thoại"
                  className="rounded p-1.5 text-[#D9CBB8] hover:bg-[#49372C] hover:text-white cursor-pointer"
                  aria-label="Xóa hội thoại"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded p-1.5 text-[#D9CBB8] hover:bg-[#49372C] hover:text-white cursor-pointer"
                aria-label="Đóng cửa sổ chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {context && (
            <div className="flex items-center justify-between gap-2 border-b border-[#E8DFD2] bg-[#F3EEE5] px-4 py-2 text-xs text-[#49372C]">
              <p className="truncate">
                Đang đính kèm: <span className="font-semibold text-[#155B52]">{context.title}</span>
              </p>
              <button
                type="button"
                onClick={onClearContext}
                className="text-[#6E5C4E] hover:text-[#30251F] shrink-0 cursor-pointer"
                aria-label="Gỡ ngữ cảnh"
              >
                Gỡ
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#49372C]">
                  Chào bạn. Tôi là <strong>Minh Luận</strong>. Bạn có thể đặt câu hỏi về hình thái vân tay, chỉ tay, tỷ lệ gương mặt hoặc nhờ giải thích kết quả vừa quét.
                </p>
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-[#6E5C4E]">Gợi ý câu hỏi</p>
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSend(q)}
                      className="block w-full rounded-lg border border-[#D9CBB8] bg-white px-3 py-2 text-left text-xs text-[#30251F] transition-colors hover:border-[#155B52] hover:bg-[#F3EEE5] cursor-pointer"
                    >
                      {q}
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
                    className={`max-w-[88%] rounded-xl px-3.5 py-2.5 ${
                      msg.role === "user"
                        ? "bg-[#155B52] text-white text-sm leading-relaxed"
                        : "border border-[#E8DFD2] bg-white text-[#30251F]"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <ChatMarkdown content={msg.content || (isLoading ? "Đang suy ngẫm..." : "")} />
                    ) : (
                      msg.content
                    )}
                  </div>
                </div>
              ))
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-[#E8DFD2] bg-white p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Đặt câu hỏi cho Minh Luận..."
                className="flex-1 rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#30251F] placeholder:text-[#8E7D6D] focus:border-[#155B52] focus:outline-none"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#30251F] text-[#F3EEE5] transition-colors hover:bg-[#155B52] disabled:opacity-40 cursor-pointer"
                aria-label="Gửi tin nhắn"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
