import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, ExternalLink, Loader2, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { resolveMediaUrl } from "@/lib/cms";
import { downloadCv } from "@/lib/download-cv";

const btn =
  "inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-sm text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40";

export function CvViewer({ resumeValue }: { resumeValue: string }) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [downloading, setDownloading] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const signed = await resolveMediaUrl(resumeValue);
        if (!signed) throw new Error("missing");
        const pdfjs = await import("pdfjs-dist");
        const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const loaded = await pdfjs.getDocument(signed).promise;
        if (!cancelled) { setUrl(signed); setDoc(loaded); }
      } catch {
        if (!cancelled) setError("The CV could not be loaded. Please try again.");
      }
    })();
    return () => { cancelled = true; };
  }, [resumeValue]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!doc || !canvasRef.current || !width) return;
    let task: RenderTask | null = null;
    let cancelled = false;
    (async () => {
      const p = await doc.getPage(page);
      if (cancelled) return;
      const base = p.getViewport({ scale: 1 });
      const scale = zoom === "fit" ? Math.max(0.3, (width - 32) / base.width) : zoom;
      const vp = p.getViewport({ scale });
      const ratio = window.devicePixelRatio || 1;
      const canvas = canvasRef.current!;
      canvas.width = Math.floor(vp.width * ratio);
      canvas.height = Math.floor(vp.height * ratio);
      canvas.style.width = `${Math.floor(vp.width)}px`;
      canvas.style.height = `${Math.floor(vp.height)}px`;
      const ctx = canvas.getContext("2d")!;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      task = p.render({ canvasContext: ctx, viewport: vp });
      await task.promise.catch(() => {});
    })();
    return () => { cancelled = true; task?.cancel(); };
  }, [doc, page, zoom, width]);

  const current = () => (zoom === "fit" ? 1 : zoom);
  const pages = doc?.numPages ?? 0;

  const onDownload = async () => {
    setDownloading(true);
    try { await downloadCv(resumeValue); } catch (e) { toast.error((e as Error).message); } finally { setDownloading(false); }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-20 z-10 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/90 p-2 backdrop-blur">
        <div className="flex items-center gap-1.5">
          <button type="button" className={btn} aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((n) => n - 1)}><ChevronLeft className="h-4 w-4" /></button>
          <span className="min-w-20 text-center text-sm font-mono text-text-secondary" aria-live="polite">{pages ? `${page} / ${pages}` : "– / –"}</span>
          <button type="button" className={btn} aria-label="Next page" disabled={page >= pages} onClick={() => setPage((n) => n + 1)}><ChevronRight className="h-4 w-4" /></button>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" className={btn} aria-label="Zoom out" onClick={() => setZoom(Math.max(0.5, current() - 0.25))}><ZoomOut className="h-4 w-4" /></button>
          <button type="button" className={btn} aria-label="Zoom in" onClick={() => setZoom(Math.min(3, current() + 0.25))}><ZoomIn className="h-4 w-4" /></button>
          <button type="button" className={btn} aria-label="Fit to width" onClick={() => setZoom("fit")}><Maximize2 className="h-4 w-4" /></button>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" className={btn} aria-label="Download PDF" onClick={onDownload} disabled={downloading}>
            {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}<span className="hidden sm:inline">Download PDF</span>
          </button>
          {url && (
            <a className={btn} href={url} target="_blank" rel="noopener noreferrer" aria-label="Open PDF in a new tab">
              <ExternalLink className="h-4 w-4" /><span className="hidden sm:inline">Open in new tab</span>
            </a>
          )}
        </div>
      </div>
      <div ref={wrapRef} className="overflow-auto rounded-2xl border border-border bg-elevated/40 p-4">
        {error ? (
          <p role="alert" className="py-20 text-center text-text-secondary">{error}</p>
        ) : !doc ? (
          <div className="flex items-center justify-center py-20 text-text-secondary"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : null}
        <canvas ref={canvasRef} aria-label={`CV page ${page}`} className={`mx-auto block bg-white shadow-xl ${doc && !error ? "" : "hidden"}`} />
      </div>
    </div>
  );
}