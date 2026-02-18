import { Link } from "@tanstack/react-router";
import { AlertCircle, Home, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProfileError({
	error,
	reset,
}: {
	error: Error;
	reset: () => void;
}) {
	return (
		<div className="flex flex-col items-center justify-center py-12 px-4 text-center">
			<div className="bg-red-50 p-4 rounded-full mb-6">
				<AlertCircle className="h-12 w-12 text-red-500" />
			</div>

			<h2 className="text-2xl font-bold text-gray-900 mb-2">
				Gagal Memuat Profil
			</h2>

			<p className="text-gray-500 max-w-md mb-8">
				Maaf, terjadi kesalahan saat mencoba mengambil data profil Anda. Silakan
				coba lagi atau kembali ke beranda.
			</p>

			{process.env.NODE_ENV === "development" && (
				<pre className="mb-8 p-4 bg-gray-50 rounded-lg text-left text-xs text-red-600 overflow-auto max-w-full border border-gray-100">
					{error.message}
				</pre>
			)}

			<div className="flex flex-col sm:flex-row gap-4">
				<Button
					onClick={() => reset()}
					className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 px-6"
				>
					<RefreshCcw className="h-4 w-4" />
					Coba Lagi
				</Button>

				<Button
					variant="outline"
					asChild
					className="border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center gap-2 px-6"
				>
					<Link to="/">
						<Home className="h-4 w-4" />
						Ke Beranda
					</Link>
				</Button>
			</div>
		</div>
	);
}
