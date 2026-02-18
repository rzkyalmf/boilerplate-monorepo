import {
	ChevronLeft,
	ChevronRight,
	Loader2,
	ZoomIn,
	ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

// Menggunakan versi 2.16.105 yang lebih stabil untuk penggunaan via CDN script tag
const PDFJS_VERSION = "3.11.174";
const PDFJS_SRC = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.min.js`;
const PDFJS_WORKER_SRC = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.js`;

interface PdfPageViewport {
	width: number;
	height: number;
}

interface PdfDoc {
	numPages: number;
	getPage: (pageNumber: number) => Promise<{
		getViewport: (opts: { scale: number }) => PdfPageViewport;
		render: (opts: {
			canvasContext: CanvasRenderingContext2D;
			viewport: PdfPageViewport;
		}) => { promise: Promise<void>; cancel?: () => void };
	}>;
}

declare global {
	interface Window {
		pdfjsLib?: {
			GlobalWorkerOptions: { workerSrc: string };
			getDocument: (
				src:
					| string
					| { url: string; withCredentials?: boolean }
					| { data: ArrayBuffer | Uint8Array },
			) => {
				promise: Promise<PdfDoc>;
				destroy?: () => Promise<void>;
			};
		};
	}
}

interface PdfCanvasViewerProps {
	src: string;
}

/**
 * Hook untuk memuat library PDF.js secara dinamis.
 * Ini memisahkan logic loading script dari komponen utama.
 */
function usePdfJsLibrary() {
	const [isReady, setIsReady] = useState(false);
	const [loadError, setLoadError] = useState<string | null>(null);

	useEffect(() => {
		if (window.pdfjsLib?.GlobalWorkerOptions) {
			window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
			setIsReady(true);
			return;
		}

		const existingScript = document.querySelector(`script[src="${PDFJS_SRC}"]`);
		if (existingScript) {
			const onLoad = () => {
				if (window.pdfjsLib) {
					window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
					setIsReady(true);
				}
			};
			existingScript.addEventListener("load", onLoad);
			return () => existingScript.removeEventListener("load", onLoad);
		}

		const script = document.createElement("script");
		script.src = PDFJS_SRC;
		script.onload = () => {
			if (window.pdfjsLib) {
				window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_SRC;
				setIsReady(true);
			}
		};
		script.onerror = () => setLoadError("Gagal memuat library PDF.js");
		document.body.appendChild(script);
	}, []);

	return { isReady, loadError };
}

export function PdfCanvasViewer({ src }: PdfCanvasViewerProps) {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const loadingTaskRef = useRef<{ destroy?: () => Promise<void> } | null>(null);
	const renderTaskRef = useRef<{ cancel?: () => void } | null>(null);

	const { isReady: isPdfJsReady, loadError } = usePdfJsLibrary();

	const [pdf, setPdf] = useState<PdfDoc | null>(null);
	const [page, setPage] = useState(1);
	const [scale, setScale] = useState(1.25);
	const [status, setStatus] = useState<
		| { type: "idle" }
		| { type: "loading" }
		| { type: "rendering" }
		| { type: "error"; message: string }
	>({ type: "idle" });

	// Handle error saat load library
	useEffect(() => {
		if (loadError) {
			setStatus({ type: "error", message: loadError });
		}
	}, [loadError]);

	// Effect 1: Download PDF & Load Document
	// Dipisahkan agar tidak dijalankan ulang saat ganti halaman (rendering)
	useEffect(() => {
		let cancelled = false;

		async function load() {
			if (!isPdfJsReady || !src) return;
			const lib = window.pdfjsLib;

			if (!lib) {
				setStatus({ type: "error", message: "PDF viewer belum siap." });
				return;
			}

			if (loadingTaskRef.current) {
				loadingTaskRef.current.destroy?.().catch(() => undefined);
				loadingTaskRef.current = null;
			}

			setPdf(null);
			setStatus({ type: "loading" });

			try {
				// Fetch manually to handle CORS/Errors better
				const response = await fetch(src);
				if (!response.ok) {
					throw new Error(
						`Gagal mengunduh PDF: ${response.status} ${response.statusText}`,
					);
				}
				const arrayBuffer = await response.arrayBuffer();

				const task = lib.getDocument({
					data: arrayBuffer,
				});
				loadingTaskRef.current = task;

				const loadedPdf = await task.promise;
				if (cancelled) return;
				setPdf(loadedPdf);
				setPage(1);
				setStatus({ type: "idle" });
			} catch (err) {
				if (cancelled) return;

				setStatus({
					type: "error",
					message: err instanceof Error ? err.message : "Gagal memuat PDF.",
				});
			}
		}

		load();

		return () => {
			cancelled = true;
			if (loadingTaskRef.current) {
				loadingTaskRef.current.destroy?.().catch(() => undefined);
			}
		};
	}, [src, isPdfJsReady]);

	// Effect 2: Render Page
	// Dijalankan saat PDF sudah siap dan user mengubah halaman atau zoom
	useEffect(() => {
		let cancelled = false;

		async function render() {
			if (!pdf) return;
			const canvas = canvasRef.current;
			if (!canvas) return;

			if (renderTaskRef.current) {
				renderTaskRef.current.cancel?.();
				renderTaskRef.current = null;
			}

			setStatus({ type: "rendering" });

			try {
				const pageDoc = await pdf.getPage(page);
				if (cancelled) return;

				const viewport = pageDoc.getViewport({ scale });
				canvas.width = viewport.width;
				canvas.height = viewport.height;

				const ctx = canvas.getContext("2d");
				if (!ctx) return;

				const renderTask = pageDoc.render({
					canvasContext: ctx,
					viewport,
				});

				renderTaskRef.current = renderTask;
				await renderTask.promise;

				if (cancelled) return;
				setStatus({ type: "idle" });
			} catch (err) {
				// Cek jika error adalah RenderingCancelledException
				if (
					err instanceof Error &&
					err.name === "RenderingCancelledException"
				) {
					return;
				}
				if (cancelled) return;
				setStatus({ type: "error", message: "Gagal menampilkan halaman." });
			}
		}

		render();

		return () => {
			cancelled = true;
			renderTaskRef.current?.cancel?.();
		};
	}, [pdf, page, scale]);

	const handlePrev = () => setPage((p) => Math.max(1, p - 1));
	const handleNext = () => setPage((p) => Math.min(pdf?.numPages ?? 1, p + 1));

	return (
		<div className="flex flex-col items-center gap-4 w-full">
			{/* Toolbar */}
			<div className="sticky top-4 z-10 flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 shadow-sm ring-1 ring-gray-200 backdrop-blur-sm">
				<Button
					variant="ghost"
					size="icon"
					onClick={handlePrev}
					disabled={!pdf || page <= 1}
					className="h-8 w-8 rounded-full"
				>
					<ChevronLeft className="h-4 w-4" />
				</Button>
				<span className="min-w-[4rem] text-center text-sm font-medium tabular-nums">
					{pdf ? `${page} / ${pdf.numPages}` : "-- / --"}
				</span>
				<Button
					variant="ghost"
					size="icon"
					onClick={handleNext}
					disabled={!pdf || page >= (pdf.numPages ?? 1)}
					className="h-8 w-8 rounded-full"
				>
					<ChevronRight className="h-4 w-4" />
				</Button>
				<div className="mx-2 h-4 w-px bg-gray-200" />
				<Button
					variant="ghost"
					size="icon"
					onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
					disabled={!pdf}
					className="h-8 w-8 rounded-full"
				>
					<ZoomOut className="h-4 w-4" />
				</Button>
				<span className="min-w-[3rem] text-center text-sm font-medium tabular-nums">
					{Math.round(scale * 100)}%
				</span>
				<Button
					variant="ghost"
					size="icon"
					onClick={() => setScale((s) => Math.min(3, s + 0.25))}
					disabled={!pdf}
					className="h-8 w-8 rounded-full"
				>
					<ZoomIn className="h-4 w-4" />
				</Button>
			</div>

			{/* Canvas Area */}
			<div className="relative min-h-[500px] w-full max-w-4xl overflow-auto rounded-xl border bg-gray-100 shadow-sm">
				{status.type === "loading" && (
					<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/50 backdrop-blur-sm z-10">
						<Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
						<p className="text-sm font-medium text-gray-600">Memuat PDF...</p>
					</div>
				)}

				{status.type === "error" && (
					<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-red-50 p-4 text-center z-10">
						<p className="font-semibold text-red-600">Terjadi Kesalahan</p>
						<p className="text-sm text-red-500">{status.message}</p>
						<Button
							variant="outline"
							size="sm"
							className="mt-2"
							onClick={() => window.location.reload()}
						>
							Muat Ulang
						</Button>
					</div>
				)}

				<div className="flex justify-center p-8">
					<canvas ref={canvasRef} className="shadow-lg bg-white" />
				</div>
			</div>
		</div>
	);
}
