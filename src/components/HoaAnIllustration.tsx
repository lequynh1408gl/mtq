import { useState } from "react";

interface HoaAnIllustrationProps {
  classificationGroup: string;
}

type PatternKey = "arch" | "loop" | "whorl";

function detectPatternKey(group: string): PatternKey {
  const lower = group.toLowerCase();
  if (lower.includes("cung") || lower.includes("arch")) return "arch";
  if (lower.includes("móc") || lower.includes("nước") || lower.includes("loop")) return "loop";
  return "whorl";
}

const PATTERN_CAPTION: Record<
  PatternKey,
  {
    name: string;
    illustrationCaption: string;
    diagramCaption: string;
  }
> = {
  arch: {
    name: "Vân hình cung",
    illustrationCaption: "Đường vân chạy thành vòm sóng mở liên tục từ bên này sang bên kia đầu ngón tay.",
    diagramCaption: "Dạng cung thường không có Tâm vân khép kín và không có Giao điểm tam giác.",
  },
  loop: {
    name: "Vân dạng móc",
    illustrationCaption: "Đường vân uốn cong quay đầu về cùng một phía như hình móc hoặc dòng nước đổ.",
    diagramCaption: "Gồm 1 Tâm vân (chấm xanh) tại đỉnh vòng quay đầu và 1 Giao điểm tam giác (tam giác vàng).",
  },
  whorl: {
    name: "Vân dạng xoáy",
    illustrationCaption: "Đường vân xếp thành vòng tròn đồng tâm hoặc xoắn ốc bao quanh vùng giữa đầu ngón tay.",
    diagramCaption: "Gồm tối thiểu 1 Tâm vân ở giữa và 2 Giao điểm tam giác nằm về hai phía biên.",
  },
};

export function HoaAnIllustration({ classificationGroup }: HoaAnIllustrationProps) {
  const [tab, setTab] = useState<"illustration" | "diagram">("illustration");
  const key = detectPatternKey(classificationGroup);
  const meta = PATTERN_CAPTION[key];

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center gap-1 rounded-lg bg-[#E8DFD2] p-0.5 self-start">
        <button
          type="button"
          onClick={() => setTab("illustration")}
          className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === "illustration"
              ? "bg-white text-[#30251F] shadow-sm"
              : "text-[#49372C] hover:text-[#30251F]"
          }`}
        >
          Minh họa
        </button>
        <button
          type="button"
          onClick={() => setTab("diagram")}
          className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
            tab === "diagram"
              ? "bg-white text-[#30251F] shadow-sm"
              : "text-[#49372C] hover:text-[#30251F]"
          }`}
        >
          Sơ đồ tâm & giao điểm
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center rounded-xl border border-[#E8DFD2] bg-[#F3EEE5] p-3 min-h-[175px]">
        <svg
          viewBox="0 0 220 180"
          className="h-auto w-full max-w-[210px]"
          role="img"
          aria-label={`${tab === "illustration" ? "Minh họa nét vân" : "Sơ đồ tâm vân và giao điểm tam giác"} ${meta.name}`}
        >
          <rect
            x="40"
            y="10"
            width="140"
            height="160"
            rx="70"
            fill="#FAF7F2"
            stroke="#D9CBB8"
            strokeWidth="1.2"
          />

          {key === "arch" && (
            <g fill="none" stroke="#30251F" strokeWidth="1.8" strokeLinecap="round">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const y = 46 + i * 16;
                const lift = 30 - i * 2.5;
                return (
                  <path
                    key={i}
                    d={`M 54 ${y} Q 110 ${y - lift} 166 ${y}`}
                    opacity={0.85 - i * 0.05}
                  />
                );
              })}
              {tab === "diagram" && (
                <g>
                  <line x1="68" y1="90" x2="152" y2="90" stroke="#155B52" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx="110" cy="70" r="5" fill="#155B52" stroke="#FFFFFF" strokeWidth="1.5" />
                  <text x="110" y="136" textAnchor="middle" fontSize="9.5" fill="#49372C" fontWeight="500">
                    Không có giao điểm tam giác
                  </text>
                </g>
              )}
            </g>
          )}

          {key === "loop" && (
            <g fill="none" stroke="#30251F" strokeWidth="1.8" strokeLinecap="round">
              <path d="M 58 148 Q 78 44 122 56 Q 144 64 128 100 Q 116 126 84 156" />
              <path d="M 68 150 Q 86 58 116 68 Q 132 76 118 102 Q 108 122 94 148" />
              <path d="M 78 146 Q 94 74 112 82 Q 120 88 112 104 Q 104 120 100 136" />
              <path d="M 90 136 Q 102 92 108 98" />
              <path d="M 52 126 Q 96 22 158 66 Q 174 88 164 134" opacity="0.55" />
              <path d="M 128 150 Q 144 134 166 148" opacity="0.72" />
              {tab === "diagram" && (
                <g>
                  <line x1="108" y1="88" x2="144" y2="128" stroke="#155B52" strokeWidth="1.1" strokeDasharray="3 2" />
                  <circle cx="108" cy="88" r="5.5" fill="#155B52" stroke="#FFFFFF" strokeWidth="1.5" />
                  <polygon points="144,121 150,132 138,132" fill="#B58A4B" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
                  <text x="108" y="75" textAnchor="middle" fontSize="8.5" fill="#155B52" fontWeight="600">
                    Tâm vân
                  </text>
                  <text x="144" y="145" textAnchor="middle" fontSize="8.5" fill="#946E36" fontWeight="600">
                    Giao điểm
                  </text>
                </g>
              )}
            </g>
          )}

          {key === "whorl" && (
            <g fill="none" stroke="#30251F" strokeWidth="1.7" strokeLinecap="round">
              {[12, 22, 32, 42].map((r, i) => (
                <ellipse
                  key={r}
                  cx="110"
                  cy="86"
                  rx={r * 0.86}
                  ry={r}
                  opacity={0.88 - i * 0.08}
                />
              ))}
              <path d="M 52 140 Q 76 122 110 140 Q 144 122 168 140" opacity="0.7" />
              <path d="M 64 152 Q 110 142 156 152" opacity="0.55" />
              {tab === "diagram" && (
                <g>
                  <line x1="68" y1="126" x2="110" y2="86" stroke="#155B52" strokeWidth="1" strokeDasharray="3 2" />
                  <line x1="152" y1="126" x2="110" y2="86" stroke="#155B52" strokeWidth="1" strokeDasharray="3 2" />
                  <circle cx="110" cy="86" r="5.5" fill="#155B52" stroke="#FFFFFF" strokeWidth="1.5" />
                  <polygon points="68,119 74,130 62,130" fill="#B58A4B" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
                  <polygon points="152,119 158,130 146,130" fill="#B58A4B" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
                  <text x="110" y="73" textAnchor="middle" fontSize="8.5" fill="#155B52" fontWeight="600">
                    Tâm vân
                  </text>
                  <text x="68" y="143" textAnchor="middle" fontSize="8" fill="#946E36" fontWeight="600">
                    Giao điểm
                  </text>
                  <text x="152" y="143" textAnchor="middle" fontSize="8" fill="#946E36" fontWeight="600">
                    Giao điểm
                  </text>
                </g>
              )}
            </g>
          )}
        </svg>
      </div>

      <p className="text-xs leading-relaxed text-[#6E5C4E]">
        {tab === "illustration" ? meta.illustrationCaption : meta.diagramCaption}
      </p>
    </div>
  );
}
