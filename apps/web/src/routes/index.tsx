import { Button } from "@ithbi/ui/button";
import { LandingBackground } from "@ithbi/ui/landing-background";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowRight,
	HeartPulse,
	LogIn,
	Sparkles,
	Star,
	Users,
} from "lucide-react";
import { useState } from "react";
import { useContentLink } from "@/features/content/api/queries";

export const Route = createFileRoute("/")({
	component: App,
});

function App() {
	const [showPrograms, setShowPrograms] = useState(false);
	const { data: pengantarLink } = useContentLink("LANDING_CLASS_PENGANTAR");
	const { data: basicLink } = useContentLink("LANDING_CLASS_BASIC");
	const { data: advanceLink } = useContentLink("LANDING_CLASS_ADVANCE");
	const pengantarUrl = pengantarLink?.url ?? "/program/kelas-pengantar";
	const basicUrl = basicLink?.url ?? "/program/kelas-basic";
	const advanceUrl = advanceLink?.url ?? "/program/kelas-advance";

	return (
		<LandingBackground>
			<div className="relative mx-auto w-full max-w-4xl text-center">
				<div
					className={`relative mx-auto flex max-w-3xl flex-col items-center gap-8 rounded-3xl border border-emerald-100/80 bg-white/80 shadow-[0_20px_60px_-40px_rgba(15,118,110,0.4)] backdrop-blur transition-all duration-500 ${
						showPrograms ? "max-w-5xl px-12 py-12" : "px-8 py-28"
					}`}
				>
					<div className="absolute top-4 right-4 z-50">
						<a
							href="https://app.ithbi.com/login"
							className="animate-pulse inline-flex items-center justify-center p-2 rounded-full bg-white/50 backdrop-blur-sm text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
							aria-label="Login"
						>
							<LogIn className="w-5 h-5" />
						</a>
					</div>
					{!showPrograms ? (
						<>
							<div className="flex h-24 w-22 items-center justify-center">
								<img
									src="/favicon.ico"
									alt="Logo"
									className="h-28 w-24"
									loading="lazy"
								/>
							</div>

							<p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
								<Sparkles className="h-3.5 w-3.5" />
								Dibuka Pendaftaran
							</p>

							<div className="space-y-4">
								<h1 className="text-4xl font-semibold tracking-tight text-gray-900 sm:text-5xl">
									Sekolah Thibbun Nabawi & Kedokteran{" "}
									<span className="text-emerald-600">Arab Klasik</span>
								</h1>
								<p className="mx-auto max-w-xl text-base text-gray-600 sm:text-lg">
									Belajar konsep panas & dingin solusi kesehatan alami dengan
									pola makan terapi dari Thibbun Nabawi dan kedokteran Arab
									klasik
								</p>
							</div>

							<div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
								<Button size="lg" onClick={() => setShowPrograms(true)}>
									Pelajari Lebih Lanjut
									<ArrowRight className="ml-2 h-4 w-4" />
								</Button>
							</div>

							<div className="flex flex-wrap items-center justify-center gap-3 text-sm text-gray-600">
								<span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-1">
									<Star className="h-4 w-4 text-amber-500" />
									Live Zoom Intensif
								</span>
								<span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-1">
									<HeartPulse className="h-4 w-4 text-emerald-600" />
									Praktikum Diagnosa
								</span>
								<span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-3 py-1">
									<Users className="h-4 w-4 text-emerald-600" />
									Training Offline
								</span>
							</div>

							<div className="pt-4 text-center">
								<p className="font-normal text-sm tracking-normal text-gray-500">
									Akses Mizaj Scanner ?{" "}
									<Link
										to="/mizaj-scanner"
										className="font-medium text-emerald-600 hover:text-emerald-700 underline decoration-emerald-200 underline-offset-4"
									>
										Klik Disini!
									</Link>
								</p>
							</div>
						</>
					) : (
						<div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
							<div className="text-center mb-10">
								<div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 mb-4">
									<span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-600 animate-pulse"></span>
									Kurikulum Terstruktur
								</div>
								<h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
									Pilih Jenjang{" "}
									<span className="text-emerald-600">Belajar Anda</span>
								</h2>
								<p className="mt-4 text-base text-gray-600 max-w-lg mx-auto">
									Mulai perjalanan belajar Thibbun Nabawi dari dasar hingga
									mahir dengan panduan para ahli.
								</p>
							</div>

							<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
								<a
									href={pengantarUrl}
									className="group flex flex-col rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md hover:border-emerald-300 hover:bg-emerald-50 text-left"
								>
									<span className="w-fit rounded-full bg-emerald-100/50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-700 border border-emerald-200">
										Kelas Pengantar
									</span>
									<h3 className="mt-4 text-lg font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors">
										Pondasi Thibbun Nabawi
									</h3>
									<p className="mt-2 flex-1 text-sm text-gray-600">
										Memahami konsep dasar panas-dingin dan praktik kesehatan
										alami.
									</p>
									<div className="mt-4 inline-flex items-center text-sm font-medium text-emerald-600 group-hover:text-emerald-700">
										Lihat Detail
										<ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
									</div>
								</a>

								<a
									href={basicUrl}
									className="group flex flex-col rounded-2xl border border-sky-200 bg-sky-50/50 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md hover:border-sky-300 hover:bg-sky-50 text-left"
								>
									<span className="w-fit rounded-full bg-sky-100/50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-sky-700 border border-sky-200">
										Kelas Basic
									</span>
									<h3 className="mt-4 text-lg font-semibold text-gray-900 group-hover:text-sky-700 transition-colors">
										Praktik Terarah
									</h3>
									<p className="mt-2 flex-1 text-sm text-gray-600">
										Pendalaman materi dengan studi kasus dan panduan terapi.
									</p>
									<div className="mt-4 inline-flex items-center text-sm font-medium text-sky-600 group-hover:text-sky-700">
										Lihat Detail
										<ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
									</div>
								</a>

								<a
									href={advanceUrl}
									className="group flex flex-col rounded-2xl border border-violet-200 bg-violet-50/50 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md hover:border-violet-300 hover:bg-violet-50 text-left"
								>
									<span className="w-fit rounded-full bg-violet-100/50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-violet-700 border border-violet-200">
										Kelas Advance
									</span>
									<h3 className="mt-4 text-lg font-semibold text-gray-900 group-hover:text-violet-700 transition-colors">
										Strategi Lanjutan
									</h3>
									<p className="mt-2 flex-1 text-sm text-gray-600">
										Menguasai teknik lanjutan dan bimbingan intensif mentor.
									</p>
									<div className="mt-4 inline-flex items-center text-sm font-medium text-violet-600 group-hover:text-violet-700">
										Lihat Detail
										<ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
									</div>
								</a>
							</div>

							<div className="mt-8 flex justify-center">
								<Button
									variant="outline"
									onClick={() => setShowPrograms(false)}
									className="text-gray-500 hover:text-gray-900"
								>
									Kembali
								</Button>
							</div>
						</div>
					)}
				</div>
			</div>
		</LandingBackground>
	);
}
