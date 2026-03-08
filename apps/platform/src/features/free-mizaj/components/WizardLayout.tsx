import { Button } from "@ithbi/ui/button";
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
	const progress = (currentStepIndex / totalSteps) * 100;

	return (
		<div className="min-h-screen bg-background flex flex-col items-center">
			{/* Top Bar */}
			<div className="w-full bg-card border-b px-6 py-4 sticky top-0 z-10 shadow-sm">
				<div className="max-w-4xl mx-auto flex items-center justify-between">
					<div className="flex items-center gap-3">
						<div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
							{currentStepIndex}
						</div>
						<div>
							<p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
								Langkah {currentStepIndex} dari {totalSteps}
							</p>
							<h1 className="text-emerald-700 text-base font-semibold leading-tight">
								{title}
							</h1>
						</div>
					</div>

					<div className="flex items-center gap-4">
						<div className="hidden md:flex items-center gap-4 min-w-[200px]">
							<Progress value={progress} className="h-2 w-full" />
							<span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
								{Math.round(progress)}%
							</span>
						</div>
						{headerActions && (
							<div className="border-l pl-4 ml-4">{headerActions}</div>
						)}
					</div>
				</div>
			</div>

			{/* Content */}
			<main className="flex-1 w-full max-w-4xl px-4 py-8 md:py-12">
				{description && (
					<div className="mb-8 text-center max-w-2xl mx-auto">
						<p className="text-muted-foreground">{description}</p>
					</div>
				)}

				<div className="bg-card rounded-xl shadow-sm border overflow-hidden">
					<div className="p-6 md:p-8 lg:p-10">{children}</div>

					{onNext && (
						<div className="bg-muted/30 border-t p-4 md:px-8 md:py-6 flex justify-between items-center">
							{showBackButton ? (
								<Button
									variant="outline"
									onClick={onBack}
									disabled={isNextLoading}
									className="gap-2"
								>
									<ArrowLeft className="w-4 h-4" />
									{backLabel}
								</Button>
							) : (
								<div />
							)}

							<Button
								onClick={onNext}
								disabled={isNextDisabled || isNextLoading}
								className="gap-2 min-w-[120px] shadow-sm"
							>
								{isNextLoading ? "Memproses..." : nextLabel}
								{!isNextLoading && <ArrowRight className="w-4 h-4" />}
							</Button>
						</div>
					)}
				</div>

				<div className="mt-8 text-center">
					<p className="text-xs text-muted-foreground">
						© {new Date().getFullYear()} ITHBI Platform.
					</p>
				</div>
			</main>
		</div>
	);
};
