import { useState } from "react";

interface DiagramItem {
  id: string;
  name: string;
  subtitle: string;
  observed: string;
  meaning: string;
}

/* ===========================
 * 1. HOA ẤN INTERACTIVE SVG
 * =========================== */
const HOA_AN_PATTERNS: Record<"arch" | "loop" | "whorl", { label: string; items: DiagramItem[] }> = {
  arch: {
    label: "Vân hình cung (Arch)",
    items: [
      {
        id: "ridge-arch",
        name: "Dòng vân dạng vòm",
        subtitle: "Cấu trúc sóng mở liên tục",
        observed: "Các đường vân chạy từ trái sang phải, nhô nhẹ ở trung tâm rồi thoát ra bên kia mà không tạo vòng khép kín.",
        meaning: "Không có tâm vân (Core) và không có giao điểm tam giác (Delta). Văn hóa dân gian hay liên tưởng đến tính ổn định, chắc chắn.",
      },
      {
        id: "no-delta",
        name: "Không có Delta",
        subtitle: "Đặc trưng hình thái hiếm (~5%)",
        observed: "Không xuất hiện vùng hội tụ ba nhánh đường vân trên bề mặt đầu ngón tay.",
        meaning: "Trong sinh trắc học (chỉ số PII), mỗi vân cung được quy ước 0 giao điểm delta để phục vụ thống kê mật độ hoa văn.",
      },
    ],
  },
  loop: {
    label: "Vân dạng móc (Loop)",
    items: [
      {
        id: "core-loop",
        name: "Tâm vân (Core)",
        subtitle: "Điểm uốn quay đầu trung tâm",
        observed: "Nơi các đường vân vòng ngược lại theo hướng ban đầu xuất phát (hướng ngón út hoặc ngón cái).",
        meaning: "Kết hợp cùng 1 giao điểm Delta để đo số lượng đường vân (ridge count) dùng tính chỉ số TFRC.",
      },
      {
        id: "delta-loop",
        name: "Giao điểm tam giác (Delta)",
        subtitle: "1 giao điểm đặc trưng",
        observed: "Điểm ba nhánh đường vân tách hướng rõ rệt ở một bên biên của đầu ngón tay.",
        meaning: "Phân biệt Móc xuôi (mở về ngón út) và Móc ngược (mở về ngón cái). Dân gian thường gắn với sự linh hoạt, thích ứng.",
      },
    ],
  },
  whorl: {
    label: "Vân dạng xoáy (Whorl)",
    items: [
      {
        id: "core-whorl",
        name: "Tâm vân (Core)",
        subtitle: "Vòng tròn hoặc xoắn ốc khép kín",
        observed: "Các đường vân khép kín đồng tâm hoặc xoắn ốc quanh trục giữa.",
        meaning: "Chiếm khoảng 30–35% dân số. Văn hóa dân gian hay gọi vui là 'hoa tay', liên hệ tinh thần tự chủ và tập trung.",
      },
      {
        id: "delta-left",
        name: "Delta trái",
        subtitle: "Giao điểm tam giác phía trái",
        observed: "Nơi dòng vân tách thành nhánh bao vòng trên và vòng dưới ở phía trái.",
        meaning: "Kết hợp với Delta phải tạo thành tối thiểu 2 giao điểm delta cho mỗi vân xoáy.",
      },
      {
        id: "delta-right",
        name: "Delta phải",
        subtitle: "Giao điểm tam giác phía phải",
        observed: "Giao điểm đối xứng phía phải khép trọn vùng hoa văn trung tâm.",
        meaning: "Dùng để phân loại chi tiết xoáy tâm tròn, xoáy bầu dục, xoáy túi trung tâm hoặc xoáy kép.",
      },
    ],
  },
};

