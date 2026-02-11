import type { NonMedicalIndicationType } from "../../../../../generated/prisma/client.js";

// Type untuk mengupdate IndicationCategory
export type UpdateIndicationCategory = Partial<{
	type: NonMedicalIndicationType;
	details: string | null;
}>;
