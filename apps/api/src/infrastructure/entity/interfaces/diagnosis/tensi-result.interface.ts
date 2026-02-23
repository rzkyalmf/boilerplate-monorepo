import type {
	DiagnosisForm,
	TensiFormula,
	TensiResult,
} from "../../../../../generated/prisma/client.js";
import type { CreateTensiResult } from "../../types/diagnosis/tensi-result.type.js";

// Tipe untuk TensiResult dengan relasi
type TensiResultWithRelations = TensiResult & {
	formula: TensiFormula;
	form: DiagnosisForm;
};

export interface ITensiResult {
	create: (data: CreateTensiResult) => Promise<TensiResult>;
	getBySlug: (slug: string) => Promise<TensiResultWithRelations | null>;
	getAll: () => Promise<TensiResultWithRelations[]>;
	// Tambahan: ambil semua hasil tensi berdasarkan userId (melalui relasi form.userId)
	getAllByUserId: (userId: string) => Promise<TensiResultWithRelations[]>;
	// Paginated: ambil hasil tensi berdasarkan userId dengan skip/take
	getAllByUserIdPaginated: (
		userId: string,
		skip: number,
		take: number,
		search?: string,
	) => Promise<TensiResultWithRelations[]>;
}