export function HoaAnDiagram() {
  const [pattern, setPattern] = useState<"arch" | "loop" | "whorl">("whorl");
  const current = HOA_AN_PATTERNS[pattern];
  const [selectedId, setSelectedId] = useState<string>(current.items[0].id);

  const handlePatternChange = (next: "arch" | "loop" | "whorl") => {
    setPattern(next);
    setSelectedId(HOA_AN_PATTERNS[next].items[0].id);
  };

  const activeItem = current.items.find((i) => i.id === selectedId) || current.items[0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-5">
        <div className="flex flex-wrap items-center gap-1.5 pb-4 border-b border-[#E8DFD2]">
          {(["arch", "loop", "whorl"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePatternChange(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                pattern === key
                  ? "bg-[#30251F] text-[#F3EEE5]"
                  : "text-[#49372C] hover:bg-[#E8DFD2]"
              }`}
            >
              {HOA_AN_PATTERNS[key].label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center py-6">
          <svg
            viewBox="0 0 320 240"
            className="w-full max-w-[340px] h-auto"
            role="img"
            aria-label={`Sơ đồ tương tác ${current.label}`}
          >
            {/* Outer fingertip frame */}
            <rect
              x="60"
              y="18"
              width="200"
              height="204"
              rx="100"
              fill="#F3EEE5"
              stroke="#C9B9A2"
              strokeWidth="1.5"
            />

            {pattern === "arch" && (
              <g fill="none" stroke="#49372C" strokeWidth="2.2" strokeLinecap="round">
                {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
                  const y = 70 + idx * 20;
                  const lift = 34 - idx * 3;
                  return (
                    <path
                      key={idx}
                      d={`M 82 ${y} Q 160 ${y - lift} 238 ${y}`}
                      opacity={0.78 - idx * 0.05}
                    />
                  );
                })}
                <g
                  onClick={() => setSelectedId("ridge-arch")}
                  className="cursor-pointer"
                >
                  <circle
                    cx="160"
                    cy="92"
                    r="11"
                    fill={selectedId === "ridge-arch" ? "#155B52" : "#FAF7F2"}
                    stroke="#155B52"
                    strokeWidth="2"
                  />
                  <text x="160" y="96" textAnchor="middle" fontSize="10" fill={selectedId === "ridge-arch" ? "#FFFFFF" : "#155B52"} fontWeight="600">
                    1
                  </text>
                </g>
                <g
                  onClick={() => setSelectedId("no-delta")}
                  className="cursor-pointer"
                >
                  <circle
                    cx="208"
                    cy="168"
                    r="11"
                    fill={selectedId === "no-delta" ? "#B58A4B" : "#FAF7F2"}
                    stroke="#B58A4B"
                    strokeWidth="2"
                  />
                  <text x="208" y="172" textAnchor="middle" fontSize="10" fill={selectedId === "no-delta" ? "#FFFFFF" : "#B58A4B"} fontWeight="600">
                    2
                  </text>
                </g>
              </g>
            )}

            {pattern === "loop" && (
              <g fill="none" stroke="#49372C" strokeWidth="2.1" strokeLinecap="round">
                <path d="M 86 190 Q 120 62 175 78 Q 204 88 182 132 Q 165 162 120 198" />
                <path d="M 96 192 Q 128 80 166 94 Q 186 102 170 132 Q 155 156 132 190" />
                <path d="M 108 188 Q 134 98 158 108 Q 170 116 158 134 Q 148 152 140 176" />
                <path d="M 122 178 Q 142 118 152 126" />
                <path d="M 78 164 Q 140 34 222 88 Q 246 118 232 176" opacity="0.55" />
                <path d="M 178 192 Q 200 172 238 190" opacity="0.7" />
                <g onClick={() => setSelectedId("core-loop")} className="cursor-pointer">
                  <circle
                    cx="154"
                    cy="118"
                    r="11"
                    fill={selectedId === "core-loop" ? "#155B52" : "#FAF7F2"}
                    stroke="#155B52"
                    strokeWidth="2"
                  />
                  <text x="154" y="122" textAnchor="middle" fontSize="10" fill={selectedId === "core-loop" ? "#FFFFFF" : "#155B52"} fontWeight="600">
                    C
                  </text>
                </g>
                <g onClick={() => setSelectedId("delta-loop")} className="cursor-pointer">
                  <polygon
                    points="204,158 216,178 192,178"
                    fill={selectedId === "delta-loop" ? "#B58A4B" : "#FAF7F2"}
                    stroke="#B58A4B"
                    strokeWidth="2"
                  />
                  <text x="204" y="175" textAnchor="middle" fontSize="9" fill={selectedId === "delta-loop" ? "#FFFFFF" : "#B58A4B"} fontWeight="700">
                    Δ
                  </text>
                </g>
              </g>
            )}

            {pattern === "whorl" && (
              <g fill="none" stroke="#49372C" strokeWidth="2" strokeLinecap="round">
                {[18, 32, 46, 60].map((r, i) => (
                  <ellipse
                    key={r}
                    cx="160"
                    cy="116"
                    rx={r * 0.85}
                    ry={r}
                    opacity={0.85 - i * 0.1}
                  />
                ))}
                <path d="M 80 184 Q 112 162 160 184 Q 208 162 240 184" opacity="0.7" />
                <path d="M 92 200 Q 160 186 228 200" opacity="0.55" />
                <g onClick={() => setSelectedId("core-whorl")} className="cursor-pointer">
                  <circle
                    cx="160"
                    cy="116"
                    r="11"
                    fill={selectedId === "core-whorl" ? "#155B52" : "#FAF7F2"}
                    stroke="#155B52"
                    strokeWidth="2"
                  />
                  <text x="160" y="120" textAnchor="middle" fontSize="10" fill={selectedId === "core-whorl" ? "#FFFFFF" : "#155B52"} fontWeight="600">
                    C
                  </text>
                </g>
                <g onClick={() => setSelectedId("delta-left")} className="cursor-pointer">
                  <polygon
                    points="102,158 114,178 90,178"
                    fill={selectedId === "delta-left" ? "#B58A4B" : "#FAF7F2"}
                    stroke="#B58A4B"
                    strokeWidth="2"
                  />
                  <text x="102" y="175" textAnchor="middle" fontSize="9" fill={selectedId === "delta-left" ? "#FFFFFF" : "#B58A4B"} fontWeight="700">
                    Δ
                  </text>
                </g>
                <g onClick={() => setSelectedId("delta-right")} className="cursor-pointer">
                  <polygon
                    points="218,158 230,178 206,178"
                    fill={selectedId === "delta-right" ? "#B58A4B" : "#FAF7F2"}
                    stroke="#B58A4B"
                    strokeWidth="2"
                  />
                  <text x="218" y="175" textAnchor="middle" fontSize="9" fill={selectedId === "delta-right" ? "#FFFFFF" : "#B58A4B"} fontWeight="700">
                    Δ
                  </text>
                </g>
              </g>
            )}
          </svg>
        </div>

        <p className="text-xs text-[#6E5C4E] text-center">
          Nhấn vào các điểm ký hiệu (C: Tâm vân, Δ: Giao điểm tam giác) để xem giải thích.
        </p>
      </div>

      <div className="lg:col-span-5 flex flex-col gap-4 rounded-xl border border-[#D9CBB8] bg-white p-6">
        <div className="flex flex-wrap gap-2">
          {current.items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer whitespace-nowrap ${
                selectedId === item.id
                  ? "border-[#155B52] bg-[#155B52]/8 text-[#155B52] font-medium"
                  : "border-[#D9CBB8] text-[#49372C] hover:border-[#B58A4B]"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="pt-2 border-t border-[#E8DFD2]">
          <p className="text-xs text-[#B58A4B] font-medium">{activeItem.subtitle}</p>
          <h4 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1">
            {activeItem.name}
          </h4>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[#49372C]">
          <div>
            <p className="text-xs font-semibold text-[#155B52] mb-1">Quan sát hình thái</p>
            <p>{activeItem.observed}</p>
          </div>
          <div className="pt-3 border-t border-[#E8DFD2]">
            <p className="text-xs font-semibold text-[#B58A4B] mb-1">Ý nghĩa & Liên hệ</p>
            <p>{activeItem.meaning}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===========================
 * 2. THỦ ẤN INTERACTIVE SVG
 * =========================== */
const PALM_ITEMS: DiagramItem[] = [
  {
    id: "sinh-menh",
    name: "Đường Sinh mệnh",
    subtitle: "Vòng cung quanh gò Kim tinh",
    observed: "Chạy từ khoảng giữa ngón cái – ngón trỏ, vòng xuống sát cổ tay bao lấy khối cơ mô cái.",
    meaning: "Trong thủ tướng học truyền thống, đường này gợi liên tưởng đến nhịp sinh hoạt, sức bền và sự thích nghi môi trường. Không phản ánh tuổi thọ.",
  },
  {
    id: "tri-tue",
    name: "Đường Trí tuệ",
    subtitle: "Cắt ngang vùng giữa lòng bàn tay",
    observed: "Khởi nguồn gần đường Sinh mệnh và chạy ngang hoặc chếch nhẹ về phía gò Thái âm.",
    meaning: "Biểu trưng truyền thống cho phong cách tư duy: đường thẳng thiên về logic thực tế; đường cong nhẹ thiên về sáng tạo, trực giác.",
  },
  {
    id: "tinh-cam",
    name: "Đường Tình cảm",
    subtitle: "Nằm ngang dưới gốc bốn ngón tay",
    observed: "Bắt đầu từ cạnh bàn tay dưới ngón út, kéo về phía gốc ngón giữa hoặc ngón trỏ.",
    meaning: "Phản ánh xu hướng biểu đạt cảm xúc và cách xây dựng gắn kết cá nhân trong văn hóa đọc chỉ tay.",
  },
  {
    id: "su-nghiep",
    name: "Đường Sự nghiệp",
    subtitle: "Chạy dọc hướng lên gò Thổ tinh",
    observed: "Có thể bắt nguồn từ cổ tay, giữa lòng bàn tay (Minh Đường) hoặc chếch từ gò Thái âm.",
    meaning: "Gợi nhắc thái độ trước công việc, tính kiên định và những giai đoạn chuyển đổi nghề nghiệp.",
  },
  {
    id: "thai-duong",
    name: "Đường Thái dương",
    subtitle: "Song song dưới ngón áp út",
    observed: "Đường mảnh thẳng đứng bên dưới gốc ngón áp út (gò Thái dương).",
    meaning: "Thường được gắn với sự hứng thú nghệ thuật, khả năng truyền cảm hứng và sự hài lòng trong công việc.",
  },
  {
    id: "hon-nhan",
    name: "Đường Hôn nhân",
    subtitle: "Nếp nhỏ cạnh ngoài dưới ngón út",
    observed: "Một hoặc vài đường ngang ngắn trên rìa ngoài bàn tay, dưới gốc ngón út.",
    meaning: "Diễn giải truyền thống liên hệ đến những mối quan hệ gắn bó quan trọng trong đời.",
  },
  {
    id: "kien-khang",
    name: "Đường Kiện khang",
    subtitle: "Chếch lên phía gò Thủy tinh",
    observed: "Chạy chéo từ gần cổ tay hướng lên gốc ngón út (có người có, có người không).",
    meaning: "Trong cổ thư nhắc nhở chú ý cân bằng lịch làm việc, nghỉ ngơi và thói quen chăm sóc bản thân.",
  },
  {
    id: "minh-duong",
    name: "Minh Đường & Thất Gò",
    subtitle: "Trung tâm lòng bàn tay & các mô cơ",
    observed: "Vùng trũng chính giữa bao quanh bởi 7–8 gò mô cơ (Mộc, Thổ, Thái dương, Thủy, Hỏa, Kim, Thái âm).",
    meaning: "Cổ nhân xem Minh Đường thoáng rộng kết hợp các gò cân đối là biểu tượng của sự bình tĩnh, cởi mở và điều hòa.",
  },
];

export function ThuAnDiagram({ highlightId, onSelect }: { highlightId?: string; onSelect?: (id: string) => void }) {
  const [internalSelected, setInternalSelected] = useState<string>("sinh-menh");
  const activeId = highlightId || internalSelected;
  const setActive = (id: string) => {
    setInternalSelected(id);
    onSelect?.(id);
  };
  const activeItem = PALM_ITEMS.find((i) => i.id === activeId) || PALM_ITEMS[0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-5">
        <svg viewBox="0 0 320 380" className="w-full max-w-[300px] h-auto" role="img" aria-label="Sơ đồ 8 đường chỉ tay và Minh Đường">
          {/* Hand silhouette */}
          <path
            d="M 100 350 L 94 275 Q 74 252 46 210 Q 32 190 48 182 Q 66 176 86 210 L 96 226 L 94 118 Q 94 98 110 98 Q 126 98 126 118 L 128 175 L 136 62 Q 136 42 154 42 Q 172 42 172 62 L 172 170 L 182 72 Q 182 52 200 52 Q 218 52 218 72 L 214 176 L 228 116 Q 232 98 248 102 Q 262 106 258 124 L 244 218 Q 248 278 214 350 Z"
            fill="#F3EEE5"
            stroke="#BFA98E"
            strokeWidth="2"
          />

          {/* Minh Duong center region */}
          <circle
            cx="172"
            cy="248"
            r="26"
            fill={activeId === "minh-duong" ? "#155B52" : "#E8DFD2"}
            fillOpacity={activeId === "minh-duong" ? 0.25 : 0.45}
            stroke={activeId === "minh-duong" ? "#155B52" : "#C9B9A2"}
            strokeDasharray="4 3"
            className="cursor-pointer transition-colors"
            onClick={() => setActive("minh-duong")}
          />

          {/* Sinh menh */}
          <path
            d="M 102 228 Q 146 244 150 326"
            fill="none"
            stroke={activeId === "sinh-menh" ? "#155B52" : "#6E5C4E"}
            strokeWidth={activeId === "sinh-menh" ? 4 : 2.2}
            strokeLinecap="round"
            className="cursor-pointer transition-all"
            onClick={() => setActive("sinh-menh")}
          />

          {/* Tri tue */}
          <path
            d="M 102 228 Q 168 232 228 266"
            fill="none"
            stroke={activeId === "tri-tue" ? "#155B52" : "#6E5C4E"}
            strokeWidth={activeId === "tri-tue" ? 4 : 2.2}
            strokeLinecap="round"
            className="cursor-pointer transition-all"
            onClick={() => setActive("tri-tue")}
          />

          {/* Tinh cam */}
          <path
            d="M 244 202 Q 190 210 120 194"
            fill="none"
            stroke={activeId === "tinh-cam" ? "#155B52" : "#6E5C4E"}
            strokeWidth={activeId === "tinh-cam" ? 4 : 2.2}
            strokeLinecap="round"
            className="cursor-pointer transition-all"
            onClick={() => setActive("tinh-cam")}
          />

          {/* Su nghiep */}
          <path
            d="M 176 340 Q 172 260 164 190"
            fill="none"
            stroke={activeId === "su-nghiep" ? "#B58A4B" : "#9E8970"}
            strokeWidth={activeId === "su-nghiep" ? 3.8 : 1.8}
            strokeLinecap="round"
            className="cursor-pointer transition-all"
            onClick={() => setActive("su-nghiep")}
          />

          {/* Thai duong */}
          <path
            d="M 204 252 Q 204 218 202 192"
            fill="none"
            stroke={activeId === "thai-duong" ? "#B58A4B" : "#9E8970"}
            strokeWidth={activeId === "thai-duong" ? 3.5 : 1.6}
            strokeLinecap="round"
            className="cursor-pointer transition-all"
            onClick={() => setActive("thai-duong")}
          />

          {/* Hon nhan */}
          <path
            d="M 246 184 L 228 186"
            fill="none"
            stroke={activeId === "hon-nhan" ? "#B58A4B" : "#9E8970"}
            strokeWidth={activeId === "hon-nhan" ? 3.5 : 1.8}
            strokeLinecap="round"
            className="cursor-pointer transition-all"
            onClick={() => setActive("hon-nhan")}
          />

          {/* Kien khang */}
          <path
            d="M 184 328 Q 214 276 232 222"
            fill="none"
            stroke={activeId === "kien-khang" ? "#B58A4B" : "#9E8970"}
            strokeWidth={activeId === "kien-khang" ? 3.5 : 1.4}
            strokeDasharray="3 3"
            strokeLinecap="round"
            className="cursor-pointer transition-all"
            onClick={() => setActive("kien-khang")}
          />

          {/* Subtle clickable mount dots */}
          <g fontSize="10" fill="#49372C" fontWeight="500" textAnchor="middle">
            <text x="116" y="182">Mộc</text>
            <text x="158" y="180">Thổ</text>
            <text x="198" y="180">Nhật</text>
            <text x="232" y="180">Thủy</text>
            <text x="122" y="294">Kim</text>
            <text x="216" y="302">Âm</text>
          </g>
        </svg>
        <p className="text-xs text-[#6E5C4E] mt-2 text-center">
          Nhấn trực tiếp vào từng đường chỉ hoặc vùng Minh Đường trên sơ đồ.
        </p>
      </div>

      <div className="lg:col-span-6 flex flex-col gap-4 rounded-xl border border-[#D9CBB8] bg-white p-6">
        <div className="flex flex-wrap gap-1.5">
          {PALM_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item.id)}
              className={`px-2.5 py-1.5 text-xs rounded border transition-colors cursor-pointer whitespace-nowrap ${
                activeId === item.id
                  ? "border-[#155B52] bg-[#155B52] text-white font-medium"
                  : "border-[#D9CBB8] text-[#49372C] hover:border-[#B58A4B]"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E8DFD2]">
          <p className="text-xs text-[#B58A4B] font-medium">{activeItem.subtitle}</p>
          <h4 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1">
            {activeItem.name}
          </h4>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[#49372C]">
          <div>
            <p className="text-xs font-semibold text-[#155B52] mb-1">Vị trí & Quan sát thực tế</p>
            <p>{activeItem.observed}</p>
          </div>
          <div className="pt-3 border-t border-[#E8DFD2]">
            <p className="text-xs font-semibold text-[#B58A4B] mb-1">Diễn giải truyền thống (tham khảo)</p>
            <p>{activeItem.meaning}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===========================
 * 3. DIỆN ẤN INTERACTIVE SVG
 * =========================== */
const DIEN_ITEMS: DiagramItem[] = [
  {
    id: "thuong-dinh",
    name: "Thượng đình",
    subtitle: "Chân tóc đến Ấn đường",
    observed: "Vùng trán chiếm khoảng 1/3 chiều cao khuôn mặt theo tỷ lệ cân đối cổ điển.",
    meaning: "Trong nhân tướng học tượng trưng cho nền tảng học vấn, tư duy hoạch định và giai đoạn thanh thiếu niên.",
  },
  {
    id: "trung-dinh",
    name: "Trung đình",
    subtitle: "Ấn đường đến Chuẩn đầu (đầu mũi)",
    observed: "Gồm lông mày, mắt, sống mũi và hai gò má (Lưỡng quyền) — khoảng 1/3 giữa khuôn mặt.",
    meaning: "Tượng trưng cho khả năng hành động, ý chí bền bỉ và giai đoạn phát triển sự nghiệp trung niên.",
  },
  {
    id: "ha-dinh",
    name: "Hạ đình",
    subtitle: "Nhân trung đến hết Cằm (Địa các)",
    observed: "Gồm nhân trung, miệng, đường hàm và cằm — khoảng 1/3 dưới khuôn mặt.",
    meaning: "Liên hệ sự giao tiếp, giữ gìn nếp sống và độ ổn định, bình an về hậu vận.",
  },
  {
    id: "ngu-quan",
    name: "Ngũ Quan",
    subtitle: "Tai · Mày · Mắt · Mũi · Miệng",
    observed: "Năm bộ phận chính tạo nên thần thái tổng thể và tỷ lệ cân xứng hai bên trái – phải.",
    meaning: "Thái thính quan (Tai), Bảo thọ quan (Mày), Giám sát quan (Mắt), Thẩm biện quan (Mũi), Xuất nạp quan (Miệng).",
  },
  {
    id: "thap-nhi-cung",
    name: "Thập Nhị Cung",
    subtitle: "12 vùng biểu trưng trên diện mạo",
    observed: "Các vùng định vị quanh trán, thái dương, mắt, gò má, sống mũi và cằm.",
    meaning: "Hệ thống khái niệm giúp chiêm nghiệm cân bằng các mối quan hệ: Mệnh, Tài bạch, Quan lộc, Phúc đức, Điền trạch…",
  },
];

export function DienAnDiagram() {
  const [selectedId, setSelectedId] = useState<string>("thuong-dinh");
  const activeItem = DIEN_ITEMS.find((i) => i.id === selectedId) || DIEN_ITEMS[0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-5">
        <svg viewBox="0 0 320 340" className="w-full max-w-[300px] h-auto" role="img" aria-label="Sơ đồ Tam Đình và Ngũ Quan">
          {/* Ears */}
          <ellipse cx="78" cy="176" rx="14" ry="30" fill="#F3EEE5" stroke="#BFA98E" strokeWidth="1.5" />
          <ellipse cx="242" cy="176" rx="14" ry="30" fill="#F3EEE5" stroke="#BFA98E" strokeWidth="1.5" />

          {/* Face oval */}
          <path
            d="M 86 150 Q 86 58 160 54 Q 234 58 234 150 Q 234 252 160 294 Q 86 252 86 150 Z"
            fill="#F3EEE5"
            stroke="#BFA98E"
            strokeWidth="2"
          />

          {/* Three zone bands (clickable) */}
          <rect
            x="92"
            y="60"
            width="136"
            height="72"
            rx="16"
            fill="#155B52"
            fillOpacity={selectedId === "thuong-dinh" ? 0.14 : 0}
            className="cursor-pointer transition-opacity"
            onClick={() => setSelectedId("thuong-dinh")}
          />
          <rect
            x="92"
            y="132"
            width="136"
            height="82"
            fill="#B58A4B"
            fillOpacity={selectedId === "trung-dinh" ? 0.14 : 0}
            className="cursor-pointer transition-opacity"
            onClick={() => setSelectedId("trung-dinh")}
          />
          <rect
            x="98"
            y="214"
            width="124"
            height="74"
            rx="24"
            fill="#155B52"
            fillOpacity={selectedId === "ha-dinh" ? 0.14 : 0}
            className="cursor-pointer transition-opacity"
            onClick={() => setSelectedId("ha-dinh")}
          />

          {/* Horizontal Tam Dinh dividers */}
          <line x1="60" y1="132" x2="260" y2="132" stroke="#B58A4B" strokeDasharray="4 4" strokeWidth="1.2" />
          <line x1="60" y1="214" x2="260" y2="214" stroke="#B58A4B" strokeDasharray="4 4" strokeWidth="1.2" />

          {/* Facial features (Ngu Quan) */}
          <g
            fill="none"
            stroke={selectedId === "ngu-quan" ? "#155B52" : "#49372C"}
            strokeWidth={selectedId === "ngu-quan" ? 2.4 : 1.7}
            strokeLinecap="round"
            className="cursor-pointer"
            onClick={() => setSelectedId("ngu-quan")}
          >
            {/* Eyebrows */}
            <path d="M 114 134 Q 130 124 146 132" />
            <path d="M 174 132 Q 190 124 206 134" />
            {/* Eyes */}
            <ellipse cx="130" cy="152" rx="14" ry="6" />
            <circle cx="130" cy="152" r="2.5" fill={selectedId === "ngu-quan" ? "#155B52" : "#49372C"} />
            <ellipse cx="190" cy="152" rx="14" ry="6" />
            <circle cx="190" cy="152" r="2.5" fill={selectedId === "ngu-quan" ? "#155B52" : "#49372C"} />
            {/* Nose */}
            <path d="M 160 144 L 160 202" />
            <path d="M 146 204 Q 160 214 174 204" />
            {/* Mouth */}
            <path d="M 134 240 Q 160 232 186 240" />
            <path d="M 136 242 Q 160 256 184 242" />
          </g>

          {/* 12 cung marker dots */}
          {selectedId === "thap-nhi-cung" && (
            <g fill="#B58A4B">
              <circle cx="160" cy="96" r="4" />
              <circle cx="160" cy="132" r="4" />
              <circle cx="118" cy="108" r="4" />
              <circle cx="202" cy="108" r="4" />
              <circle cx="160" cy="206" r="4" />
              <circle cx="116" cy="186" r="4" />
              <circle cx="204" cy="186" r="4" />
              <circle cx="160" cy="272" r="4" />
            </g>
          )}

          {/* Zone labels */}
          <g fontSize="10" fill="#6E5C4E" fontWeight="500">
            <text x="16" y="100">Thượng</text>
            <text x="16" y="112">đình</text>
            <text x="16" y="172">Trung</text>
            <text x="16" y="184">đình</text>
            <text x="16" y="250">Hạ</text>
            <text x="16" y="262">đình</text>
          </g>
        </svg>

        <p className="text-xs text-[#6E5C4E] mt-2 text-center">
          Nhấn vào từng tầng Tam Đình hoặc Ngũ Quan để đối chiếu mô tả.
        </p>
      </div>

      <div className="lg:col-span-6 flex flex-col gap-4 rounded-xl border border-[#D9CBB8] bg-white p-6">
        <div className="flex flex-wrap gap-1.5">
          {DIEN_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`px-2.5 py-1.5 text-xs rounded border transition-colors cursor-pointer whitespace-nowrap ${
                selectedId === item.id
                  ? "border-[#155B52] bg-[#155B52] text-white font-medium"
                  : "border-[#D9CBB8] text-[#49372C] hover:border-[#B58A4B]"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-[#E8DFD2]">
          <p className="text-xs text-[#B58A4B] font-medium">{activeItem.subtitle}</p>
          <h4 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1">
            {activeItem.name}
          </h4>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[#49372C]">
          <div>
            <p className="text-xs font-semibold text-[#155B52] mb-1">Quan sát tỷ lệ hình ảnh</p>
            <p>{activeItem.observed}</p>
          </div>
          <div className="pt-3 border-t border-[#E8DFD2]">
            <p className="text-xs font-semibold text-[#B58A4B] mb-1">Diễn giải cổ điển (tham khảo)</p>
            <p>{activeItem.meaning}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
