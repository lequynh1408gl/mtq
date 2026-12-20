import { useMemo, useState } from "react";
import { ArrowRight, BookOpen, Fingerprint, Hand, ScanFace, Search } from "lucide-react";
import { KNOWLEDGE_ARTICLES } from "../data/knowledge";
import type { Discipline, KnowledgeArticle, PageId } from "../types";
import { DisclaimerBanner } from "../components/DisclaimerBanner";
import { DienAnDiagram, HoaAnDiagram, ThuAnDiagram } from "../components/InteractiveDiagrams";

interface DaiCuongPageProps {
  onNavigate: (page: PageId) => void;
}

const HERO_IMG = "/src/assets/images/hero_minh_tuong_1797785787527.jpg";
const HOA_IMG = "/src/assets/images/hoa_an_card_1797785787284.jpg";
const THU_IMG = "/src/assets/images/thu_an_card_1797785786138.jpg";
const DIEN_IMG = "/src/assets/images/dien_an_card_1797785789568.jpg";

const DISCIPLINE_LABEL: Record<Discipline, string> = {
  "hoa-an": "Hoa Ấn",
  "thu-an": "Thủ Ấn",
  "dien-an": "Diện Ấn",
};

export function DaiCuongPage({ onNavigate }: DaiCuongPageProps) {
  const [activeDiagram, setActiveDiagram] = useState<Discipline>("hoa-an");
  const [libraryFilter, setLibraryFilter] = useState<"all" | Discipline>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KNOWLEDGE_ARTICLES.filter((article) => {
      const matchFilter = libraryFilter === "all" || article.discipline === libraryFilter;
      if (!matchFilter) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.details.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [libraryFilter, searchQuery]);

  return (
    <div className="space-y-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#D9CBB8] bg-[#30251F] text-[#F3EEE5]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center p-7 sm:p-10 lg:p-12 space-y-6">
            <div className="space-y-3">
              <p className="text-xs tracking-[0.18em] text-[#B58A4B] font-medium">
                Tri thức sinh trắc & nhân tướng học cổ điển
              </p>
              <h1 className="font-serif-display text-4xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-balance">
                MINH TƯỚNG QUÁN
              </h1>
              <p className="font-serif-display italic text-xl sm:text-2xl text-[#D9CBB8]">
                “Quan sát dấu ấn – Khám phá tri thức.”
              </p>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#E8DFD2] max-w-lg">
              Không gian tra cứu khách quan kết hợp hình thái học hiện đại và di sản nhân tướng học Á Đông. Mọi dữ liệu quan sát được tách biệt rõ ràng với phần diễn giải tham khảo.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate("hoa-an")}
                className="inline-flex items-center gap-2 rounded-lg bg-[#B58A4B] px-5 py-2.5 text-sm font-medium text-[#30251F] transition-colors hover:bg-[#C69B5C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Fingerprint className="h-4 w-4" aria-hidden="true" />
                Khám phá Hoa Ấn
              </button>
              <button
                type="button"
                onClick={() => onNavigate("thu-an")}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9CBB8]/40 px-4 py-2.5 text-sm font-medium text-[#F3EEE5] transition-colors hover:bg-[#49372C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Hand className="h-4 w-4" aria-hidden="true" />
                Thủ Ấn
              </button>
              <button
                type="button"
                onClick={() => onNavigate("dien-an")}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D9CBB8]/40 px-4 py-2.5 text-sm font-medium text-[#F3EEE5] transition-colors hover:bg-[#49372C] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ScanFace className="h-4 w-4" aria-hidden="true" />
                Diện Ấn
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full bg-[#49372C]">
            <img
              src={HERO_IMG}
              alt="Bàn thư phòng cổ điển của Minh Tướng Quán với giấy dó, compa đồng và nghiên mực đá ngọc"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#30251F]/60 via-transparent to-transparent hidden lg:block" />
          </div>
        </div>
      </section>

      <DisclaimerBanner />

      {/* Three Pillar Modules */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[#D9CBB8] pb-4">
          <div>
            <h2 className="font-serif-display text-3xl font-semibold text-[#30251F]">
              Ba phương diện quan sát
            </h2>
            <p className="text-sm text-[#6E5C4E] mt-1">
              Chọn một chuyên mục để bắt đầu phân tích hình ảnh hoặc tra cứu sơ đồ chuyên sâu.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              id: "hoa-an" as PageId,
              title: "Hoa Ấn",
              sub: "Module 1 · Phân tích vân tay",
              img: HOA_IMG,
              alt: "Kính lúp đồng cổ soi hoa văn vân tay trên giấy thủ công",
              desc: "Nhận diện nhóm vân Cung – Móc – Xoáy, định vị tâm vân & delta, hỗ trợ tăng tương phản soi đường vân.",
            },
            {
              id: "thu-an" as PageId,
              title: "Thủ Ấn",
              sub: "Module 2 · Phân tích chỉ tay",
              img: THU_IMG,
              alt: "Bàn tay mở phẳng trên vải lanh kem dưới ánh sáng tự nhiên dịu nhẹ",
              desc: "Khảo sát 8 đường chỉ chính, Thất Gò, Minh Đường và luận giải cân bằng 2 chiều theo 3 giai đoạn.",
            },
            {
              id: "dien-an" as PageId,
              title: "Diện Ấn",
              sub: "Module 3 · Phân tích khuôn mặt",
              img: DIEN_IMG,
              alt: "Tượng bán thân đá màu ngà thể hiện tỷ lệ gương mặt hài hòa",
              desc: "Đọc tỷ lệ Tam Đình & Ngũ Quan tách biệt rõ giữa quan sát thực tế và diễn giải văn hóa truyền thống.",
            },
          ].map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#D9CBB8] bg-white text-left transition-colors hover:border-[#155B52] cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EDE6DA]">
                <img
                  src={card.img}
                  alt={card.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 space-y-2.5">
                <p className="text-xs text-[#6E5C4E]">{card.sub}</p>
                <h3 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                  {card.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#49372C] flex-1">{card.desc}</p>
                <div className="pt-2 flex items-center gap-1.5 text-sm font-medium text-[#155B52]">
                  <span>Mở chuyên mục</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive SVG Knowledge Diagrams */}
      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#D9CBB8] pb-4">
          <div>
            <h2 className="font-serif-display text-3xl font-semibold text-[#30251F]">
              Sơ đồ tri thức tương tác
            </h2>
            <p className="text-sm text-[#6E5C4E] mt-1">
              Nhấn trực tiếp vào từng vị trí trên đồ hình để xem tên gọi, đặc điểm quan sát và ý nghĩa.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[#E8DFD2] p-1 self-start sm:self-auto">
            {(["hoa-an", "thu-an", "dien-an"] as Discipline[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveDiagram(key)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeDiagram === key
                    ? "bg-white text-[#30251F] shadow-sm"
                    : "text-[#49372C] hover:text-[#30251F]"
                }`}
              >
                {DISCIPLINE_LABEL[key]}
              </button>
            ))}
          </div>
        </div>

        {activeDiagram === "hoa-an" && <HoaAnDiagram />}
        {activeDiagram === "thu-an" && <ThuAnDiagram />}
        {activeDiagram === "dien-an" && <DienAnDiagram />}
      </section>

      {/* Knowledge Library */}
      <section className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#D9CBB8] pb-4">
          <div>
            <h2 className="font-serif-display text-3xl font-semibold text-[#30251F]">
              Thư viện tri thức
            </h2>
            <p className="text-sm text-[#6E5C4E] mt-1">
              Tìm kiếm nhanh khái niệm về hình thái vân tay, chỉ tay, gò bàn tay, Tam Đình và Thập Nhị Cung.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A6858]" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm thuật ngữ (TFRC, Minh Đường...)"
                className="w-full sm:w-64 rounded-lg border border-[#D9CBB8] bg-white pl-9 pr-3 py-2 text-sm text-[#30251F] placeholder:text-[#8E7D6D] focus:border-[#155B52] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[#E8DFD2] p-1">
              {(["all", "hoa-an", "thu-an", "dien-an"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLibraryFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    libraryFilter === f
                      ? "bg-white text-[#30251F] shadow-sm"
                      : "text-[#49372C] hover:text-[#30251F]"
                  }`}
                >
                  {f === "all" ? "Tất cả" : DISCIPLINE_LABEL[f]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-10 text-center text-sm text-[#6E5C4E]">
            Không tìm thấy bài viết khớp với từ khóa “{searchQuery}”.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5 transition-colors hover:border-[#B58A4B]"
              >
                <p className="text-xs text-[#6E5C4E]">
                  {DISCIPLINE_LABEL[article.discipline]} · {article.category} · {article.readTime}
                </p>
                <h3 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-2 leading-snug">
                  {article.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#49372C] mt-2 flex-1">
                  {article.summary}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(article)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#155B52] hover:underline self-start cursor-pointer"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Đọc chi tiết
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#30251F]/55 p-4">
          <div
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D9CBB8] bg-[#FAF7F2] p-6 sm:p-8 space-y-5 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={selectedArticle.title}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E8DFD2] pb-4">
              <div>
                <p className="text-xs text-[#6E5C4E]">
                  {DISCIPLINE_LABEL[selectedArticle.discipline]} · {selectedArticle.category} · {selectedArticle.readTime}
                </p>
                <h3 className="font-serif-display text-3xl font-semibold text-[#30251F] mt-1">
                  {selectedArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                className="rounded-lg border border-[#D9CBB8] px-3 py-1.5 text-xs font-medium text-[#49372C] hover:bg-[#E8DFD2] shrink-0 cursor-pointer"
              >
                Đóng
              </button>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#30251F]">
              {selectedArticle.summary}
            </p>

            <div className="space-y-3 rounded-xl border border-[#D9CBB8] bg-white p-4">
              <p className="text-xs font-semibold text-[#155B52]">Góc nhìn khoa học & quan sát</p>
              <p className="text-sm leading-relaxed text-[#49372C]">
                {selectedArticle.scientificNote}
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-[#D9CBB8] bg-[#F3EEE5] p-4">
              <p className="text-xs font-semibold text-[#B58A4B]">
                Diễn giải nhân tướng học truyền thống (tham khảo)
              </p>
              <p className="text-sm leading-relaxed text-[#49372C]">
                {selectedArticle.traditionalNote}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#30251F]">Nội dung trọng tâm</p>
              <ul className="space-y-2 text-sm leading-relaxed text-[#49372C]">
                {selectedArticle.details.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#155B52] shrink-0" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#E8DFD2] pt-4">
              <button
                type="button"
                onClick={() => {
                  const target = selectedArticle.discipline;
                  setSelectedArticle(null);
                  onNavigate(target);
                }}
                className="rounded-lg bg-[#30251F] px-4 py-2 text-xs font-medium text-[#F3EEE5] hover:bg-[#155B52] cursor-pointer"
              >
                Thực hành {DISCIPLINE_LABEL[selectedArticle.discipline]}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
