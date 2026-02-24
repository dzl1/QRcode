import type { Metadata } from "next";
import QRGenerator from "@/components/QRGenerator";

export const metadata: Metadata = {
  title: "QR Code Generator — Embed",
};

/**
 * Embeddable widget page — use as an iframe:
 *
 *   <iframe
 *     src="https://your-domain.vercel.app/embed"
 *     width="480"
 *     height="640"
 *     style="border:none;border-radius:16px"
 *   ></iframe>
 */
export default function EmbedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent p-2">
      <QRGenerator embed />
    </div>
  );
}
