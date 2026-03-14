import {
	AnalysisEditCard,
	AttachmentsEditCard,
	DeleteAttachmentButton,
	DiagnosisEditHeader,
	DiseasesEditCard,
	PatientFormCard,
	RecommendationsEditCard,
} from "@ithbi/diagnosis-ui";
import type { JiwaDominantType } from "@ithbi/shared-utils";
import { Skeleton } from "@ithbi/ui/skeleton";
import { useEffect, useState } from "react";
import { useDeleteAttachment, useUpdateDiagnosis } from "../api/mutations";
import {
	type CategoryData,
	type DiseaseData,
	type IndicationData,
	useGetDiagnosisResult,
	useGetDiseases,
	useGetIndicationCategories,
	useGetMizajCategories,
} from "../api/queries";

interface DiagnosisEditProps {
	slug: string;
}

export function DiagnosisEdit({ slug }: DiagnosisEditProps) {
	const { data: result, isLoading } = useGetDiagnosisResult(slug);
	const { data: categories } = useGetMizajCategories() as {
		data: CategoryData[] | undefined;
	};
	const { data: indications } = useGetIndicationCategories() as {
		data: IndicationData[] | undefined;
	};
	const { data: diseases } = useGetDiseases() as {
		data: DiseaseData[] | undefined;
	};
	const { mutate: updateDiagnosis, isPending } = useUpdateDiagnosis();
	const { mutate: deleteAttachment, isPending: isDeletingAttachment } =
		useDeleteAttachment();
	const renderDeleteAttachmentButton = (args: {
		path: string;
		ariaLabel?: string;
	}) => (
		<DeleteAttachmentButton
			{...args}
			isPending={isDeletingAttachment}
			onDelete={(path) =>
				new Promise<void>((resolve, reject) => {
					deleteAttachment(
						{ path },
						{
							onSuccess: () => resolve(),
							onError: (error) => reject(error),
						},
					);
				})
			}
		/>
	);

	// Patient States
	const [name, setName] = useState("");
	const [age, setAge] = useState<number | string>("");
	const [gender, setGender] = useState<"MALE" | "FEMALE">("MALE");
	const [mentor, setMentor] = useState("");
	const [whatsapp, setWhatsapp] = useState("");
	const [province, setProvince] = useState("");
	const [season, setSeason] = useState("");
	const [maritalStatus, setMaritalStatus] = useState("");
	const [childrenCount, setChildrenCount] = useState<number | string>("");
	const [complaint, setComplaint] = useState("");
	const [treatment, setTreatment] = useState("");
	const [selectedDiseases, setSelectedDiseases] = useState<string[]>([]);
	const [tonguePhoto, setTonguePhoto] = useState<File | null>(null);
	const [attachments, setAttachments] = useState<File[]>([]);

	// Diagnosis States
	const [mizajCategoryId, setMizajCategoryId] = useState("");
	const [indicationCategoryId, setIndicationCategoryId] = useState("");
	const [jiwaDominantType, setJiwaDominantType] = useState<
		JiwaDominantType | ""
	>("");
	const [diseaseFormulas, setDiseaseFormulas] = useState("");
	const [diseaseDetails, setDiseaseDetails] = useState("");
	const [mizajCategoryDetails, setMizajCategoryDetails] = useState("");
	const [indicationDetails, setIndicationDetails] = useState("");

	const [isInitialized, setIsInitialized] = useState(false);

	// Effect to initialize form state from fetched data
	useEffect(() => {
		if (result && diseases && categories && indications && !isInitialized) {
			// Patient Data
			setName(result.patient.name || "");
			setAge(result.patient.age || "");
			setGender((result.patient.gender as "MALE" | "FEMALE") || "MALE");
			setMentor(result.patient.mentor || "");
			setWhatsapp(result.patient.whatsapp || "");
			setProvince(result.patient.province?.toUpperCase() || "");
			setSeason(result.patient.season || "");
			setMaritalStatus(result.patient.maritalStatus || "");
			setChildrenCount(result.patient.childrenCount || "");
			setComplaint(result.patient.complaint || "");
			setTreatment(result.patient.treatment || "");

			// Find initial IDs from the fetched type
			const initialCategoryId =
				categories.find((c) => c.type === result.diagnosis.mizajCategory?.type)
					?.id ?? "";
			const initialIndicationId =
				indications.find((i) => i.type === result.diagnosis.indication?.type)
					?.id ?? "";

			// Diagnosis Data
			setMizajCategoryId(initialCategoryId);
			setIndicationCategoryId(initialIndicationId);
			setJiwaDominantType(
				(result.diagnosis.jiwaDominantType as JiwaDominantType) || "",
			);
			setDiseaseFormulas(result.diagnosis.diseaseFormulas || "");
			setDiseaseDetails(result.diagnosis.diseaseDetails || "");
			setMizajCategoryDetails(result.diagnosis.mizajCategory?.details || "");
			setIndicationDetails(result.diagnosis.indication?.details || "");

			// Map disease names from server to IDs
			const diseaseIds = (result.patient.diseases || [])
				.map((diseaseName: string) => {
					const found = diseases.find((d) => d.name === diseaseName);
					return found ? found.id : null;
				})
				.filter((id): id is string => id !== null);
			setSelectedDiseases(diseaseIds);

			setIsInitialized(true); // Mark as initialized
		}
	}, [result, diseases, categories, indications, isInitialized]);

	const toggleDisease = (diseaseId: string) => {
		setSelectedDiseases((prev) =>
			prev.includes(diseaseId)
				? prev.filter((id) => id !== diseaseId)
				: [...prev, diseaseId],
		);
	};

	const handlePatientChange = (
		field:
			| "name"
			| "age"
			| "gender"
			| "whatsapp"
			| "province"
			| "season"
			| "maritalStatus"
			| "childrenCount"
			| "complaint"
			| "treatment",
		value: string | number,
	) => {
		switch (field) {
			case "name":
				setName(value as string);
				break;
			case "age":
				setAge(value);
				break;
			case "gender":
				setGender(value as "MALE" | "FEMALE");
				break;
			case "whatsapp":
				setWhatsapp(value as string);
				break;
			case "province":
				setProvince(value as string);
				break;
			case "season":
				setSeason(value as string);
				break;
			case "maritalStatus":
				setMaritalStatus(value as string);
				break;
			case "childrenCount":
				setChildrenCount(value);
				break;
			case "complaint":
				setComplaint(value as string);
				break;
			case "treatment":
				setTreatment(value as string);
				break;
		}
	};

	const handleDiagnosisChange = (
		field:
			| "mizajCategoryId"
			| "indicationCategoryId"
			| "jiwaDominantType"
			| "diseaseFormulas"
			| "diseaseDetails"
			| "mizajCategoryDetails"
			| "indicationDetails",
		value: string | JiwaDominantType,
	) => {
		switch (field) {
			case "mizajCategoryId":
				setMizajCategoryId(value as string);
				break;
			case "indicationCategoryId":
				setIndicationCategoryId(value as string);
				break;
			case "jiwaDominantType":
				setJiwaDominantType(value as JiwaDominantType);
				break;
			case "diseaseFormulas":
				setDiseaseFormulas(value as string);
				break;
			case "diseaseDetails":
				setDiseaseDetails(value as string);
				break;
			case "mizajCategoryDetails":
				setMizajCategoryDetails(value as string);
				break;
			case "indicationDetails":
				setIndicationDetails(value as string);
				break;
		}
	};

	const handleSubmit = () => {
		const payload = {
			slug,
			patient: {
				name,
				age: Number(age),
				gender,
				mentor,
				whatsapp,
				province,
				season,
				maritalStatus,
				childrenCount: Number(childrenCount),
				complaint,
				treatment,
				diseases: selectedDiseases,
				tonguePhoto,
				attachments,
			},
			diagnosis: {
				mizajCategoryId,
				indicationCategoryId,
				jiwaDominantType: jiwaDominantType as JiwaDominantType,
				diseaseFormulas,
				diseaseDetails,
				mizajCategoryDetails,
				indicationDetails,
			},
		};

		updateDiagnosis(payload);
	};

	if (isLoading) {
		return (
			<div className="space-y-6 w-full max-w-7xl mx-auto p-6">
				<Skeleton className="h-12 w-1/3 rounded-xl" />
				<div className="grid gap-6 md:grid-cols-2">
					<Skeleton className="h-96 w-full rounded-xl" />
					<Skeleton className="h-96 w-full rounded-xl" />
				</div>
			</div>
		);
	}

	if (!result) {
		return <div>Data tidak ditemukan</div>;
	}

	return (
		<div className="space-y-8 w-full max-w-350 mx-auto px-1 sm:px-2 pb-12 py-3">
			<DiagnosisEditHeader
				backHref={`/history/${slug}`}
				isPending={isPending}
				onSubmit={handleSubmit}
			/>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				<div>
					<PatientFormCard
						data={{
							name,
							age,
							gender,
							mentor,
							whatsapp,
							province,
							season,
							maritalStatus,
							childrenCount,
							complaint,
							treatment,
						}}
						onChange={handlePatientChange}
					/>

					<AttachmentsEditCard
						tonguePhotoPath={result.patient.tonguePhotoPath}
						attachmentPaths={result.patient.attachmentPaths}
						onTonguePhotoChange={setTonguePhoto}
						onAttachmentsChange={setAttachments}
						renderDeleteAttachmentButton={renderDeleteAttachmentButton}
					/>
				</div>

				<div>
					<DiseasesEditCard
						diseases={diseases}
						selectedDiseases={selectedDiseases}
						onToggleDisease={toggleDisease}
					/>

					{(diseaseFormulas || diseaseDetails) && (
						<RecommendationsEditCard
							diseaseFormulas={diseaseFormulas}
							diseaseDetails={diseaseDetails}
							onChange={handleDiagnosisChange}
						/>
					)}

					<AnalysisEditCard
						categories={categories}
						indications={indications}
						data={{
							mizajCategoryId,
							indicationCategoryId,
							jiwaDominantType,
							mizajCategoryDetails,
							indicationDetails,
						}}
						onChange={handleDiagnosisChange}
					/>
				</div>
			</div>
		</div>
	);
}
