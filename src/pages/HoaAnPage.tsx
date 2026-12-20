import { useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Contrast,
  Download,
  ImageDown,
  Loader2,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  ScanLine,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { HOA_AN_FINGERS } from "../data/knowledge";
import {
  compressImageToCanvas,
  enhanceRidgeContrast,
  formatFileSize,
  generateRidgeOrientationMap,
  validateImageFile,
  type CompressedImage,
  type RidgeOrientationMapResult,
} from "../lib/imageUtils";
import { downloadTextFile, exportElementAsPng, triggerPdfPrint } from "../lib/exportUtils";
import type { ActiveChatContext, ArchiveRecord, HoaAnCulturalResult, HoaAnResult } from "../types";
import { DisclaimerBanner } from "../components/DisclaimerBanner";
import { HoaAnIllustration } from "../components/HoaAnIllustration";

interface HoaAnPageProps {
  onSaveArchive: (record: ArchiveRecord) => void;
  onAskMinhLuan: (context: ActiveChatContext, starterPrompt: string) => void;
}

const CAPTURE_STEPS = [
  { num: "01", title: "Ánh sáng đều", desc: "Đứng gần cửa sổ hoặc đèn trắng tán xạ, tránh bóng râm hay đèn flash gắt." },
  { num: "02", title: "Nền tương phản nhẹ", desc: "Giữ đầu ngón tay sạch, khô ráo trước nền tối hoặc trung tính để nổi đường vân." },
  { num: "03", title: "Giữ khoảng cách macro", desc: "Đặt camera cách đầu ngón tay 8–12 cm, chạm màn hình lấy nét đúng vùng tâm vân." },
  { num: "04", title: "Chụp thẳng đứng", desc: "Giữ ngón tay song song mặt kính camera, tránh rung tay hoặc nghiêng quá 15°." },
];

function createRecordCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `VT-${num}`;
}

function getFallbackCommonName(group: string): string {
  const lower = group.toLowerCase();
  if (lower.includes("xoáy") || lower.includes("whorl")) return "Hoa tay (vân xoáy tròn / xoắn)";
  if (lower.includes("móc") || lower.includes("loop")) return "Vân nước / vân quai móc";
  if (lower.includes("cung") || lower.includes("arch")) return "Vân núi / vân sóng vòm";
  return "Chưa xác định";
}

function getFallbackPopulationRate(group: string): string {
  const lower = group.toLowerCase();
  if (lower.includes("xoáy") || lower.includes("whorl")) return "Khoảng 30–35% dân số";
  if (lower.includes("móc") || lower.includes("loop")) return "Khoảng 60–65% dân số";
  if (lower.includes("cung") || lower.includes("arch")) return "Khoảng 5% dân số";
  return "Đang cập nhật";
}

