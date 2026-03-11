import type {
	DiagnosisForm,
	Disease,
} from "../../../../../generated/prisma/client.js";
import type {
	CreateDiagnosisForm,
	UpdateDiagnosisForm,
} from "../../types/diagnosis/diagnosis-form.type.js";

export interface IDiagnosisForm {
	create: (data: CreateDiagnosisForm) => Promise<DiagnosisForm>;
	update: (formId: string, data: UpdateDiagnosisForm) => Promise<DiagnosisForm>;
	attachDiseases: (formId: string, diseaseIds: string[]) => Promise<void>;
	setDiseases: (formId: string, diseaseIds: string[]) => Promise<void>;
	// Ambil satu form beserta relasi diseases-nya
	getOneWithDiseases: (
		formId: string,
	) => Promise<(DiagnosisForm & { diseases: Disease[] }) | null>;
	getTopUsersByPatientCount: (
		limit: number,
	) => Promise<Array<{ name: string | null; count: number }>>;
	countByUserId: (userId: string) => Promise<number>;
	countAll: () => Promise<number>;
	removeFilePathReferencesByUser: (
		userId: string,
		path: string,
	) => Promise<boolean>;
}
