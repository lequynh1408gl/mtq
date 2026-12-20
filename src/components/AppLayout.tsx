import type { ReactNode } from "react";
import { useState } from "react";
import {
  Archive,
  BookOpen,
  Compass,
  Fingerprint,
  Hand,
  Menu,
  MessageSquareText,
  ScanFace,
  X,
} from "lucide-react";
import type { ActiveChatContext, ChatMessage, PageId } from "../types";
import { MinhLuanWidget } from "./MinhLuanWidget";

export interface NavItem {
  id: PageId;
  label: string;
  shortDesc: string;
  icon: typeof Compass;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "dai-cuong", label: "Đại cương", shortDesc: "Tổng quan & thư viện", icon: Compass },
  { id: "hoa-an", label: "Hoa Ấn", shortDesc: "Phân tích vân tay", icon: Fingerprint },
  { id: "thu-an", label: "Thủ Ấn", shortDesc: "Phân tích chỉ tay", icon: Hand },
  { id: "dien-an", label: "Diện Ấn", shortDesc: "Phân tích khuôn mặt", icon: ScanFace },
  { id: "minh-luan", label: "Minh Luận", shortDesc: "Học giả AI tổng hợp", icon: MessageSquareText },
  { id: "thu-tich", label: "Thư tịch", shortDesc: "Lịch sử & xuất báo cáo", icon: Archive },
  { id: "cam-nang", label: "Cẩm nang", shortDesc: "Hướng dẫn & hỗ trợ", icon: BookOpen },
];

const MOBILE_PRIMARY_IDS: PageId[] = ["dai-cuong", "hoa-an", "thu-an", "dien-an", "thu-tich"];

interface AppLayoutProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  archiveCount: number;
  children: ReactNode;
  chatMessages: ChatMessage[];
  chatLoading: boolean;
  chatContext: ActiveChatContext | null;
  onSendChat: (text: string) => void;
  onClearChatContext: () => void;
  onClearChat: () => void;
  widgetOpen: boolean;
  setWidgetOpen: (open: boolean) => void;
}

function BrandSeal() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-8 w-8 shrink-0"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="32" height="32" rx="6" fill="#30251F" />
      <rect x="5.5" y="5.5" width="25" height="25" rx="3.5" fill="none" stroke="#B58A4B" strokeWidth="1" />
      <circle cx="18" cy="18" r="8" fill="none" stroke="#F3EEE5" strokeWidth="1.2" />
      <path d="M18 10v16M10 18h16" stroke="#B58A4B" strokeWidth="1" opacity="0.85" />
      <circle cx="18" cy="18" r="2.2" fill="#B58A4B" />
    </svg>
  );
}