export function HoaAnPage({ onSaveArchive, onAskMinhLuan }: HoaAnPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  const [image, setImage] = useState<CompressedImage | null>(null);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [showEnhanced, setShowEnhanced] = useState(false);
  const [handSide, setHandSide] = useState<"left" | "right" | "unknown">("right");
  const [fingerName, setFingerName] = useState<string>(HOA_AN_FINGERS[0]);

  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<HoaAnResult | null>(null);
  const [ridgeMap, setRidgeMap] = useState<RidgeOrientationMapResult | null>(null);
  const [recordCode, setRecordCode] = useState<string>("");
  const [analyzedAt, setAnalyzedAt] = useState<string>("");

  const [cultural, setCultural] = useState<HoaAnCulturalResult | null>(null);
  const [loadingCultural, setLoadingCultural] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setRidgeMap(null);
    setCultural(null);
    setSavedNotice(null);

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const compressed = await compressImageToCanvas(file, 1024, 0.85);
      setImage(compressed);
      setEnhancedUrl(null);
      setShowEnhanced(false);
    } catch {
      setError("Không thể nén và đọc ảnh vừa chọn. Vui lòng thử ảnh khác.");
    }
  };

  const handleToggleContrast = async () => {
    if (!image) return;
    if (!showEnhanced && !enhancedUrl) {
      const processed = await enhanceRidgeContrast(image.dataUrl);
      setEnhancedUrl(processed);
      setShowEnhanced(true);
    } else {
      setShowEnhanced((prev) => !prev);
    }
  };

  const handleClearSession = () => {
    setImage(null);
    setEnhancedUrl(null);
    setShowEnhanced(false);
    setResult(null);
    setRidgeMap(null);
    setCultural(null);
    setError(null);
    setSavedNotice(null);
    setRecordCode("");
    setAnalyzedAt("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setScanning(true);
    setError(null);
    setResult(null);
    setRidgeMap(null);
    setCultural(null);
    setSavedNotice(null);

    try {
      const [mapMetrics, apiRes] = await Promise.all([
        generateRidgeOrientationMap(image.dataUrl),
        fetch("/api/analyze/hoa-an", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: { base64: image.base64, mimeType: image.mimeType },
            fingerName,
            handSide,
          }),
        }),
      ]);

      const data = await apiRes.json();
      if (!apiRes.ok) {
        setError(data?.error || "Không thể phân tích ảnh lúc này.");
        return;
      }

      const parsed = data as HoaAnResult;
      const merged: HoaAnResult = {
        ...parsed,
        coherenceScore: mapMetrics.coherenceScore,
        clarityScore: mapMetrics.clarityScore,
        dominantDirection: parsed.dominantDirection || mapMetrics.dominantDirectionLabel,
        estimatedDensity: parsed.estimatedDensity || mapMetrics.densityEstimate,
      };

      setRidgeMap(mapMetrics);
      setResult(merged);
      setRecordCode(createRecordCode());
      setAnalyzedAt(new Date().toLocaleString("vi-VN"));
    } catch {
      setError("Mất kết nối tới máy chủ phân tích. Vui lòng thử lại.");
    } finally {
      setScanning(false);
    }
  };

  const handleCulturalDecode = async () => {
    if (!result || !result.qualityOk) return;
    setLoadingCultural(true);
    setError(null);
    try {
      const res = await fetch("/api/analyze/hoa-an-cultural", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patternGroup: result.classificationGroup,
          subPattern: result.classificationSubType,
          structuralSummary: result.structuralFeatures,
          fingerName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Không thể tạo giải mã tham khảo lúc này.");
        return;
      }
      setCultural(data as HoaAnCulturalResult);
    } catch {
      setError("Không thể kết nối máy chủ khi tải giải mã tham khảo.");
    } finally {
      setLoadingCultural(false);
    }
  };

  const handleSaveToArchive = () => {
    if (!result || !result.qualityOk) return;
    const record: ArchiveRecord = {
      id: recordCode || `hoa-${Date.now()}`,
      discipline: "hoa-an",
      title: `Hoa Ấn · ${result.classificationGroup} (${fingerName})`,
      summary: `${result.classificationSubType} — Mã ${recordCode || "VT"} · Độ rõ nét ${result.clarityScore ?? "--"}/100`,
      createdAt: new Date().toISOString(),
      sourceLabel: handSide === "left" ? "Tay trái" : handSide === "right" ? "Tay phải" : "Ảnh đầu ngón tay",
      hoaAnData: {
        result,
        cultural: cultural ?? undefined,
        fingerName,
        handSide,
      },
    };
    onSaveArchive(record);
    setSavedNotice("Đã lưu báo cáo vào Thư tịch (không lưu trữ ảnh sinh trắc gốc).");
  };

  const handleDownloadTxt = () => {
    if (!result) return;
    const coreCount = result.estimatedCorePoints?.length ?? 0;
    const deltaCount = result.estimatedDeltaPoints?.length ?? 0;
    const lines = [
      "MINH TƯỚNG QUÁN — KẾT QUẢ PHÂN TÍCH CẤU TRÚC ĐƯỜNG VÂN (HOA ẤN)",
      `Trạng thái: Phân tích hoàn tất · Mã hồ sơ: ${recordCode || "VT-000000"} · ${analyzedAt}`,
      `Vị trí: ${fingerName} (${handSide === "left" ? "Tay trái" : handSide === "right" ? "Tay phải" : "Chưa rõ bên"})`,
      "",
      "THẺ 01 – HÌNH DẠNG ĐƯỜNG VÂN",
      result.ridgePatternShape,
      `Hướng chủ đạo: ${result.dominantDirection || ridgeMap?.dominantDirectionLabel || "Chưa xác định"}`,
      "",
      "THẺ 02 – PHÂN LOẠI VÂN TAY",
      `Nhóm vân: ${result.classificationGroup} (${result.classificationSubType})`,
      `Tên gọi quen thuộc: ${result.commonName || getFallbackCommonName(result.classificationGroup)}`,
      `Tỷ lệ phổ biến: ${result.populationRate || getFallbackPopulationRate(result.classificationGroup)}`,
      `Độ đồng hướng: ${result.coherenceScore ?? ridgeMap?.coherenceScore ?? "--"}/100`,
      "",
      "THẺ 03 – THÔNG SỐ ĐO ĐẠC THỰC TẾ",
      `- Mật độ đường vân ước lượng: ${result.estimatedDensity || ridgeMap?.densityEstimate || "Chưa đo được"}`,
      `- Hướng dòng vân chủ đạo: ${result.dominantDirection || ridgeMap?.dominantDirectionLabel || "Chưa xác định"}`,
      `- Số điểm đặc trưng phát hiện: ${coreCount} Tâm vân, ${deltaCount} Giao điểm tam giác`,
      `- Độ rõ nét đường vân: ${result.clarityScore ?? ridgeMap?.clarityScore ?? "--"}/100`,
      `- Độ đồng hướng vùng vân: ${result.coherenceScore ?? ridgeMap?.coherenceScore ?? "--"}/100`,
      "",
      "THẺ 06 – CƠ SỞ PHÂN LOẠI CẤU TRÚC",
      result.classificationBasis || result.morphologicalExplanation,
      `Độ sắc nét ảnh đo được: ${result.clarityScore ?? ridgeMap?.clarityScore ?? "--"}/100`,
      "",
      "LƯU Ý GIỚI HẠN KHOA HỌC",
      "Kết quả chỉ mô tả hình thái bề mặt da (hình dạng đường vân, mật độ, tâm vân và giao điểm tam giác), hoàn toàn không dùng để suy đoán tính cách, trí thông minh, sức khỏe hay tương lai.",
    ];
    if (cultural) {
      lines.push(
        "",
        "--- GIẢI MÃ THAM KHẢO (VĂN HÓA DÂN GIAN – GIÁO DỤC & GIẢI TRÍ) ---",
        `Tổng quan: ${cultural.overview}`,
        `Sự nghiệp: ${cultural.career}`,
        `Tình duyên: ${cultural.relationships}`,
        `Tài lộc: ${cultural.finance}`,
        `Học tập: ${cultural.learning}`,
        `Thông điệp: ${cultural.message}`,
        `Lưu ý: ${cultural.folkNote}`
      );
    }
    downloadTextFile(`MinhTuongQuan-HoaAn-${recordCode || Date.now()}.txt`, lines.join("\n"));
  };

  const displaySrc = showEnhanced && enhancedUrl ? enhancedUrl : image?.dataUrl;
  const coreCount = result?.estimatedCorePoints?.length ?? 0;
  const deltaCount = result?.estimatedDeltaPoints?.length ?? 0;
  const clarityScore = result?.clarityScore ?? ridgeMap?.clarityScore ?? 0;
  const coherenceScore = result?.coherenceScore ?? ridgeMap?.coherenceScore ?? 0;
  const dominantDirection =
    result?.dominantDirection || ridgeMap?.dominantDirectionLabel || "Chưa xác định";
  const densityEstimate =
    result?.estimatedDensity || ridgeMap?.densityEstimate || "Mật độ trung bình";
  const commonName = result
    ? result.commonName || getFallbackCommonName(result.classificationGroup)
    : "";
  const populationRate = result
    ? result.populationRate || getFallbackPopulationRate(result.classificationGroup)
    : "";

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="space-y-2 border-b border-[#D9CBB8] pb-5">
        <p className="text-xs text-[#6E5C4E]">Module 1 · Phân tích hình thái vân tay</p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#30251F]">
          Hoa Ấn — Quan sát cấu trúc đường vân
        </h1>
        <p className="text-sm sm:text-base text-[#49372C] max-w-3xl leading-relaxed">
          Tải ảnh cận cảnh đầu ngón tay để nén nhẹ ngay trên trình duyệt, tăng tương phản kiểm tra đường vân và trích xuất bản đồ hướng vân, tâm vân & giao điểm tam giác trung thực.
        </p>
      </div>

      <DisclaimerBanner />

      {/* 4-step photo guide */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CAPTURE_STEPS.map((step) => (
          <div
            key={step.num}
            className="rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-4 space-y-1.5"
          >
            <span className="text-xs font-semibold tabular-nums text-[#B58A4B]">{step.num}</span>
            <h2 className="font-serif-display text-xl font-semibold text-[#30251F]">{step.title}</h2>
            <p className="text-xs leading-relaxed text-[#49372C]">{step.desc}</p>
          </div>
        ))}
      </section>

      {/* Upload & Image Marker Preview Section */}
      <section className="rounded-xl border border-[#D9CBB8] bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left: Preview with 1:1 Markers */}
          <div className="lg:col-span-7 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
            />

            {!image ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#C9B9A2] bg-[#FAF7F2] px-6 py-16 text-center transition-colors hover:border-[#155B52] hover:bg-[#F3EEE5] cursor-pointer"
              >
                <Upload className="h-9 w-9 text-[#155B52]" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#30251F]">Chọn ảnh vân tay từ thiết bị</p>
                  <p className="text-xs text-[#6E5C4E]">
                    Hỗ trợ PNG, JPG, JPEG · Tối đa 10 MB · Tự động nén nhẹ bằng Canvas
                  </p>
                </div>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-[#D9CBB8] bg-[#30251F]">
                  <div
                    className={`relative ${
                      image.width / image.height >= 4 / 3 ? "w-full" : "h-full"
                    }`}
                    style={{ aspectRatio: `${image.width} / ${image.height}` }}
                  >
                    <img
                      src={displaySrc || image.dataUrl}
                      alt="Xem trước ảnh vân tay"
                      className="block h-full w-full object-contain"
                    />

                    {/* Strictly 1:1 aspect-ratio HTML markers — never distorted */}
                    {result?.qualityOk && !scanning && (
                      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                        {result.estimatedCorePoints?.map((p, idx) => {
                          const left = Math.max(4, Math.min(96, p.x));
                          const top = Math.max(4, Math.min(96, p.y));
                          return (
                            <div
                              key={`core-${idx}`}
                              style={{
                                position: "absolute",
                                left: `${left}%`,
                                top: `${top}%`,
                                width: "14px",
                                height: "14px",
                                aspectRatio: "1 / 1",
                                borderRadius: "50%",
                                transform: "translate(-50%, -50%)",
                              }}
                              className="border-2 border-white bg-[#155B52] shadow-md"
                              title={p.label || "Tâm vân"}
                            />
                          );
                        })}

                        {result.estimatedDeltaPoints?.map((p, idx) => {
                          const left = Math.max(4, Math.min(96, p.x));
                          const top = Math.max(4, Math.min(96, p.y));
                          return (
                            <div
                              key={`delta-${idx}`}
                              style={{
                                position: "absolute",
                                left: `${left}%`,
                                top: `${top}%`,
                                width: "16px",
                                height: "16px",
                                aspectRatio: "1 / 1",
                                transform: "translate(-50%, -50%)",
                              }}
                              className="flex items-center justify-center"
                              title={p.label || "Giao điểm tam giác (Delta)"}
                            >
                              <svg viewBox="0 0 16 16" className="h-4 w-4 block drop-shadow-md">
                                <polygon
                                  points="8,1.5 14.5,13.5 1.5,13.5"
                                  fill="#B58A4B"
                                  stroke="#FFFFFF"
                                  strokeWidth="1.5"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {scanning && (
                    <div className="absolute inset-0 bg-[#30251F]/40">
                      <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-[#B58A4B] to-transparent shadow-[0_0_20px_#B58A4B] animate-scan-sweep" />
                      <div className="absolute inset-x-0 bottom-4 flex justify-center">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-[#30251F]/90 px-4 py-2 text-xs font-medium text-[#F3EEE5]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B58A4B]" />
                          Đang kiểm tra độ rõ nét và cấu trúc đường vân...
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E5C4E]">
                  <span className="tabular-nums">
                    Ảnh đã nén: {image.width} × {image.height}px · {formatFileSize(image.sizeBytes)}
                  </span>
                  {result?.qualityOk && (
                    <span className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#155B52] border border-white shadow-sm" />
                        Tâm vân ({coreCount})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-block h-0 w-0 border-l-[5px] border-r-[5px] border-b-[9px] border-l-transparent border-r-transparent border-b-[#B58A4B]" />
                        Delta ({deltaCount})
                      </span>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="hoa-hand" className="block text-xs font-medium text-[#49372C] mb-1">
                  Bàn tay
                </label>
                <select
                  id="hoa-hand"
                  value={handSide}
                  onChange={(e) => setHandSide(e.target.value as "left" | "right" | "unknown")}
                  className="w-full rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
                >
                  <option value="right">Tay phải</option>
                  <option value="left">Tay trái</option>
                  <option value="unknown">Chưa xác định</option>
                </select>
              </div>
              <div>
                <label htmlFor="hoa-finger" className="block text-xs font-medium text-[#49372C] mb-1">
                  Đầu ngón tay
                </label>
                <select
                  id="hoa-finger"
                  value={fingerName}
                  onChange={(e) => setFingerName(e.target.value)}
                  className="w-full rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
                >
                  {HOA_AN_FINGERS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            {image && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleToggleContrast}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    showEnhanced
                      ? "border-[#155B52] bg-[#155B52] text-white"
                      : "border-[#D9CBB8] bg-[#FAF7F2] text-[#30251F] hover:bg-[#E8DFD2]"
                  }`}
                >
                  <Contrast className="h-3.5 w-3.5" aria-hidden="true" />
                  {showEnhanced ? "Xem ảnh gốc" : "Tăng tương phản xem đường vân"}
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Tải ảnh khác
                </button>

                <button
                  type="button"
                  onClick={handleClearSession}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3 py-2 text-xs font-medium text-[#7A3528] hover:bg-[#F7ECE8] cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Xóa ảnh & dữ liệu phiên
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!image || scanning}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#30251F] px-5 py-3 text-sm font-semibold text-[#F3EEE5] transition-colors hover:bg-[#155B52] disabled:opacity-45 cursor-pointer"
            >
              {scanning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang quét đường vân...
                </>
              ) : (
                <>
                  <ScanLine className="h-4 w-4 text-[#B58A4B]" aria-hidden="true" />
                  BẮT ĐẦU PHÂN TÍCH
                </>
              )}
            </button>

            <div className="rounded-lg border border-[#E8DFD2] bg-[#FAF7F2] p-3.5 text-xs leading-relaxed text-[#6E5C4E]">
              Ảnh chỉ nén cục bộ bằng Canvas và gửi xử lý tạm thời. Hệ thống sẽ cảnh báo trung thực và từ chối tạo dữ liệu giả nếu ảnh mờ, thiếu sáng hoặc không nhìn thấy đường vân.
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#C98D7E] bg-[#FDF3F0] p-3 text-xs leading-relaxed text-[#7A3528]">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Honest Quality Rejection */}
      {result && !result.qualityOk && (
        <section className="rounded-xl border border-[#C98D7E] bg-[#FDF3F0] p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-[#8C3B2B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#7A3528]">
                Ảnh chưa đạt độ rõ nét để phân tích
              </h2>
              <p className="text-xs text-[#8C3B2B] mt-1">
                Đánh giá: {result.qualityLevel} · Không tạo dữ liệu giả mạo
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[#5C291E]">{result.qualityReason}</p>
          {result.retakeTips?.length > 0 && (
            <div className="space-y-1.5 border-t border-[#E6C5BC] pt-3">
              <p className="text-xs font-semibold text-[#7A3528]">Hướng dẫn chụp lại:</p>
              <ul className="space-y-1 text-sm text-[#5C291E]">
                {result.retakeTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-1 rounded-full bg-[#8C3B2B] shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg bg-[#7A3528] px-4 py-2 text-xs font-medium text-white hover:bg-[#5E281E] cursor-pointer"
          >
            Tải ảnh mới rõ nét hơn
          </button>
        </section>
      )}

      {/* =========================================
       * 6-CARD RESULTS LAYOUT
       * ========================================= */}
      {result && result.qualityOk && (
        <div ref={reportRef} className="print-area space-y-6">
          {/* Result Header */}
          <section className="flex flex-col gap-4 border-b border-[#D9CBB8] pb-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="text-xs text-[#6E5C4E] tabular-nums">
                <span className="font-semibold text-[#155B52]">Phân tích hoàn tất</span>
                {" · "}
                Mã hồ sơ: <span className="font-medium text-[#30251F]">{recordCode}</span>
                {" · "}
                {analyzedAt}
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#30251F]">
                Kết quả phân tích cấu trúc đường vân
              </h2>
            </div>

            <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={scanning}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] transition-colors hover:bg-[#E8DFD2] cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Phân tích lại
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#30251F] px-4 py-2 text-xs font-medium text-[#F3EEE5] transition-colors hover:bg-[#155B52] cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-[#B58A4B]" aria-hidden="true" />
                Tải kết quả
              </button>
            </div>
          </section>

          {/* 6-Card Grid: 3 columns desktop, 1–2 columns mobile/tablet */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
            {/* Thẻ 01 – Hình dạng đường vân */}
            <article className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5">
              <p className="text-xs font-semibold tabular-nums text-[#B58A4B]">
                Thẻ 01 · Hình dạng đường vân
              </p>
              <h3 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1.5">
                Dòng chảy bề mặt da
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#49372C]">
                {result.ridgePatternShape}
              </p>
              <div className="mt-4 border-t border-[#E8DFD2] pt-3 text-xs text-[#6E5C4E]">
                Hướng chủ đạo:{" "}
                <span className="font-semibold text-[#30251F]">{dominantDirection}</span>
              </div>
            </article>

            {/* Thẻ 02 – Phân loại vân tay */}
            <article className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5">
              <p className="text-xs font-semibold tabular-nums text-[#B58A4B]">
                Thẻ 02 · Phân loại vân tay
              </p>
              <h3 className="font-serif-display text-2xl font-semibold text-[#155B52] mt-1.5">
                {result.classificationGroup}
              </h3>
              <div className="mt-3 flex-1 space-y-2.5 text-sm text-[#49372C]">
                <p>
                  <span className="text-xs text-[#6E5C4E] block">Phân dạng chi tiết</span>
                  <span className="font-medium text-[#30251F]">{result.classificationSubType}</span>
                </p>
                <p>
                  <span className="text-xs text-[#6E5C4E] block">Tên gọi quen thuộc</span>
                  <span>{commonName}</span>
                </p>
                <p>
                  <span className="text-xs text-[#6E5C4E] block">Tỷ lệ phổ biến trong dân số</span>
                  <span className="tabular-nums">{populationRate}</span>
                </p>
              </div>
              <div className="mt-4 border-t border-[#E8DFD2] pt-3 text-xs text-[#6E5C4E] tabular-nums">
                Độ đồng hướng:{" "}
                <span className="font-semibold text-[#30251F]">{coherenceScore}/100</span>
              </div>
            </article>

            {/* Thẻ 03 – Thông số đo đạc thực tế */}
            <article className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5">
              <p className="text-xs font-semibold tabular-nums text-[#B58A4B]">
                Thẻ 03 · Thông số đo đạc thực tế
              </p>
              <h3 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1.5">
                Chỉ số vùng vân
              </h3>
              <dl className="mt-3 flex-1 divide-y divide-[#E8DFD2] text-xs">
                <div className="flex items-start justify-between gap-2 py-2">
                  <dt className="text-[#6E5C4E]">Mật độ ước lượng</dt>
                  <dd className="text-right font-medium text-[#30251F]">{densityEstimate}</dd>
                </div>
                <div className="flex items-start justify-between gap-2 py-2">
                  <dt className="text-[#6E5C4E]">Hướng dòng chủ đạo</dt>
                  <dd className="text-right font-medium text-[#30251F]">{dominantDirection}</dd>
                </div>
                <div className="flex items-start justify-between gap-2 py-2">
                  <dt className="text-[#6E5C4E]">Điểm đặc trưng</dt>
                  <dd className="text-right font-medium text-[#30251F] tabular-nums">
                    {coreCount} Tâm vân · {deltaCount} Delta
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-2 py-2">
                  <dt className="text-[#6E5C4E]">Độ rõ nét đường vân</dt>
                  <dd className="text-right font-semibold text-[#155B52] tabular-nums">
                    {clarityScore}/100
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-2 py-2">
                  <dt className="text-[#6E5C4E]">Độ đồng hướng vùng vân</dt>
                  <dd className="text-right font-semibold text-[#155B52] tabular-nums">
                    {coherenceScore}/100
                  </dd>
                </div>
              </dl>
            </article>

            {/* Thẻ 04 – Hình ảnh minh họa loại vân */}
            <article className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-2">
              <div>
                <p className="text-xs font-semibold tabular-nums text-[#B58A4B]">
                  Thẻ 04 · Hình ảnh minh họa loại vân
                </p>
                <h3 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1">
                  Đối chiếu mẫu cấu trúc
                </h3>
              </div>
              <HoaAnIllustration classificationGroup={result.classificationGroup} />
            </article>

            {/* Thẻ 05 – Bản đồ hướng vân & mật độ */}
            <article className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-3">
              <div>
                <p className="text-xs font-semibold tabular-nums text-[#B58A4B]">
                  Thẻ 05 · Bản đồ hướng vân & mật độ
                </p>
                <h3 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1">
                  Phủ hướng dòng vân thực tế
                </h3>
              </div>
              <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-[#E8DFD2] bg-[#30251F] min-h-[175px]">
                {ridgeMap?.mapDataUrl ? (
                  <img
                    src={ridgeMap.mapDataUrl}
                    alt="Bản đồ hướng vân và mật độ đường vân xử lý trên Canvas"
                    className="h-full w-full object-contain max-h-[220px]"
                  />
                ) : (
                  <p className="p-4 text-xs text-[#D9CBB8]">Chưa có dữ liệu bản đồ hướng vân.</p>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[#6E5C4E]">
                Vùng phủ màu <span className="font-semibold text-[#946E36]">vàng đồng</span> thể hiện khu vực đường vân rõ nét; các gạch sáng biểu thị hướng dòng vân tại từng ô lưới.
              </p>
            </article>

            {/* Thẻ 06 – Cơ sở phân loại cấu trúc */}
            <article className="flex flex-col rounded-xl border border-[#D9CBB8] bg-white p-5">
              <p className="text-xs font-semibold tabular-nums text-[#B58A4B]">
                Thẻ 06 · Cơ sở phân loại cấu trúc
              </p>
              <h3 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-1.5">
                Bản chất sinh trắc bề mặt da
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#49372C]">
                {result.classificationBasis || result.morphologicalExplanation}
              </p>
              <div className="mt-4 border-t border-[#E8DFD2] pt-3 text-xs text-[#6E5C4E] tabular-nums">
                Độ sắc nét ảnh đo được:{" "}
                <span className="font-semibold text-[#155B52]">{clarityScore}/100</span>
              </div>
            </article>
          </section>

          {/* Cultural Interpretation Panel (Revealed after clicking "Giải mã tham khảo →") */}
          {cultural && (
            <section className="rounded-xl border border-[#B58A4B]/70 bg-[#FAF7F2] p-6 space-y-4">
              <div className="border-b border-[#E8DFD2] pb-3">
                <p className="text-xs font-medium text-[#B58A4B]">
                  Luận giải tham khảo – mang tính giáo dục và giải trí (tách biệt với đo đạc khoa học)
                </p>
                <h3 className="font-serif-display text-2xl font-semibold text-[#30251F] mt-0.5">
                  Giải mã tham khảo theo văn hóa dân gian
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm text-[#49372C]">
                <div className="rounded-lg bg-white border border-[#E8DFD2] p-4">
                  <p className="text-xs font-semibold text-[#30251F] mb-1">Tổng quan</p>
                  <p className="leading-relaxed">{cultural.overview}</p>
                </div>
                <div className="rounded-lg bg-white border border-[#E8DFD2] p-4">
                  <p className="text-xs font-semibold text-[#30251F] mb-1">Sự nghiệp</p>
                  <p className="leading-relaxed">{cultural.career}</p>
                </div>
                <div className="rounded-lg bg-white border border-[#E8DFD2] p-4">
                  <p className="text-xs font-semibold text-[#30251F] mb-1">Tình duyên</p>
                  <p className="leading-relaxed">{cultural.relationships}</p>
                </div>
                <div className="rounded-lg bg-white border border-[#E8DFD2] p-4">
                  <p className="text-xs font-semibold text-[#30251F] mb-1">Tài lộc</p>
                  <p className="leading-relaxed">{cultural.finance}</p>
                </div>
                <div className="rounded-lg bg-white border border-[#E8DFD2] p-4">
                  <p className="text-xs font-semibold text-[#30251F] mb-1">Học tập</p>
                  <p className="leading-relaxed">{cultural.learning}</p>
                </div>
                <div className="rounded-lg bg-white border border-[#E8DFD2] p-4">
                  <p className="text-xs font-semibold text-[#30251F] mb-1">Thông điệp</p>
                  <p className="leading-relaxed">{cultural.message}</p>
                </div>
              </div>
              <p className="text-xs italic text-[#6E5C4E]">{cultural.folkNote}</p>
            </section>
          )}

          {/* Action Bar below the 6 cards */}
          <section className="no-print flex flex-col gap-4 rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCulturalDecode}
                disabled={loadingCultural}
                className="inline-flex items-center gap-2 rounded-lg bg-[#B58A4B] px-5 py-2.5 text-sm font-semibold text-[#30251F] transition-colors hover:bg-[#C69B5C] disabled:opacity-55 cursor-pointer whitespace-nowrap"
              >
                {loadingCultural ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Giải mã tham khảo</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskMinhLuan(
                    {
                      title: `Hoa Ấn · ${result.classificationGroup} (${recordCode || fingerName})`,
                      discipline: "hoa-an",
                      summary: `Mã hồ sơ: ${recordCode}. Ngón: ${fingerName}. Nhóm vân: ${result.classificationGroup} (${result.classificationSubType}). Tên thường gọi: ${commonName}. Hướng chủ đạo: ${dominantDirection}. Mật độ: ${densityEstimate}. Điểm đặc trưng: ${coreCount} Tâm vân, ${deltaCount} Giao điểm tam giác. Độ rõ nét: ${clarityScore}/100. Độ đồng hướng: ${coherenceScore}/100.`,
                    },
                    `Hãy giải thích rõ hơn về kết quả phân tích vân tay mã ${recordCode} (${result.classificationGroup} – ${result.classificationSubType}) trên ${fingerName}, tách biệt rạch ròi giữa góc nhìn hình thái học và văn hóa dân gian.`
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#155B52] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0F443D] cursor-pointer whitespace-nowrap"
              >
                <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                Hỏi Minh Luận về kết quả này
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveToArchive}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer whitespace-nowrap"
              >
                <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                Lưu Thư tịch
              </button>
              <button
                type="button"
                onClick={() => triggerPdfPrint()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Xuất PDF
              </button>
              <button
                type="button"
                onClick={() => exportElementAsPng(reportRef.current, `MinhTuongQuan-HoaAn-${recordCode || Date.now()}.png`)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer whitespace-nowrap"
              >
                <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                Tải ảnh
              </button>
            </div>
          </section>

          {savedNotice && <p className="text-xs font-medium text-[#155B52]">{savedNotice}</p>}

          {/* Scientific Limitation Box */}
          <section className="rounded-xl border border-[#D9CBB8] bg-[#F3EEE5] p-5">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#30251F]" aria-hidden="true" />
              <div className="space-y-1">
                <h3 className="font-serif-display text-xl font-semibold text-[#30251F]">
                  Lưu ý giới hạn khoa học
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#49372C]">
                  Kết quả trên chỉ mô tả hình thái bề mặt da (hình dạng đường vân, mật độ, tâm vân và giao điểm tam giác), hoàn toàn không dùng để suy đoán tính cách, trí thông minh, sức khỏe hay tương lai.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
