import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Camera,
  Download,
  ImageDown,
  Loader2,
  MessageSquareText,
  ScanLine,
  Trash2,
  Upload,
} from "lucide-react";
import { MANUAL_PALM_OPTIONS } from "../data/knowledge";
import {
  compressImageToCanvas,
  urlToCompressedImage,
  validateImageFile,
  type CompressedImage,
} from "../lib/imageUtils";
import { exportElementAsPng, triggerPdfPrint } from "../lib/exportUtils";
import type { ActiveChatContext, ArchiveRecord, ThuAnResult } from "../types";
import { DisclaimerBanner } from "../components/DisclaimerBanner";
import { ThuAnDiagram } from "../components/InteractiveDiagrams";

const SAMPLE_PALM_URL = "/src/assets/images/sample_palm_hand_1797785786769.jpg";

interface ThuAnPageProps {
  onSaveArchive: (record: ArchiveRecord) => void;
  onAskMinhLuan: (context: ActiveChatContext, starterPrompt: string) => void;
}

export function ThuAnPage({ onSaveArchive, onAskMinhLuan }: ThuAnPageProps) {
  const leftInputRef = useRef<HTMLInputElement | null>(null);
  const rightInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<"image" | "manual">("image");
  const [leftImage, setLeftImage] = useState<CompressedImage | null>(null);
  const [rightImage, setRightImage] = useState<CompressedImage | null>(null);

  // Camera state
  const [cameraTarget, setCameraTarget] = useState<"left" | "right" | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Manual selector state
  const [manual, setManual] = useState({
    handElement: MANUAL_PALM_OPTIONS.handElements[0],
    lifeLine: MANUAL_PALM_OPTIONS.lifeLines[0],
    headLine: MANUAL_PALM_OPTIONS.headLines[0],
    heartLine: MANUAL_PALM_OPTIONS.heartLines[0],
    fateLine: MANUAL_PALM_OPTIONS.fateLines[0],
    notableMounts: MANUAL_PALM_OPTIONS.mounts[0],
    notes: "",
  });

  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ThuAnResult | null>(null);
  const [selectedLineId, setSelectedLineId] = useState<string>("sinh-menh");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [stream]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
    setCameraTarget(null);
  };

  const startCamera = async (target: "left" | "right") => {
    setError(null);
    stopCamera();
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setStream(mediaStream);
      setCameraTarget(target);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setError("Không thể mở camera trên thiết bị này. Vui lòng chọn ảnh tải lên hoặc ảnh mẫu.");
    }
  };

  const captureFromCamera = async () => {
    if (!videoRef.current || !cameraTarget) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    const compressed = await compressImageToCanvas(dataUrl, 1024, 0.84);
    if (cameraTarget === "left") setLeftImage(compressed);
    else setRightImage(compressed);
    stopCamera();
  };

  const handleUpload = async (side: "left" | "right", file: File | undefined) => {
    if (!file) return;
    setError(null);
    setResult(null);
    setSavedNotice(null);
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    try {
      const compressed = await compressImageToCanvas(file, 1024, 0.84);
      if (side === "left") setLeftImage(compressed);
      else setRightImage(compressed);
    } catch {
      setError("Không thể xử lý ảnh bàn tay vừa chọn.");
    }
  };

  const handleUseSample = async () => {
    setError(null);
    setResult(null);
    try {
      const sample = await urlToCompressedImage(SAMPLE_PALM_URL);
      setRightImage(sample);
      setMode("image");
    } catch {
      setError("Không thể nạp ảnh bàn tay mẫu.");
    }
  };

  const handleClear = () => {
    setLeftImage(null);
    setRightImage(null);
    setResult(null);
    setError(null);
    setSavedNotice(null);
    stopCamera();
    if (leftInputRef.current) leftInputRef.current.value = "";
    if (rightInputRef.current) rightInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    setError(null);
    setResult(null);
    setSavedNotice(null);

    if (mode === "image" && !leftImage && !rightImage) {
      setError("Vui lòng tải ít nhất một ảnh lòng bàn tay (hoặc dùng ảnh mẫu / chọn thủ công).");
      return;
    }

    setScanning(true);
    try {
      const payload =
        mode === "image"
          ? {
              mode: "image",
              leftImage: leftImage ? { base64: leftImage.base64, mimeType: leftImage.mimeType } : undefined,
              rightImage: rightImage ? { base64: rightImage.base64, mimeType: rightImage.mimeType } : undefined,
            }
          : {
              mode: "manual",
              manualFeatures: manual,
            };

      const res = await fetch("/api/analyze/thu-an", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Không thể hoàn tất phân tích chỉ tay.");
        return;
      }
      setResult(data as ThuAnResult);
    } catch {
      setError("Mất kết nối tới máy chủ phân tích. Vui lòng thử lại.");
    } finally {
      setScanning(false);
    }
  };

  const handleSave = () => {
    if (!result || !result.qualityOk) return;
    onSaveArchive({
      id: `thu-${Date.now()}`,
      discipline: "thu-an",
      title: `Thủ Ấn · ${result.handShapeElement}`,
      summary: result.handShapeDescription.slice(0, 110),
      createdAt: new Date().toISOString(),
      sourceLabel: mode === "manual" ? "Chọn đặc điểm thủ công" : "Phân tích ảnh bàn tay",
      thuAnData: { result, mode },
    });
    setSavedNotice("Đã lưu báo cáo vào Thư tịch (không lưu trữ ảnh bàn tay).");
  };

  const aspectCards = result
    ? [
        { label: "Tính cách", data: result.aspects.personality },
        { label: "Tình duyên", data: result.aspects.love },
        { label: "Sự nghiệp", data: result.aspects.career },
        { label: "Tài chính", data: result.aspects.finance },
      ]
    : [];

  const stageCards = result
    ? [result.stages.earlyLife, result.stages.midLife, result.stages.laterLife]
    : [];

  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-[#D9CBB8] pb-5">
        <p className="text-xs text-[#6E5C4E]">Module 2 · Phân tích chỉ tay & gò bàn tay</p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#30251F]">
          Thủ Ấn — Bản đồ chỉ tay & luận giải hai chiều
        </h1>
        <p className="text-sm sm:text-base text-[#49372C] max-w-3xl leading-relaxed">
          Hỗ trợ tải ảnh cả tay trái lẫn tay phải, chụp bằng camera, thử với ảnh mẫu hoặc tự chọn đặc điểm thủ công. Mọi luận giải đều trình bày đủ mặt tích cực lẫn điểm cần lưu ý.
        </p>
      </div>

      <DisclaimerBanner />

      {/* Input mode switch */}
      <section className="rounded-xl border border-[#D9CBB8] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DFD2] pb-4">
          <div className="flex items-center gap-1 rounded-lg bg-[#E8DFD2] p-1">
            <button
              type="button"
              onClick={() => setMode("image")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === "image" ? "bg-white text-[#30251F] shadow-sm" : "text-[#49372C]"
              }`}
            >
              Tải ảnh / Camera
            </button>
            <button
              type="button"
              onClick={() => setMode("manual")}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                mode === "manual" ? "bg-white text-[#30251F] shadow-sm" : "text-[#49372C]"
              }`}
            >
              Chọn đặc điểm thủ công
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleUseSample}
              className="rounded-lg border border-[#B58A4B] px-3 py-1.5 text-xs font-medium text-[#30251F] hover:bg-[#FAF7F2] cursor-pointer whitespace-nowrap"
            >
              Dùng ảnh mẫu bàn tay
            </button>
            {(leftImage || rightImage || result) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D9CBB8] px-3 py-1.5 text-xs font-medium text-[#7A3528] hover:bg-[#FDF3F0] cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa dữ liệu phiên
              </button>
            )}
          </div>
        </div>

        {/* Camera Modal / Box */}
        {cameraTarget && (
          <div className="rounded-xl border border-[#155B52] bg-[#30251F] p-4 space-y-3">
            <p className="text-xs text-[#F3EEE5]">
              Đang chụp ảnh <strong>{cameraTarget === "left" ? "bàn tay TRÁI" : "bàn tay PHẢI"}</strong> — Mở phẳng lòng bàn tay dưới ánh sáng đều.
            </p>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full max-h-[340px] rounded-lg object-cover bg-black"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={captureFromCamera}
                className="rounded-lg bg-[#B58A4B] px-4 py-2 text-xs font-semibold text-[#30251F] cursor-pointer"
              >
                Chụp ảnh
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="rounded-lg border border-[#D9CBB8]/40 px-4 py-2 text-xs text-[#F3EEE5] cursor-pointer"
              >
                Hủy
              </button>
            </div>
          </div>
        )}

        {mode === "image" ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {(["left", "right"] as const).map((side) => {
              const img = side === "left" ? leftImage : rightImage;
              const ref = side === "left" ? leftInputRef : rightInputRef;
              return (
                <div key={side} className="space-y-3 rounded-xl border border-[#E8DFD2] bg-[#FAF7F2] p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-display text-xl font-semibold text-[#30251F]">
                      {side === "left" ? "Bàn tay trái" : "Bàn tay phải"}
                    </h2>
                    <span className="text-xs text-[#6E5C4E]">
                      {side === "left" ? "Tùy chọn" : "Khuyên dùng"}
                    </span>
                  </div>

                  <input
                    ref={ref}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={(e) => handleUpload(side, e.target.files?.[0])}
                    className="hidden"
                  />

                  {img ? (
                    <div className="relative aspect-[3/4] max-h-[300px] w-full overflow-hidden rounded-lg border border-[#D9CBB8] bg-[#30251F]">
                      <img
                        src={img.dataUrl}
                        alt={side === "left" ? "Ảnh lòng bàn tay trái" : "Ảnh lòng bàn tay phải"}
                        className="h-full w-full object-contain"
                      />
                      {scanning && (
                        <div className="absolute inset-0 bg-[#30251F]/35">
                          <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-[#B58A4B] to-transparent animate-scan-sweep" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed border-[#C9B9A2] bg-white px-4 text-center">
                      <p className="text-xs text-[#6E5C4E]">Chưa có ảnh {side === "left" ? "tay trái" : "tay phải"}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => ref.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3 py-1.5 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Tải ảnh
                    </button>
                    <button
                      type="button"
                      onClick={() => startCamera(side)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-3 py-1.5 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      Chụp camera
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { key: "handElement", label: "Dáng tay Ngũ Hành", options: MANUAL_PALM_OPTIONS.handElements },
              { key: "lifeLine", label: "Đường Sinh đạo", options: MANUAL_PALM_OPTIONS.lifeLines },
              { key: "headLine", label: "Đường Trí đạo", options: MANUAL_PALM_OPTIONS.headLines },
              { key: "heartLine", label: "Đường Tâm đạo", options: MANUAL_PALM_OPTIONS.heartLines },
              { key: "fateLine", label: "Đường Định mệnh", options: MANUAL_PALM_OPTIONS.fateLines },
              { key: "notableMounts", label: "Thất Gò & Minh Đường", options: MANUAL_PALM_OPTIONS.mounts },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-medium text-[#49372C] mb-1">
                  {field.label}
                </label>
                <select
                  value={manual[field.key as keyof typeof manual]}
                  onChange={(e) => setManual((prev) => ({ ...prev, [field.key]: e.target.value }))}
                  className="w-full rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
                >
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#49372C] mb-1">
                Ghi chú thêm (tùy chọn)
              </label>
              <input
                type="text"
                value={manual.notes}
                onChange={(e) => setManual((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Ví dụ: Có đường Thái dương rõ, bàn tay mềm..."
                className="w-full rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3 py-2 text-sm text-[#30251F] focus:border-[#155B52] focus:outline-none"
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={scanning}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#30251F] px-6 py-3 text-sm font-semibold text-[#F3EEE5] transition-colors hover:bg-[#155B52] disabled:opacity-50 cursor-pointer"
        >
          {scanning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang phân tích bàn tay...
            </>
          ) : (
            <>
              <ScanLine className="h-4 w-4 text-[#B58A4B]" aria-hidden="true" />
              BẮT ĐẦU PHÂN TÍCH
            </>
          )}
        </button>

        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#C98D7E] bg-[#FDF3F0] p-3 text-xs leading-relaxed text-[#7A3528]">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {/* Quality Rejection */}
      {result && !result.qualityOk && (
        <section className="rounded-xl border border-[#C98D7E] bg-[#FDF3F0] p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#8C3B2B]" aria-hidden="true" />
            <h2 className="font-serif-display text-2xl font-semibold text-[#7A3528]">
              Ảnh bàn tay chưa đủ rõ để nhận diện đường nét
            </h2>
          </div>
          <p className="text-sm text-[#5C291E] leading-relaxed">{result.qualityNote}</p>
          {result.retakeTips?.length > 0 && (
            <ul className="space-y-1 text-sm text-[#5C291E]">
              {result.retakeTips.map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 h-1 w-1 rounded-full bg-[#8C3B2B] shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Results */}
      {result && result.qualityOk && (
        <div ref={reportRef} className="print-area space-y-8">
          <section className="rounded-xl border border-[#D9CBB8] bg-white p-6 space-y-3">
            <p className="text-xs text-[#155B52] font-medium">
              Quan sát tổng quan · {result.qualityNote}
            </p>
            <h2 className="font-serif-display text-3xl font-semibold text-[#30251F]">
              {result.handShapeElement}
            </h2>
            <p className="text-sm leading-relaxed text-[#49372C]">{result.handShapeDescription}</p>
            <div className="grid grid-cols-1 gap-4 pt-3 border-t border-[#E8DFD2] md:grid-cols-3 text-sm text-[#49372C]">
              <div>
                <p className="text-xs font-semibold text-[#30251F] mb-1">Đối chiếu hai tay</p>
                <p className="leading-relaxed">{result.leftRightComparison}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#30251F] mb-1">Thất Gò & Minh Đường</p>
                <p className="leading-relaxed">{result.mountsSummary}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#30251F] mb-1">Đường phụ & dấu hiệu</p>
                <p className="leading-relaxed">{result.secondaryFeatures}</p>
              </div>
            </div>
          </section>

          {/* Interactive Map + Line observations */}
          <section className="space-y-4">
            <h3 className="font-serif-display text-2xl font-semibold text-[#30251F]">
              Bản đồ chỉ tay tương tác
            </h3>
            <ThuAnDiagram highlightId={selectedLineId} onSelect={setSelectedLineId} />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {result.lines.map((line) => (
                <div
                  key={line.id}
                  onClick={() => setSelectedLineId(line.id)}
                  className="rounded-xl border border-[#D9CBB8] bg-white p-4 space-y-2 cursor-pointer transition-colors hover:border-[#155B52]"
                >
                  <h4 className="font-serif-display text-xl font-semibold text-[#30251F]">
                    {line.name}
                  </h4>
                  <p className="text-xs leading-relaxed text-[#155B52]">
                    <span className="font-semibold">Quan sát thực tế:</span> {line.observed}
                  </p>
                  <p className="text-xs leading-relaxed text-[#49372C]">
                    <span className="font-semibold text-[#B58A4B]">Ý nghĩa tham khảo:</span> {line.meaning}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 2-sided Interpretation across 4 aspects */}
          <section className="space-y-4">
            <div className="border-b border-[#D9CBB8] pb-3">
              <p className="text-xs text-[#B58A4B] font-medium">
                Luận giải tham khảo – mang tính giáo dục và giải trí
              </p>
              <h3 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                Phân tích hai chiều: Tích cực & Cần lưu ý
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {aspectCards.map((item) => (
                <div key={item.label} className="rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-3">
                  <h4 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                    {item.label}
                  </h4>
                  <div className="space-y-2.5 text-sm leading-relaxed text-[#49372C]">
                    <div>
                      <p className="text-xs font-semibold text-[#155B52]">Mặt tích cực</p>
                      <p>{item.data.positive}</p>
                    </div>
                    <div className="pt-2 border-t border-[#E8DFD2]">
                      <p className="text-xs font-semibold text-[#8C3B2B]">Tiêu cực cần lưu ý</p>
                      <p>{item.data.caution}</p>
                    </div>
                    <div className="pt-2 border-t border-[#E8DFD2]">
                      <p className="text-xs font-semibold text-[#B58A4B]">Lời khuyên cải thiện</p>
                      <p>{item.data.advice}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3 Life Stages */}
          <section className="space-y-4">
            <h3 className="font-serif-display text-2xl font-semibold text-[#30251F]">
              Chiêm nghiệm theo ba giai đoạn
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {stageCards.map((stage) => (
                <div key={stage.title} className="rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-5 space-y-3">
                  <h4 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                    {stage.title}
                  </h4>
                  <div className="space-y-2.5 text-sm leading-relaxed text-[#49372C]">
                    <p><strong className="text-[#155B52]">Thuận lợi:</strong> {stage.positive}</p>
                    <p><strong className="text-[#8C3B2B]">Cần lưu ý:</strong> {stage.caution}</p>
                    <p><strong className="text-[#B58A4B]">Hướng rèn luyện:</strong> {stage.advice}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Actions */}
          <div className="no-print flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
            >
              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
              Lưu vào Thư tịch
            </button>
            <button
              type="button"
              onClick={() => triggerPdfPrint()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Tải báo cáo PDF
            </button>
            <button
              type="button"
              onClick={() => exportElementAsPng(reportRef.current, `MinhTuongQuan-ThuAn-${Date.now()}.png`)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
            >
              <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
              Tải ảnh
            </button>
            <button
              type="button"
              onClick={() =>
                onAskMinhLuan(
                  {
                    title: `Thủ Ấn · ${result.handShapeElement}`,
                    discipline: "thu-an",
                    summary: `Dáng tay: ${result.handShapeElement}. ${result.handShapeDescription}. Các đường: ${result.lines.map((l) => `${l.name}: ${l.observed}`).join("; ")}`,
                  },
                  "Hãy phân tích thêm điểm cân bằng giữa các đường chỉ chính và lời khuyên thực tế cho bàn tay của tôi."
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#155B52] px-4 py-2 text-xs font-medium text-white hover:bg-[#0F443D] cursor-pointer"
            >
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
              Hỏi Minh Luận về bàn tay của bạn
            </button>
          </div>
          {savedNotice && <p className="text-xs font-medium text-[#155B52]">{savedNotice}</p>}
        </div>
      )}
    </div>
  );
}
