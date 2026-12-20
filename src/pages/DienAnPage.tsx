import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Archive,
  Camera,
  Download,
  ImageDown,
  Loader2,
  MessageSquareText,
  ScanFace,
  Trash2,
  Upload,
} from "lucide-react";
import { compressImageToCanvas, validateImageFile, type CompressedImage } from "../lib/imageUtils";
import { exportElementAsPng, triggerPdfPrint } from "../lib/exportUtils";
import type { ActiveChatContext, ArchiveRecord, DienAnResult } from "../types";
import { DisclaimerBanner } from "../components/DisclaimerBanner";

interface DienAnPageProps {
  onSaveArchive: (record: ArchiveRecord) => void;
  onAskMinhLuan: (context: ActiveChatContext, starterPrompt: string) => void;
}

export function DienAnPage({ onSaveArchive, onAskMinhLuan }: DienAnPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  const [image, setImage] = useState<CompressedImage | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DienAnResult | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [stream]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
    setCameraOpen(false);
  };

  const startCamera = async () => {
    setError(null);
    stopCamera();
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      setStream(mediaStream);
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setError("Không thể truy cập camera. Vui lòng tải ảnh chân dung trực tiếp từ thiết bị.");
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 640;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    const compressed = await compressImageToCanvas(dataUrl, 1024, 0.84);
    setImage(compressed);
    setResult(null);
    stopCamera();
  };

  const handleFile = async (file: File | undefined) => {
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
      setImage(compressed);
    } catch {
      setError("Không thể đọc tệp ảnh chân dung.");
    }
  };

  const handleClear = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setSavedNotice(null);
    stopCamera();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setScanning(true);
    setError(null);
    setResult(null);
    setSavedNotice(null);

    try {
      const res = await fetch("/api/analyze/dien-an", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: { base64: image.base64, mimeType: image.mimeType },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Không thể hoàn tất phân tích khuôn mặt.");
        return;
      }
      setResult(data as DienAnResult);
    } catch {
      setError("Mất kết nối tới máy chủ phân tích. Vui lòng thử lại.");
    } finally {
      setScanning(false);
    }
  };

  const handleSave = () => {
    if (!result || !result.qualityOk) return;
    onSaveArchive({
      id: `dien-${Date.now()}`,
      discipline: "dien-an",
      title: "Diện Ấn · Tam Đình & Ngũ Quan",
      summary: result.section1Proportions.observed.slice(0, 120),
      createdAt: new Date().toISOString(),
      sourceLabel: "Ảnh chân dung chính diện",
      dienAnData: { result },
    });
    setSavedNotice("Đã lưu báo cáo vào Thư tịch (không lưu trữ ảnh khuôn mặt).");
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-[#D9CBB8] pb-5">
        <p className="text-xs text-[#6E5C4E]">Module 3 · Phân tích tỷ lệ khuôn mặt</p>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#30251F]">
          Diện Ấn — Quan sát Tam Đình & Ngũ Quan
        </h1>
        <p className="text-sm sm:text-base text-[#49372C] max-w-3xl leading-relaxed">
          Chụp hoặc tải ảnh chân dung chính diện, ánh sáng đều, không che khuất. Hệ thống tách biệt rõ ràng giữa mô tả hình ảnh thực tế và diễn giải nhân tướng học cổ điển.
        </p>
      </div>

      <DisclaimerBanner />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />

          {cameraOpen ? (
            <div className="space-y-3 rounded-xl bg-[#30251F] p-3">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full aspect-square rounded-lg object-cover bg-black"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={capturePhoto}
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
          ) : image ? (
            <div className="relative aspect-[3/4] max-h-[380px] w-full overflow-hidden rounded-xl border border-[#D9CBB8] bg-[#30251F]">
              <img
                src={image.dataUrl}
                alt="Xem trước ảnh khuôn mặt"
                className="h-full w-full object-contain"
              />
              {scanning && (
                <div className="absolute inset-0 bg-[#30251F]/35">
                  {/* Subtle Tam Dinh horizontal guide lines during scanning */}
                  <div className="absolute inset-x-8 top-[33%] border-t border-dashed border-[#B58A4B]/90" />
                  <div className="absolute inset-x-8 top-[66%] border-t border-dashed border-[#B58A4B]/90" />
                  <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-[#155B52] to-transparent shadow-[0_0_20px_#155B52] animate-scan-sweep" />
                  <div className="absolute inset-x-0 bottom-3 flex justify-center">
                    <span className="inline-flex items-center gap-2 rounded-lg bg-[#30251F]/90 px-3 py-1.5 text-xs text-[#F3EEE5]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B58A4B]" />
                      Đang quét Tam Đình & Ngũ Quan...
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#C9B9A2] bg-[#FAF7F2] px-6 py-12 text-center hover:border-[#155B52] cursor-pointer"
            >
              <ScanFace className="h-9 w-9 text-[#155B52]" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#30251F]">Tải ảnh chân dung chính diện</p>
                <p className="text-xs text-[#6E5C4E]">
                  Không đeo kính râm, khẩu trang · Ánh sáng đều · PNG/JPG tối đa 10 MB
                </p>
              </div>
            </button>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Chọn ảnh
            </button>
            <button
              type="button"
              onClick={startCamera}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              Chụp trực tiếp
            </button>
            {(image || result) && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] px-3 py-2 text-xs font-medium text-[#7A3528] hover:bg-[#FDF3F0] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Xóa ảnh phiên
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!image || scanning}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#30251F] px-5 py-3 text-sm font-semibold text-[#F3EEE5] hover:bg-[#155B52] disabled:opacity-45 cursor-pointer"
          >
            {scanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang phân tích...
              </>
            ) : (
              <>
                <ScanFace className="h-4 w-4 text-[#B58A4B]" aria-hidden="true" />
                BẮT ĐẦU PHÂN TÍCH
              </>
            )}
          </button>

          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#C98D7E] bg-[#FDF3F0] p-3 text-xs text-[#7A3528]">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Report Column */}
        <div className="lg:col-span-7 space-y-5">
          {!result && !scanning && (
            <div className="rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-8 text-center space-y-2.5">
              <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                Báo cáo 4 mục tách biệt
              </h2>
              <p className="text-sm text-[#6E5C4E] max-w-md mx-auto leading-relaxed">
                Gồm: (1) Tổng quan tỷ lệ Tam Đình & Ngũ Quan; (2) Tính cách hai chiều; (3) Hướng phát triển & nghề nghiệp gợi ý; (4) Vận hạn & lời khuyên cải thiện bản thân.
              </p>
            </div>
          )}

          {result && !result.qualityOk && (
            <div className="rounded-xl border border-[#C98D7E] bg-[#FDF3F0] p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 text-[#8C3B2B]" aria-hidden="true" />
                <h2 className="font-serif-display text-2xl font-semibold text-[#7A3528]">
                  Góc chụp hoặc ánh sáng chưa đạt chuẩn
                </h2>
              </div>
              <p className="text-sm text-[#5C291E]">{result.qualityNote}</p>
              <p className="text-xs text-[#8C3B2B]">{result.poseAssessment}</p>
              {result.retakeTips?.length > 0 && (
                <ul className="space-y-1 text-sm text-[#5C291E] pt-2 border-t border-[#E6C5BC]">
                  {result.retakeTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1 w-1 rounded-full bg-[#8C3B2B] shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {result && result.qualityOk && (
            <div ref={reportRef} className="print-area space-y-5">
              {/* Section 1 */}
              <section className="rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-4">
                <div className="border-b border-[#E8DFD2] pb-3">
                  <p className="text-xs text-[#B58A4B] font-semibold">Mục 01</p>
                  <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                    Tổng quan tỷ lệ Tam Đình & Ngũ Quan
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-sm leading-relaxed">
                  <div className="rounded-lg bg-[#FAF7F2] border border-[#E8DFD2] p-3.5">
                    <p className="text-xs font-semibold text-[#155B52] mb-1">
                      Mô tả hình ảnh thực tế
                    </p>
                    <p className="text-[#49372C]">{result.section1Proportions.observed}</p>
                  </div>
                  <div className="rounded-lg bg-[#F3EEE5] border border-[#E8DFD2] p-3.5">
                    <p className="text-xs font-semibold text-[#B58A4B] mb-1">
                      Diễn giải truyền thống (tham khảo)
                    </p>
                    <p className="text-[#49372C]">{result.section1Proportions.traditional}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs leading-relaxed text-[#49372C]">
                  <div className="rounded-lg border border-[#E8DFD2] p-3">
                    <p className="font-semibold text-[#30251F] mb-1">Thượng đình</p>
                    <p>{result.section1Proportions.upperMiddleLower.thuongDinh}</p>
                  </div>
                  <div className="rounded-lg border border-[#E8DFD2] p-3">
                    <p className="font-semibold text-[#30251F] mb-1">Trung đình</p>
                    <p>{result.section1Proportions.upperMiddleLower.trungDinh}</p>
                  </div>
                  <div className="rounded-lg border border-[#E8DFD2] p-3">
                    <p className="font-semibold text-[#30251F] mb-1">Hạ đình</p>
                    <p>{result.section1Proportions.upperMiddleLower.haDinh}</p>
                  </div>
                </div>

                {result.section1Proportions.fiveFeatures?.length > 0 && (
                  <div className="divide-y divide-[#E8DFD2] border-t border-[#E8DFD2]">
                    {result.section1Proportions.fiveFeatures.map((feat) => (
                      <div key={feat.name} className="grid grid-cols-1 sm:grid-cols-12 gap-2 py-2.5 text-xs">
                        <span className="sm:col-span-2 font-semibold text-[#30251F]">{feat.name}</span>
                        <span className="sm:col-span-5 text-[#155B52]">{feat.observed}</span>
                        <span className="sm:col-span-5 text-[#49372C]">{feat.traditional}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Section 2 */}
              <section className="rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-3">
                <p className="text-xs text-[#B58A4B] font-semibold">Mục 02 · Tham khảo văn hóa</p>
                <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                  Tính cách hai chiều
                </h2>
                <p className="text-xs text-[#6E5C4E]">{result.section2Personality.observedBasis}</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm leading-relaxed">
                  <div className="rounded-lg bg-[#FAF7F2] border border-[#E8DFD2] p-3.5">
                    <p className="text-xs font-semibold text-[#155B52] mb-1">Mặt tích cực</p>
                    <p className="text-[#49372C]">{result.section2Personality.positive}</p>
                  </div>
                  <div className="rounded-lg bg-[#FDF3F0] border border-[#E6C5BC] p-3.5">
                    <p className="text-xs font-semibold text-[#8C3B2B] mb-1">Nhược điểm cần lưu ý</p>
                    <p className="text-[#5C291E]">{result.section2Personality.caution}</p>
                  </div>
                </div>
              </section>

              {/* Section 3 */}
              <section className="rounded-xl border border-[#D9CBB8] bg-white p-5 space-y-3">
                <p className="text-xs text-[#B58A4B] font-semibold">Mục 03 · Định hướng tham khảo</p>
                <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                  Hướng phát triển & nghề nghiệp gợi ý
                </h2>
                <p className="text-sm text-[#49372C] leading-relaxed">
                  {result.section3Career.traditionalNote}
                </p>
                <ul className="space-y-1.5 text-sm text-[#30251F]">
                  {result.section3Career.suggestedDirections.map((dir, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#155B52] shrink-0" />
                      <span>{dir}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[#6E5C4E] pt-2 border-t border-[#E8DFD2]">
                  {result.section3Career.developmentAdvice}
                </p>
              </section>

              {/* Section 4 */}
              <section className="rounded-xl border border-[#D9CBB8] bg-[#FAF7F2] p-5 space-y-3">
                <p className="text-xs text-[#B58A4B] font-semibold">Mục 04 · Chiêm nghiệm & rèn luyện</p>
                <h2 className="font-serif-display text-2xl font-semibold text-[#30251F]">
                  Vận hạn & lời khuyên cải thiện bản thân
                </h2>
                <p className="text-sm text-[#49372C] leading-relaxed">
                  {result.section4Guidance.cycleOutlook}
                </p>
                <ul className="space-y-1.5 text-sm text-[#49372C]">
                  {result.section4Guidance.positiveHabits.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#B58A4B] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-[#30251F] pt-2 border-t border-[#E8DFD2]">
                  {result.section4Guidance.selfImprovement}
                </p>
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
                  Xuất PDF
                </button>
                <button
                  type="button"
                  onClick={() => exportElementAsPng(reportRef.current, `MinhTuongQuan-DienAn-${Date.now()}.png`)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D9CBB8] bg-white px-4 py-2 text-xs font-medium text-[#30251F] hover:bg-[#E8DFD2] cursor-pointer"
                >
                  <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Tải báo cáo ảnh
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskMinhLuan(
                      {
                        title: "Diện Ấn · Tam Đình & Ngũ Quan",
                        discipline: "dien-an",
                        summary: `Quan sát: ${result.section1Proportions.observed}. Điểm mạnh: ${result.section2Personality.positive}. Lưu ý: ${result.section2Personality.caution}.`,
                      },
                      "Hãy giải thích sâu hơn về sự cân đối Tam Đình và thói quen tích cực nên rèn luyện theo kết quả Diện Ấn này."
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#155B52] px-4 py-2 text-xs font-medium text-white hover:bg-[#0F443D] cursor-pointer"
                >
                  <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                  Hỏi Minh Luận về kết quả này
                </button>
              </div>
              {savedNotice && <p className="text-xs font-medium text-[#155B52]">{savedNotice}</p>}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
