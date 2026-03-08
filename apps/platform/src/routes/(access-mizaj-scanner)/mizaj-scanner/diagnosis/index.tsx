import { Button } from "@ithbi/ui/button";
import { Progress } from "@ithbi/ui/progress";
import { createFileRoute } from "@tanstack/react-router";
import { useAtom } from "jotai";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
	useLogoutDiagnosis,
	useSubmitDiagnosis,
} from "@/features/free-mizaj/api/mutations";
import { protectDiagnosisPath } from "@/features/free-mizaj/api/protectPath";
import { StepMethod } from "@/features/free-mizaj/components/StepMethod";
import { StepPatient } from "@/features/free-mizaj/components/StepPatient";
import { StepQuestionnaire } from "@/features/free-mizaj/components/StepQuestionnaire";
import { StepReview } from "@/features/free-mizaj/components/StepReview";
import { WizardLayout } from "@/features/free-mizaj/components/WizardLayout";
import {
	diagnosisMethodAtom,
	diagnosisStepAtom,
	patientDataAtom,
	questionnaireAnswersAtom,
	resetDiagnosisStateAtom,
} from "@/features/free-mizaj/stores/diagnosis-store";

export const Route = createFileRoute(
	"/(access-mizaj-scanner)/mizaj-scanner/diagnosis/",
)({
	beforeLoad: () => protectDiagnosisPath(),
	component: DiagnosisPage,
});

/* ================================
   STEP CONFIG
================================ */

const steps = [
	{
		title: "Data Pasien",
		description: "Lengkapi formulir di bawah ini dengan data yang valid.",
		component: StepPatient,
	},
	{
		title: "Metode Diagnosis",
		description:
			"Pilih metode diagnosis yang paling sesuai dengan preferensi Anda.",
		component: StepMethod,
	},
	{
		title: "Pertanyaan",
		description: "Jawab semua pertanyaan berikut dengan jujur.",
		component: StepQuestionnaire,
	},
	{
		title: "Review & Submit",
		description: "Pastikan semua data sudah benar sebelum mengirim.",
		component: StepReview,
	},
];

/* ================================
   CUSTOM HOOKS
================================ */

function useDiagnosisWizard() {
	const [currentStep, setStep] = useAtom(diagnosisStepAtom);

	const next = () => setStep((prev) => Math.min(prev + 1, steps.length - 1));

	const back = () => setStep((prev) => Math.max(prev - 1, 0));

	return { currentStep, next, back, totalSteps: steps.length, setStep };
}

function useDiagnosisSession() {
	const [, resetState] = useAtom(resetDiagnosisStateAtom);
	const { mutate: logout, isPending } = useLogoutDiagnosis();

	const logoutSession = () => {
		resetState();
		logout();
	};

	return { logoutSession, isLogoutPending: isPending };
}

/* ================================
   PAGE
================================ */

