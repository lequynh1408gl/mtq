import { useRef, useState } from "react";
import { Archive, Download, Eye, ImageDown, Trash2, X } from "lucide-react";
import type { ArchiveRecord, Discipline, PageId } from "../types";
import { exportElementAsPng, triggerPdfPrint } from "../lib/exportUtils";
import { DisclaimerBanner } from "../components/DisclaimerBanner";

interface ThuTichPageProps {
  records: ArchiveRecord[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onNavigate: (page: PageId) => void;
}

const DISCIPLINE_LABEL: Record<Discipline, string> = {
  "hoa-an": "Hoa Ấn",
  "thu-an": "Thủ Ấn",
  "dien-an": "Diện Ấn",
};

export function ThuTichPage({ records, onDelete, onClearAll, onNavigate }: ThuTichPageProps) {
  const [filter, setFilter] = useState<"all" | Discipline>("all");
  const [selected, setSelected] = useState<ArchiveRecord | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const detailRef = useRef<HTMLDivElement | null>(null);

  const visible = records.filter((r) => filter === "all" || r.discipline === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#D9CBB8] pb-5">
        <div>
          <p className="text-xs text-[#6E5C4E]">Lưu trữ cục bộ trên trình duyệt · Không lưu ảnh sinh trắc</p>
          <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#30251F]">
            Thư tịch — Lịch sử các lần quét
          </h1>
          <p className="text-sm text-[#49372C] mt-1">
            Xem lại các báo cáo đã lưu, xuất tệp PDF/ảnh hoặc xóa toàn bộ dữ liệu ngay lập tức.
          </p>
        </div>

        {records.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setSelected(null);
                    setConfirmClear(false);
                  }}
                  className="rounded-lg bg-[#8C3B2B] px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
                >
                  Xác nhận xóa tất cả
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg border border-[#D9CBB8] bg-white px-3 py-2 text-xs text-[#49372C] cursor-pointer"
                >
                  Hủy
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3.5 py-2 text-xs font-medium text-[#7A3528] hover:bg-[#FDF3F0] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa toàn bộ thư tịch
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 rounded-lg bg-[#E8DFD2] p-1 w-fit">
        {(["all", "hoa-an", "thu-an", "dien-an"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              filter === key ? "bg-white text-[#30251F] shadow-sm" : "text-[#49372C]"
            }`}
          >
            {key === "all" ? "Tất cả" : DISCIPLINE_LABEL[key]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-[#D9CBB8] bg-[#FAF7F2] px-6 py-14 text-center space-y-4">
          <Archive className="mx-auto h-9 w-9 text-[#B58A4B]" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
              Thư tịch hiện chưa có bản ghi nào
            </h2>
            <p className="text-sm text-[#6E5C4E] max-w-md mx-auto">
              Sau khi hoàn thành phân tích ở Hoa Ấn, Thủ Ấn hoặc Diện Ấn, bạn có thể nhấn “Lưu vào Thư tịch” để xem lại bất kỳ lúc nào.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("hoa-an")}
              className="rounded-lg bg-[#30251F] px-4 py-2 text-xs font-medium text-[#F3EEE5] hover:bg-[#155B52] cursor-pointer"
            >
              Phân tích Hoa Ấn
            </button>
            <button
              type="button"
              onClick={() => onNavigate("thu-an")}
              className="rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
            >
              Phân tích Thủ Ấn
            </button>
            <button
              type="button"
              onClick={() => onNavigate("dien-an")}
              className="rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
            >
              Phân tích Diện Ấn
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((rec) => (
            <article
              key={rec.id}
              className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-3"
            >
              <p className="text-xs text-[#6E5C4E] tabular-nums">
                {DISCIPLINE_LABEL[rec.discipline]} · {rec.sourceLabel} ·{" "}
                {new Date(rec.createdAt).toLocaleString("vi-VN")}
              </p>
              <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                {rec.title}
              </h2>
              <p className="text-sm text-[#49372C] leading-relaxed flex-1 line-clamp-2">
                {rec.summary}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E8DFD2]">
                <button
                  type="button"
                  onClick={() => setSelected(rec)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#30251F] px-3.5 py-1.5 text-xs font-medium text-[#F3EEE5] hover:bg-[#155B52] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Xem chi tiết
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selected?.id === rec.id) setSelected(null);
                    onDelete(rec.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D9CBB8] px-3 py-1.5 text-xs font-medium text-[#7A3528] hover:bg-[#FDF3F0] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Xóa
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Viewer Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#30251F]/55 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#D9CBB8] bg-[#FAF7F2] p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="no-print flex items-start justify-between gap-4 border-b border-[#E8DFD2] pb-4">
              <div>
                <p className="text-xs text-[#6E5C4E] tabular-nums">
                  {DISCIPLINE_LABEL[selected.discipline]} · {new Date(selected.createdAt).toLocaleString("vi-VN")}
                </p>
                <h3 className="font-serif-display text-3xl font-semibold text-[#30251F] mt-1">
                  {selected.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-[#D9CBB8] p-1.5 text-[#49372C] hover:bg-[#E8DFD2] cursor-pointer"
                aria-label="Đóng bản ghi"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div ref={detailRef} className="print-area space-y-4 rounded-xl bg-white p-5 border border-[#D9CBB8]">
              <div className="border-b border-[#E8DFD2] pb-3">
                <p className="font-serif-display text-2xl font-bold text-[#30251F]">MINH TƯỚNG QUÁN</p>
                <p className="text-xs text-[#6E5C4E]">{selected.title} · {new Date(selected.createdAt).toLocaleString("vi-VN")}</p>
              </div>

              <DisclaimerBanner compact />

              {selected.hoaAnData && (
                <div className="space-y-3 text-sm text-[#49372C] leading-relaxed">
                  <p><strong>Hình dạng đường vân:</strong> {selected.hoaAnData.result.ridgePatternShape}</p>
                  <p><strong>Phân loại:</strong> {selected.hoaAnData.result.classificationGroup} — {selected.hoaAnData.result.classificationSubType}</p>
                  <p><strong>Đặc điểm cấu trúc:</strong> {selected.hoaAnData.result.structuralFeatures}</p>
                  <p><strong>Tâm vân & Delta:</strong> {selected.hoaAnData.result.coreDeltaSummary}</p>
                  <p><strong>Đánh giá ảnh:</strong> {selected.hoaAnData.result.qualityLevel}. {selected.hoaAnData.result.imageClarityNotes}</p>
                  <p><strong>Giải thích hình thái học:</strong> {selected.hoaAnData.result.morphologicalExplanation}</p>
                  {selected.hoaAnData.cultural && (
                    <div className="border-t border-[#E8DFD2] pt-3 space-y-1.5">
                      <p className="font-semibold text-[#B58A4B]">Giải mã văn hóa tham khảo</p>
                      <p><strong>Tổng quan:</strong> {selected.hoaAnData.cultural.overview}</p>
                      <p><strong>Sự nghiệp:</strong> {selected.hoaAnData.cultural.career}</p>
                      <p><strong>Thông điệp:</strong> {selected.hoaAnData.cultural.message}</p>
                    </div>
                  )}
                </div>
              )}

              {selected.thuAnData && (
                <div className="space-y-3 text-sm text-[#49372C] leading-relaxed">
                  <p><strong>Dáng tay:</strong> {selected.thuAnData.result.handShapeElement} — {selected.thuAnData.result.handShapeDescription}</p>
                  <p><strong>Thất Gò & Minh Đường:</strong> {selected.thuAnData.result.mountsSummary}</p>
                  <div className="border-t border-[#E8DFD2] pt-3 space-y-2">
                    <p className="font-semibold text-[#30251F]">Điểm nổi bật hai chiều</p>
                    <p><strong>Tính cách (+):</strong> {selected.thuAnData.result.aspects.personality.positive}</p>
                    <p><strong>Tính cách (Lưu ý):</strong> {selected.thuAnData.result.aspects.personality.caution}</p>
                    <p><strong>Sự nghiệp (+):</strong> {selected.thuAnData.result.aspects.career.positive}</p>
                    <p><strong>Sự nghiệp (Lưu ý):</strong> {selected.thuAnData.result.aspects.career.caution}</p>
                  </div>
                </div>
              )}

              {selected.dienAnData && (
                <div className="space-y-3 text-sm text-[#49372C] leading-relaxed">
                  <p><strong>Quan sát hình ảnh thực tế:</strong> {selected.dienAnData.result.section1Proportions.observed}</p>
                  <p><strong>Diễn giải truyền thống:</strong> {selected.dienAnData.result.section1Proportions.traditional}</p>
                  <p><strong>Tính cách (+):</strong> {selected.dienAnData.result.section2Personality.positive}</p>
                  <p><strong>Cần lưu ý:</strong> {selected.dienAnData.result.section2Personality.caution}</p>
                  <p><strong>Lời khuyên:</strong> {selected.dienAnData.result.section4Guidance.selfImprovement}</p>
                </div>
              )}
            </div>

            <div className="no-print flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => triggerPdfPrint()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Xuất PDF
              </button>
              <button
                type="button"
                onClick={() => exportElementAsPng(detailRef.current, `MinhTuongQuan-ThuTich-${selected.id}.png`)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#30251F] px-4 py-2 text-xs font-medium text-[#F3EEE5] hover:bg-[#155B52] cursor-pointer"
              >
                <ImageDown className="h-3.5 w-3.5" />
                Xuất ảnh PNG
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
