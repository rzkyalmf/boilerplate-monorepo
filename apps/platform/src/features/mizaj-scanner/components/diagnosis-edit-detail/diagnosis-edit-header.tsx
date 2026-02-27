import { Link } from "@tanstack/react-router";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DiagnosisEditHeaderProps {
	slug: string;
	isPending: boolean;
	onSubmit: () => void;
}

export const DiagnosisEditHeader = ({
	slug,
	isPending,
	onSubmit,
}: DiagnosisEditHeaderProps) => {
	return (
		<div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center border-b pb-7">
			<div>
				<h1 className="text-2xl font-bold tracking-tight text-foreground">
					Edit Diagnosis
				</h1>
				<p className="text-muted-foreground text-sm mt-1">
					Perbarui data diagnosis pasien dan hasil analisis
				</p>
			</div>
			<div className="flex gap-2">
				<Button variant="outline" asChild>
					<Link to="/history/$slug" params={{ slug }}>
						Kembali
					</Link>
				</Button>
				<Button onClick={onSubmit} disabled={isPending}>
					{isPending ? (
						<span className="flex items-center">
							<svg
								className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
							>
								<title>Loading...</title>
								<circle
									className="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									strokeWidth="4"
								></circle>
								<path
									className="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
								></path>
							</svg>
							Menyimpan...
						</span>
					) : (
						<span className="flex items-center">
							<Save className="w-4 h-4 mr-2" />
							Simpan Perubahan
						</span>
					)}
				</Button>
			</div>
		</div>
	);
};