function DiagnosisPage() {
	const { currentStep, next, back, totalSteps } = useDiagnosisWizard();
	const { logoutSession, isLogoutPending } = useDiagnosisSession();
	const { mutate: submit, isPending: isSubmitPending } = useSubmitDiagnosis();

	const [patient] = useAtom(patientDataAtom);
	const [method] = useAtom(diagnosisMethodAtom);
	const [rawAnswers] = useAtom(questionnaireAnswersAtom);

	const answers = Array.isArray(rawAnswers) ? rawAnswers : [];

	const CurrentStepComponent = steps[currentStep]?.component;
	const currentStepConfig = steps[currentStep];

	const [isAnalyzing, setIsAnalyzing] = useState(false);
	const [loadingIndex, setLoadingIndex] = useState(0);

	const loadingSteps = [
		"Memvalidasi data pasien...",
		"Menganalisis pola Mizaj...",
		"Menyusun hasil diagnosis...",
		"Menyiapkan laporan akhir...",
	];

	const normalizeWhatsapp = (value?: string) => {
		if (!value) return value;
		const cleaned = value.replace(/\s+/g, "").replace(/^\+/, "");
		if (cleaned.startsWith("62")) return cleaned;
		if (cleaned.startsWith("0")) return `62${cleaned.slice(1)}`;
		return cleaned;
	};

	useEffect(() => {
		if (!isAnalyzing) return;

		const interval = setInterval(() => {
			setLoadingIndex((prev) =>
				prev < loadingSteps.length - 1 ? prev + 1 : prev,
			);
		}, 10000);

		return () => clearInterval(interval);
	}, [isAnalyzing]);

	if (isAnalyzing) {
		return (
			<div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6 text-center">
				<div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />

				<div className="space-y-2">
					<h2 className="text-xl font-semibold">Sedang Memproses Diagnosis</h2>
					<p className="text-muted-foreground">{loadingSteps[loadingIndex]}</p>
				</div>

				<Progress
					value={((loadingIndex + 1) / loadingSteps.length) * 100}
					className="w-64 h-2"
				/>
			</div>
		);
	}

	// =====================================================
	// SUBMIT HANDLER
	// =====================================================
	const handleSubmit = () => {
		if (!method) {
			toast.error("Data belum lengkap");
			return;
		}

		const formData = new FormData();
		const normalizedWhatsapp = normalizeWhatsapp(patient.whatsapp);
		const patientPayload = {
			...patient,
			whatsapp: normalizedWhatsapp,
			tonguePhoto: undefined,
			attachments: undefined,
		};

		formData.append("formData", JSON.stringify(patientPayload));
		formData.append("method", method);
		formData.append(
			"answers",
			JSON.stringify(
				answers.map((a) => ({
					questionId: a.questionId,
					choiceId: a.choiceId,
				})),
			),
		);

		formData.append("diseases", JSON.stringify(patient.diseases ?? []));

		if (patient.tonguePhoto instanceof File) {
			formData.append("tonguePhoto", patient.tonguePhoto);
		}
		if (patient.attachments?.length) {
			patient.attachments.forEach((file) => {
				formData.append(`attachments`, file as Blob);
			});
		}

		setIsAnalyzing(true);

		submit(formData, {
			onSuccess: () => {
				// navigate sudah dilakukan di mutation
			},
			onError: () => {
				setIsAnalyzing(false);
			},
		});
	};

	// =====================================================
	// WIZARD LOGIC
	// =====================================================
	const isNextDisabled = () => {
		if (currentStepConfig?.title === "Metode Diagnosis") {
			return !method;
		}
		if (currentStepConfig?.title === "Pertanyaan") {
			// Disable if not all questions are answered
			const totalQuestions = 20; // Assuming 20 questions for now
			return answers.length < totalQuestions;
		}
		if (currentStepConfig?.title === "Review & Submit") {
			const isValid =
				patient.name &&
				patient.age > 0 &&
				patient.whatsapp &&
				patient.province &&
				method &&
				(method === "TENSI" || answers.length > 0);
			return !isValid;
		}
		return false;
	};

	const handleNext = () => {
		// Special handling for patient form validation
		if (currentStepConfig?.title === "Data Pasien") {
			document.getElementById("step-patient-next-button")?.click();
			return;
		}
		next();
	};

	const handleBack = () => {
		back();
	};

	const headerActions = (
		<Button
			variant="ghost"
			size="sm"
			onClick={logoutSession}
			disabled={isLogoutPending || isSubmitPending}
			className="text-destructive hover:text-destructive/80 hover:bg-destructive/10"
		>
			{isLogoutPending ? "Keluar..." : "Keluar Sesi"}
		</Button>
	);

	return (
		<WizardLayout
			title={currentStepConfig?.title}
			description={currentStepConfig?.description}
			totalSteps={totalSteps}
			currentStepIndex={currentStep + 1}
			onNext={
				currentStepConfig?.title === "Review & Submit"
					? handleSubmit
					: handleNext
			}
			onBack={handleBack}
			showBackButton={currentStep > 0}
			isNextDisabled={isNextDisabled()}
			isNextLoading={isSubmitPending}
			nextLabel={
				currentStepConfig?.title === "Review & Submit"
					? "Kirim Diagnosis"
					: "Lanjut"
			}
			headerActions={headerActions}
		>
			{CurrentStepComponent ? (
				<CurrentStepComponent />
			) : (
				<div>Step tidak ditemukan</div>
			)}
		</WizardLayout>
	);
}
