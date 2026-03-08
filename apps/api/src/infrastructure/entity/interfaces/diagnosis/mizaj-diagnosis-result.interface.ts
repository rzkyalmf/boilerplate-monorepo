import type {
	DiagnosisForm,
	Disease,
	IndicationCategory,
	MentorNote,
	MizajCategory,
	MizajDiagnosisResult,
} from "../../../../../generated/prisma/client.js";
import type {
	CreateMizajDiagnosisResult,
	UpdateMizajDiagnosisResult,
} from "../../types/diagnosis/mizaj-diagnosis-result.type.js";

// Tipe untuk hasil dengan relasi yang di-include
type MizajDiagnosisResultWithRelations = MizajDiagnosisResult & {
	form: DiagnosisForm & { diseases: Disease[] };
	mizajCategory: MizajCategory;
	indicationCategory: IndicationCategory;
	mentorNotes?: Pick<MentorNote, "id">[];
};

export interface IMizajDiagnosisResult {
	create: (data: CreateMizajDiagnosisResult) => Promise<MizajDiagnosisResult>;
	update: (
		id: string,
		data: UpdateMizajDiagnosisResult,
	) => Promise<MizajDiagnosisResult>;
	updateByFormId: (
		slug: string,
		data: UpdateMizajDiagnosisResult,
	) => Promise<MizajDiagnosisResult>;
	getBySlug: (
		slug: string,
	) => Promise<MizajDiagnosisResultWithRelations | null>;
	getAll: () => Promise<MizajDiagnosisResultWithRelations[]>;
	getAllPaginated: (
		skip: number,
		take: number,
		search?: string,
		mentorId?: string,
	) => Promise<MizajDiagnosisResultWithRelations[]>;
	// Tambahan: ambil semua hasil diagnosis mizaj berdasarkan userId (melalui relasi form.userId)
	getAllByUserId: (
		userId: string,
	) => Promise<MizajDiagnosisResultWithRelations[]>;
	// Paginated: ambil hasil diagnosis mizaj berdasarkan userId dengan skip/take
	getAllByUserIdPaginated: (
		userId: string,
		skip: number,
		take: number,
		method?: string,
		search?: string,
	) => Promise<MizajDiagnosisResultWithRelations[]>;
}
