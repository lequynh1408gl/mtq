import { useCallback, useState } from "react";
import { AppLayout } from "./components/AppLayout";
import { DaiCuongPage } from "./pages/DaiCuongPage";
import { HoaAnPage } from "./pages/HoaAnPage";
import { ThuAnPage } from "./pages/ThuAnPage";
import { DienAnPage } from "./pages/DienAnPage";
import { MinhLuanPage } from "./pages/MinhLuanPage";
import { ThuTichPage } from "./pages/ThuTichPage";
import { CamNangPage } from "./pages/CamNangPage";
import {
  clearAllArchiveRecords,
  deleteArchiveRecord,
  loadArchiveRecords,
  saveArchiveRecord,
} from "./lib/storage";
import type { ActiveChatContext, ArchiveRecord, ChatMessage, PageId } from "./types";

export default function App() {
  const [activePage, setActivePage] = useState<PageId>("dai-cuong");
  const [archive, setArchive] = useState<ArchiveRecord[]>(() => loadArchiveRecords());

  // Shared Minh Luận chat state (accessible both full-page & floating widget)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatContext, setChatContext] = useState<ActiveChatContext | null>(null);
  const [widgetOpen, setWidgetOpen] = useState(false);

  const handleNavigate = useCallback((page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSaveArchive = useCallback((record: ArchiveRecord) => {
    const next = saveArchiveRecord(record);
    setArchive(next);
  }, []);

  const handleDeleteArchive = useCallback((id: string) => {
    const next = deleteArchiveRecord(id);
    setArchive(next);
  }, []);

  const handleClearArchive = useCallback(() => {
    clearAllArchiveRecords();
    setArchive([]);
  }, []);

  const handleSendChat = useCallback(
    async (text: string, overrideContext?: ActiveChatContext | null) => {
      const trimmed = text.trim();
      if (!trimmed || chatLoading) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
        createdAt: new Date().toISOString(),
      };
      const assistantId = `a-${Date.now() + 1}`;
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
      };

      const nextHistory = [...chatMessages, userMsg];
      setChatMessages([...nextHistory, assistantPlaceholder]);
      setChatLoading(true);
      setChatError(null);

      const effectiveContext = overrideContext !== undefined ? overrideContext : chatContext;

      try {
        const res = await fetch("/api/chat/minh-luan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
            contextSummary: effectiveContext?.summary,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const errText = errData?.error || "Không thể kết nối Minh Luận lúc này.";
          setChatError(errText);
          setChatMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: errText } : m))
          );
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error("Không đọc được luồng phản hồi.");
        }

        const decoder = new TextDecoder();
        let buffer = "";
        let accumulated = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const parts = buffer.split("\n\n");
          buffer = parts.pop() ?? "";

          for (const part of parts) {
            const line = part.trim();
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const event = JSON.parse(jsonStr) as { delta?: string; done?: boolean; error?: string };
              if (event.error) {
                setChatError(event.error);
                accumulated = accumulated || event.error;
              } else if (event.delta) {
                accumulated += event.delta;
              }
              setChatMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
              );
            } catch {
              // Ignore partial SSE chunk parse
            }
          }
        }
      } catch {
        const msg = "Mất kết nối tới Minh Luận AI. Vui lòng thử lại sau.";
        setChatError(msg);
        setChatMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: msg } : m))
        );
      } finally {
        setChatLoading(false);
      }
    },
    [chatContext, chatLoading, chatMessages]
  );

  const handleAskMinhLuan = useCallback(
    (ctx: ActiveChatContext, starterPrompt: string) => {
      setChatContext(ctx);
      setActivePage("minh-luan");
      setWidgetOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      void handleSendChat(starterPrompt, ctx);
    },
    [handleSendChat]
  );

  const handleClearChat = useCallback(() => {
    setChatMessages([]);
    setChatError(null);
  }, []);

  return (
    <AppLayout
      activePage={activePage}
      onNavigate={handleNavigate}
      archiveCount={archive.length}
      chatMessages={chatMessages}
      chatLoading={chatLoading}
      chatContext={chatContext}
      onSendChat={(text) => void handleSendChat(text)}
      onClearChatContext={() => setChatContext(null)}
      onClearChat={handleClearChat}
      widgetOpen={widgetOpen}
      setWidgetOpen={setWidgetOpen}
    >
      {activePage === "dai-cuong" && <DaiCuongPage onNavigate={handleNavigate} />}
      {activePage === "hoa-an" && (
        <HoaAnPage
          onSaveArchive={handleSaveArchive}
          onAskMinhLuan={handleAskMinhLuan}
        />
      )}
      {activePage === "thu-an" && (
        <ThuAnPage
          onSaveArchive={handleSaveArchive}
          onAskMinhLuan={handleAskMinhLuan}
        />
      )}
      {activePage === "dien-an" && (
        <DienAnPage
          onSaveArchive={handleSaveArchive}
          onAskMinhLuan={handleAskMinhLuan}
        />
      )}
      {activePage === "minh-luan" && (
        <MinhLuanPage
          messages={chatMessages}
          isLoading={chatLoading}
          error={chatError}
          context={chatContext}
          onSend={(text) => void handleSendChat(text)}
          onClearContext={() => setChatContext(null)}
          onClearChat={handleClearChat}
        />
      )}
      {activePage === "thu-tich" && (
        <ThuTichPage
          records={archive}
          onDelete={handleDeleteArchive}
          onClearAll={handleClearArchive}
          onNavigate={handleNavigate}
        />
      )}
      {activePage === "cam-nang" && <CamNangPage />}
    </AppLayout>
  );
}
