import { Button } from "@ithbi/ui/button";
import { LandingBackground } from "@ithbi/ui/landing-background";
import { Progress } from "@ithbi/ui/progress";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

interface WizardLayoutProps {
	title: string;
	description?: string;
	children: ReactNode;
	totalSteps: number;
	currentStepIndex: number;
	onNext?: () => void;
	onBack?: () => void;
	isNextDisabled?: boolean;
	isNextLoading?: boolean;
	nextLabel?: string;
	backLabel?: string;
	showBackButton?: boolean;
	headerActions?: ReactNode;
}

export const WizardLayout = ({
	title,
	description,
	children,
	totalSteps,
	currentStepIndex,
	onNext,
	onBack,
	isNextDisabled = false,
	isNextLoading = false,
	nextLabel = "Lanjut",
	backLabel = "Kembali",
	showBackButton = true,
	headerActions,
}: WizardLayoutProps) => {
	const progress = Math.round((currentStepIndex / totalSteps) * 100);

	return (
		<LandingBackground>
			<div className="w-full max-w-5xl mx-auto">
				{/* Top Bar */}
				<div className="w-full rounded-3xl bg-white/80 backdrop-blur-md border-b border-emerald-100 px-6 py-4 sticky top-0 z-50 shadow-sm">
					<div className="w-full max-w-5xl mx-auto flex items-center justify-between">
						<div className="flex items-center gap-4">
							<div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 font-bold text-sm border border-emerald-100 shadow-sm">
								{currentStepIndex}
							</div>
							<div>
								<p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-widest">
									Langkah {currentStepIndex} dari {totalSteps}
								</p>
								<h1 className="text-gray-900 text-lg font-bold leading-tight">
									{title}
								</h1>
							</div>
						</div>

						<div className="flex items-center gap-6">
							<div className="hidden md:flex flex-col items-end gap-1 min-w-30">
								<div className="flex items-center justify-between w-full text-xs font-medium text-gray-500">
									<span>Progress</span>
									<span className="text-emerald-600">{progress}%</span>
								</div>
								<Progress
									value={progress}
									className="h-1.5 w-32 bg-emerald-100"
								/>
							</div>
							{headerActions && (
								<div className="border-l border-emerald-300 pl-6 ml-2">
									{headerActions}
								</div>
							)}
						</div>
					</div>
				</div>

				{/* Content */}
				<main className="flex-1 w-full py-8 md:py-12 relative z-0">
					{description && (
						<div className="mb-8 text-center max-w-2xl mx-auto">
							<p className="text-gray-600 text-sm md:text-base leading-relaxed">
								{description}
							</p>
						</div>
					)}

					<div className="bg-white/80 backdrop-blur rounded-3xl shadow-[0_20px_60px_-40px_rgba(15,118,110,0.2)] border border-emerald-100/80 overflow-hidden transition-all duration-300">
						<div className="p-6 md:p-10 lg:p-12">{children}</div>

						{onNext && (
							<div className="bg-emerald-50/30 border-t border-emerald-100 p-6 md:px-10 md:py-6 flex justify-between items-center gap-4">
								{showBackButton ? (
									<Button
										variant="ghost"
										onClick={onBack}
										disabled={isNextLoading}
										className="gap-2 text-gray-500 hover:text-gray-900 hover:bg-emerald-50"
									>
										<ArrowLeft className="w-4 h-4" />
										<span className="hidden sm:inline">{backLabel}</span>
									</Button>
								) : (
									<div />
								)}

								<Button
									onClick={onNext}
									disabled={isNextDisabled || isNextLoading}
									className="gap-2 min-w-35 shadow-lg shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-6 transition-all hover:scale-105 active:scale-95"
									size="lg"
								>
									{isNextLoading ? "Memproses..." : nextLabel}
									{!isNextLoading && <ArrowRight className="w-4 h-4" />}
								</Button>
							</div>
						)}
					</div>

					<div className="mt-12 text-center">
						<p className="text-xs text-gray-400 font-medium tracking-wide uppercase">
							© {new Date().getFullYear()} ITHBI Platform
						</p>
					</div>
				</main>
			</div>
		</LandingBackground>
	);
};
