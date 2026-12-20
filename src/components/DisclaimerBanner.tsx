import { ShieldCheck } from "lucide-react";
import { DISCLAIMER_TEXT } from "../data/knowledge";

interface DisclaimerBannerProps {
  compact?: boolean;
  customText?: string;
}

export function DisclaimerBanner({ compact = false, customText }: DisclaimerBannerProps) {
  return (
    <div
      className={`rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] text-[#49372C] ${
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3.5 text-xs sm:text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#155B52]" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold text-[#30251F]">Lưu ý học thuật: </span>
          {customText || DISCLAIMER_TEXT}
        </p>
      </div>
    </div>
  );
}
