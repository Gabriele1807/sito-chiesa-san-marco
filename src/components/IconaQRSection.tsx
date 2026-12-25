"use client";

import { useState, useSyncExternalStore } from "react";
import QRCode from "react-qr-code";
import { useTranslations } from "next-intl";
import { Download, Copy, Check } from "lucide-react";

interface Props {
  slug: string;
}

const subscribeNoop = () => () => {};

export default function IconaQRSection({ slug }: Props) {
  const t = useTranslations("icone");
  const [copied, setCopied] = useState(false);
  // L'origine si legge solo nel browser: con useState(() => window…) il server
  // renderizzava null e il client il riquadro, con errore di hydration.
  const baseUrl = useSyncExternalStore(
    subscribeNoop,
    () => window.location.origin,
    () => ""
  );
  // FIX [11] — QR download feedback state
  const [qrScaricato, setQrScaricato] = useState(false);

  const iconUrl = `${baseUrl}/icone/${slug}`;

  if (!baseUrl) return null;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(iconUrl);
    } catch {
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadQR() {
    const svg = document.getElementById("qr-code-svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = 512;
      canvas.height = 512;
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 512, 512);
        ctx.drawImage(img, 0, 0, 512, 512);
      }
      const pngUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `qr-${slug}.png`;
      downloadLink.href = pngUrl;
      downloadLink.click();
      // FIX [11] — Show download confirmation feedback
      setQrScaricato(true);
      setTimeout(() => setQrScaricato(false), 2500);
    };

    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  }

  return (
    <section className="rounded-page border border-border bg-background p-4 sm:p-5">
      <h2 className="mb-3 text-voce text-foreground">{t("qrIcona")}</h2>
      {/* Sotto i 400px il QR va sopra ai pulsanti: affiancati, "Scarica QR" andava a capo. */}
      <div className="flex flex-col items-center gap-4 min-[400px]:flex-row min-[400px]:items-start">
        <div className="shrink-0 rounded-command bg-white p-3">
          <QRCode id="qr-code-svg" value={iconUrl} size={120} level="M" bgColor="#ffffff" fgColor="#000000" />
        </div>
        <div className="w-full min-w-0 space-y-2 min-[400px]:max-w-72 min-[400px]:flex-1">
          {/* FIX [11] — Download button with visual feedback */}
          <button type="button" onClick={handleDownloadQR} className="btn-secondary w-full">
            {qrScaricato ? <Check className="h-5 w-5 text-success" aria-hidden /> : <Download className="h-5 w-5" aria-hidden />}
            {qrScaricato ? t("qrScaricato") : t("scaricaQR")}
          </button>
          <button type="button" onClick={handleCopyLink} className="btn-secondary w-full">
            {copied ? <Check className="h-5 w-5 text-success" aria-hidden /> : <Copy className="h-5 w-5" aria-hidden />}
            {copied ? t("linkCopiato") : t("copiaLink")}
          </button>
          <p role="status" className="sr-only">
            {qrScaricato ? t("qrScaricato") : copied ? t("linkCopiato") : ""}
          </p>
          {/* L'indirizzo resta scritto: si copia a mano se il browser non lo permette. */}
          <p className="text-base break-all text-muted" dir="ltr">
            {iconUrl}
          </p>
        </div>
      </div>
    </section>
  );
}
