import type { MizajDiagnosisResult } from "../../../../../generated/prisma/client.js";

// Izinkan field snapshot details pada tipe create agar kompatibel
export type CreateMizajDiagnosisResult = Omit<
	MizajDiagnosisResult,
	"id" | "createdAt"
> & {
	mizajCategoryDetails?: string | null;
	indicationCategoryDetails?: string | null;
};

export type UpdateMizajDiagnosisResult = Partial<MizajDiagnosisResult>;
