"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

type ErrorLevel = "L" | "M" | "Q" | "H";

interface QROptions {
  text: string;
  size: number;
  fgColor: string;
  bgColor: string;
  errorLevel: ErrorLevel;
  logo: string | null;
  logoSize: number;
}

const DEFAULT_OPTS: QROptions = {
  text: "https://example.com",
  size: 400,
  fgColor: "#6c63ff",
  bgColor: "#ffffff",
  errorLevel: "M",
  logo: null,
  logoSize: 22,
};

const ERROR_LABELS: Record<ErrorLevel, string> = {
  L: "Low (7%)",
  M: "Medium (15%)",
  Q: "Quartile (25%)",
  H: "High (30%)",
};

export default function QRGenerator({ embed = false }: { embed?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [opts, setOpts] = useState<QROptions>(DEFAULT_OPTS);
  const [inputText, setInputText] = useState(DEFAULT_OPTS.text);
  const [copied, setCopied] = useState(false);

  const update = (partial: Partial<QROptions>) =>
    setOpts((prev) => ({ ...prev, ...partial }));

  // ── Draw QR to canvas ──────────────────────────────────────────────────────
  const draw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    await QRCode.toCanvas(canvas, opts.text || " ", {
      width: opts.size,
      margin: 2,
      color: { dark: opts.fgColor, light: opts.bgColor },
      errorCorrectionLevel: opts.errorLevel,
    });

    // Overlay logo if present
    if (opts.logo) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = new Image();
      img.onload = () => {
        const logoW = (opts.size * opts.logoSize) / 100;
        const logoH = logoW;
        const x = (opts.size - logoW) / 2;
        const y = (opts.size - logoH) / 2;
        // White padding behind logo
        ctx.fillStyle = opts.bgColor;
        const pad = logoW * 0.12;
        ctx.fillRect(x - pad, y - pad, logoW + pad * 2, logoH + pad * 2);
        ctx.drawImage(img, x, y, logoW, logoH);
      };
      img.src = opts.logo;
    }
  }, [opts]);

  useEffect(() => {
    draw();
  }, [draw]);

  // ── Commit text on Enter or blur ───────────────────────────────────────────
  const commitText = () => {
    if (inputText.trim()) update({ text: inputText.trim() });
  };

  // ── Downloads ──────────────────────────────────────────────────────────────
  const downloadPNG = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.download = "qrcode.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const downloadSVG = async () => {
    const svgStr = await QRCode.toString(opts.text || " ", {
      type: "svg",
      margin: 2,
      color: { dark: opts.fgColor, light: opts.bgColor },
      errorCorrectionLevel: opts.errorLevel,
    });
    const blob = new Blob([svgStr], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.download = "qrcode.svg";
    a.href = URL.createObjectURL(blob);
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const copyDataURL = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      navigator.clipboard
        .write([new ClipboardItem({ "image/png": blob })])
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
    });
  };

  // ── Logo upload ────────────────────────────────────────────────────────────
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => update({ logo: ev.target?.result as string });
    reader.readAsDataURL(file);
  };

  return (
    <div
      className={
        embed
          ? "w-full bg-[var(--card)] rounded-2xl overflow-hidden"
          : "min-h-screen flex items-center justify-center p-4 md:p-8"
      }
    >
      <div
        className={
          embed
            ? "p-4"
            : "w-full max-w-5xl bg-[var(--card)] border border-[var(--card-border)] rounded-3xl shadow-2xl overflow-hidden"
        }
      >
        {/* ── Header ── */}
        {!embed && (
          <div className="px-8 pt-8 pb-6 border-b border-[var(--card-border)]">
            <h1 className="text-3xl font-bold tracking-tight text-white">
              QR Code Generator
            </h1>
            <p className="mt-1 text-sm text-white/50">
              Custom colors · logo overlay · PNG &amp; SVG export
            </p>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-6 p-6 md:p-8">
          {/* ── Controls ── */}
          <div className="flex-1 flex flex-col gap-5">
            {/* URL / text input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">
                URL or Text
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onBlur={commitText}
                  onKeyDown={(e) => e.key === "Enter" && commitText()}
                  placeholder="https://example.com"
                  className="flex-1 bg-[var(--background)] border border-[var(--card-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[var(--accent)] transition-colors"
                />
                <button
                  onClick={commitText}
                  className="px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Generate
                </button>
              </div>
            </div>

            {/* Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">
                  Foreground
                </label>
                <div className="h-10 rounded-xl overflow-hidden border border-[var(--card-border)] cursor-pointer">
                  <input
                    type="color"
                    value={opts.fgColor}
                    onChange={(e) => update({ fgColor: e.target.value })}
                  />
                </div>
                <span className="text-xs text-white/40 font-mono">{opts.fgColor}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">
                  Background
                </label>
                <div className="h-10 rounded-xl overflow-hidden border border-[var(--card-border)] cursor-pointer">
                  <input
                    type="color"
                    value={opts.bgColor}
                    onChange={(e) => update({ bgColor: e.target.value })}
                  />
                </div>
                <span className="text-xs text-white/40 font-mono">{opts.bgColor}</span>
              </div>
            </div>

            {/* Size */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold uppercase tracking-widest text-white/50">
                  Size
                </label>
                <span className="text-xs text-white/40 font-mono">{opts.size}px</span>
              </div>
              <input
                type="range"
                min={128}
                max={600}
                step={8}
                value={opts.size}
                onChange={(e) => update({ size: Number(e.target.value) })}
                className="w-full accent-[var(--accent)] cursor-pointer"
              />
            </div>

            {/* Error correction */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">
                Error Correction
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(["L", "M", "Q", "H"] as ErrorLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => update({ errorLevel: lvl })}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      opts.errorLevel === lvl
                        ? "bg-[var(--accent)] border-[var(--accent)] text-white"
                        : "bg-transparent border-[var(--card-border)] text-white/50 hover:border-[var(--accent)] hover:text-white"
                    }`}
                    title={ERROR_LABELS[lvl]}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
              <span className="text-xs text-white/30">{ERROR_LABELS[opts.errorLevel]}</span>
            </div>

            {/* Logo upload */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-white/50">
                Logo / Icon
              </label>
              <label className="flex items-center justify-center gap-2 h-10 rounded-xl border border-dashed border-[var(--card-border)] hover:border-[var(--accent)] text-white/40 hover:text-white text-sm transition-colors cursor-pointer px-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                {opts.logo ? "Change logo" : "Upload logo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </label>
              {opts.logo && (
                <div className="flex items-center gap-3">
                  <div className="flex-1 flex flex-col gap-1">
                    <div className="flex justify-between text-xs text-white/40">
                      <span>Logo size</span>
                      <span className="font-mono">{opts.logoSize}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={40}
                      step={1}
                      value={opts.logoSize}
                      onChange={(e) => update({ logoSize: Number(e.target.value) })}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </div>
                  <button
                    onClick={() => update({ logo: null })}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ── Preview ── */}
          <div className="flex flex-col items-center gap-4 shrink-0">
            <div
              className="rounded-2xl overflow-hidden shadow-lg"
              style={{ background: opts.bgColor }}
            >
              <canvas ref={canvasRef} />
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 flex-wrap justify-center">
              <button
                onClick={downloadPNG}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                PNG
              </button>
              <button
                onClick={downloadSVG}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-transparent border border-[var(--card-border)] hover:border-[var(--accent)] text-white/70 hover:text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                SVG
              </button>
              <button
                onClick={copyDataURL}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-transparent border border-[var(--card-border)] hover:border-[var(--accent)] text-white/70 hover:text-white text-sm font-medium transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-4 h-4 text-green-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-green-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