export function AppLayout({
  activePage,
  onNavigate,
  archiveCount,
  children,
  chatMessages,
  chatLoading,
  chatContext,
  onSendChat,
  onClearChatContext,
  onClearChat,
  widgetOpen,
  setWidgetOpen,
}: AppLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentNav = NAV_ITEMS.find((n) => n.id === activePage) || NAV_ITEMS[0];

  const handleSelect = (id: PageId) => {
    onNavigate(id);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen paper-surface flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#D9CBB8] bg-[#FAF7F2]">
        <div className="px-6 py-6 border-b border-[#E8DFD2]">
          <button
            type="button"
            onClick={() => handleSelect("dai-cuong")}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <BrandSeal />
            <div className="min-w-0">
              <span className="font-serif-display block text-lg font-bold tracking-wide text-[#30251F] whitespace-nowrap">
                MINH TƯỚNG QUÁN
              </span>
              <span className="block text-[11px] text-[#6E5C4E] truncate">
                Quan sát dấu ấn – Khám phá tri thức
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#30251F] text-[#F3EEE5]"
                    : "text-[#49372C] hover:bg-[#EDE6DA]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? "text-[#B58A4B]" : "text-[#6E5C4E] group-hover:text-[#30251F]"
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <span className="block text-sm font-medium whitespace-nowrap truncate">
                      {item.label}
                    </span>
                    <span
                      className={`block text-[11px] truncate ${
                        isActive ? "text-[#D9CBB8]" : "text-[#7A6858]"
                      }`}
                    >
                      {item.shortDesc}
                    </span>
                  </div>
                </div>
                {item.id === "thu-tich" && archiveCount > 0 && (
                  <span
                    className={`text-xs tabular-nums shrink-0 ${
                      isActive ? "text-[#B58A4B]" : "text-[#6E5C4E]"
                    }`}
                  >
                    {archiveCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E8DFD2] px-6 py-4 text-[11px] leading-relaxed text-[#6E5C4E]">
          Không yêu cầu tài khoản. Ảnh sinh trắc chỉ xử lý tạm thời và không lưu trữ lâu dài trên máy chủ.
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#30251F]/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex h-full w-72 max-w-[82vw] flex-col bg-[#FAF7F2] border-r border-[#D9CBB8]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8DFD2]">
              <div className="flex items-center gap-2.5">
                <BrandSeal />
                <span className="font-serif-display text-lg font-bold text-[#30251F] whitespace-nowrap">
                  MINH TƯỚNG QUÁN
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-[#49372C] hover:bg-[#E8DFD2] cursor-pointer"
                aria-label="Đóng menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#30251F] text-[#F3EEE5]"
                        : "text-[#49372C] hover:bg-[#EDE6DA]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${isActive ? "text-[#B58A4B]" : "text-[#6E5C4E]"}`} />
                      <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
                    </div>
                    {item.id === "thu-tich" && archiveCount > 0 && (
                      <span className="text-xs tabular-nums opacity-80">{archiveCount}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Clean single-row Topbar */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#D9CBB8] bg-[#FAF7F2]/95 backdrop-blur-sm px-4 py-3 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden rounded-lg p-2 text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="font-serif-display text-xl sm:text-2xl font-semibold text-[#30251F] whitespace-nowrap truncate leading-tight">
                {currentNav.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("cam-nang")}
              className="hidden sm:inline-flex items-center px-3 py-1.5 text-xs font-medium text-[#49372C] hover:text-[#155B52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Quy tắc chụp ảnh
            </button>
            <button
              type="button"
              onClick={() => onNavigate("minh-luan")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155B52] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0F443D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Hỏi Minh Luận</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-10 lg:py-8 lg:pb-12">
          <div className="mx-auto w-full max-w-[1160px]">{children}</div>
        </main>

        <footer className="no-print border-t border-[#D9CBB8] bg-[#FAF7F2] px-4 py-6 pb-24 sm:px-6 lg:px-10 lg:pb-6">
          <div className="mx-auto flex max-w-[1160px] flex-col gap-2 text-xs text-[#6E5C4E] sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium text-[#30251F]">
              MINH TƯỚNG QUÁN · Quan sát dấu ấn – Khám phá tri thức.
            </p>
            <p>Nội dung phục vụ mục đích tra cứu văn hóa, giáo dục và giải trí tham khảo.</p>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation (compact single row) */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#D9CBB8] bg-[#FAF7F2]/98 backdrop-blur-sm py-1.5 lg:hidden"
        aria-label="Điều hướng nhanh trên di động"
      >
        {MOBILE_PRIMARY_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const isActive = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex min-w-[60px] flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 transition-colors cursor-pointer ${
                isActive ? "text-[#155B52]" : "text-[#6E5C4E]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="text-[10px] font-medium whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Global quick-open Minh Luận widget (hidden when already on full Minh Luận page) */}
      {activePage !== "minh-luan" && (
        <MinhLuanWidget
          messages={chatMessages}
          isLoading={chatLoading}
          context={chatContext}
          onSend={onSendChat}
          onClearContext={onClearChatContext}
          onClearChat={onClearChat}
          onNavigate={onNavigate}
          isOpen={widgetOpen}
          setIsOpen={setWidgetOpen}
        />
      )}
    </div>
  );
}
