import type {
	DiagnosisForm,
	GenderCategory,
} from "../../../../../generated/prisma/client.js";

// Definisikan eksplisit agar kompilasi mengenali field tambahan
export type CreateDiagnosisForm = {
	name: string;
	age: number;
	gender: GenderCategory;
	mentor?: string | null;
	mentorWhatsapp?: string | null;
	whatsapp?: string | null;
	complaint?: string | null;
	treatment?: string | null;
	season?: string | null;
	province?: string | null;
	maritalStatus?: string | null;
	childrenCount?: number | null;
	tonguePhotoPath?: string | null;
	attachmentPaths?: string[];
	userId: string;
};

export type UpdateDiagnosisForm = Partial<DiagnosisForm>;
