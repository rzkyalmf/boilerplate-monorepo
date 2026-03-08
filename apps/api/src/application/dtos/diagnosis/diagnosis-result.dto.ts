import type {
	DiagnosisForm,
	Disease,
	IndicationCategory,
	MentorNote,
	MizajCategory,
	MizajDiagnosisResult,
} from "../../../../generated/prisma/client.js";

// Tipe untuk hasil diagnosis dengan relasi yang di-include
type DiagnosisResultWithRelations = MizajDiagnosisResult & {
	// Snapshot details yang disimpan di MizajDiagnosisResult (optional untuk kompatibilitas lama)
	mizajCategoryDetails?: string | null;
	indicationCategoryDetails?: string | null;
	form: (DiagnosisForm & { diseases: Disease[] }) & {
		mentorWhatsapp?: string | null;
	};
	mizajCategory: MizajCategory;
	indicationCategory: IndicationCategory;
	mentorNotes?: Pick<MentorNote, "id">[];
};

export class DiagnosisResultDTO {
	private result: DiagnosisResultWithRelations;

	constructor(result: DiagnosisResultWithRelations) {
		this.result = result;
	}

	/**
	 * Format untuk list hasil diagnosis (tanpa jawaban)
	 */
	forList() {
		return {
			slug: this.result.slug,
			method: this.result.method,
			createdAt: this.result.createdAt,
			mentorId: this.result.form.userId,

			// Informasi form diagnosis
			form: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				mentor: this.result.form.mentor,
				mentorWhatsapp: this.result.form.mentorWhatsapp ?? null,
				complaint: this.result.form.complaint,
				treatment: this.result.form.treatment,
				whatsapp: this.result.form.whatsapp,
				season: this.result.form.season,
				province: this.result.form.province,
				maritalStatus: this.result.form.maritalStatus,
				childrenCount: this.result.form.childrenCount,
				tonguePhotoPath: this.result.form.tonguePhotoPath,
				attachmentPaths: this.result.form.attachmentPaths,
				diseases: (this.result.form.diseases ?? []).map((d) => d.name),
			},

			// Hasil diagnosis mizaj
			mizajResult: {
				category: {
					id: this.result.mizajCategory.id,
					type: this.result.mizajCategory.type,
					details: this.result.mizajCategoryDetails,
				},
				jiwaDominantType: this.result.jiwaDominantType,
			},

			// Indikasi/rekomendasi
			indication: {
				id: this.result.indicationCategory.id,
				type: this.result.indicationCategory.type,
				details: this.result.indicationCategoryDetails,
			},
		};
	}

	/**
	 * Format minimal sesuai kebutuhan aggregate:
	 * { slug, method, createdAt, form: { name, age, gender } }
	 */
	forMinimal() {
		return {
			slug: this.result.slug,
			method: this.result.method,
			createdAt: this.result.createdAt,
			hasMentorNote: (this.result.mentorNotes?.length ?? 0) > 0,
			form: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				complaint: this.result.form.complaint,
				treatment: this.result.form.treatment,
				whatsapp: this.result.form.whatsapp,
				season: this.result.form.season,
				province: this.result.form.province,
				maritalStatus: this.result.form.maritalStatus,
				childrenCount: this.result.form.childrenCount,
				tonguePhotoPath: this.result.form.tonguePhotoPath,
				attachmentPaths: this.result.form.attachmentPaths,
				diseases: (this.result.form.diseases ?? []).map((d) => d.name),
			},
		};
	}

	/**
	 * Format untuk list banyak hasil diagnosis
	 */
	static forListMany(results: DiagnosisResultWithRelations[]) {
		return results.map((result) => new DiagnosisResultDTO(result).forList());
	}

	/**
	 * Format minimal untuk list banyak hasil diagnosis
	 */
	static forMinimalListMany(results: DiagnosisResultWithRelations[]) {
		return results.map((result) => new DiagnosisResultDTO(result).forMinimal());
	}

	/**
	 * Format untuk response API yang akan dikonsumsi frontend
	 */
	forApiResponse() {
		return {
			slug: this.result.slug,
			method: this.result.method,
			createdAt: this.result.createdAt,

			// Informasi form diagnosis
			form: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				mentor: this.result.form.mentor,
				mentorWhatsapp: this.result.form.mentorWhatsapp ?? null,
				complaint: this.result.form.complaint,
				treatment: this.result.form.treatment,
				whatsapp: this.result.form.whatsapp,
				season: this.result.form.season,
				province: this.result.form.province,
				maritalStatus: this.result.form.maritalStatus,
				childrenCount: this.result.form.childrenCount,
				tonguePhotoPath: this.result.form.tonguePhotoPath,
				attachmentPaths: this.result.form.attachmentPaths,
				diseases: (this.result.form.diseases ?? []).map((d) => d.name),
			},

			// Hasil diagnosis mizaj
			mizajResult: {
				category: {
					id: this.result.mizajCategory.id,
					type: this.result.mizajCategory.type,
					details: this.result.mizajCategoryDetails,
				},
				jiwaDominantType: this.result.jiwaDominantType,
			},

			// Indikasi/rekomendasi
			indication: {
				id: this.result.indicationCategory.id,
				type: this.result.indicationCategory.type,
				details: this.result.indicationCategoryDetails,
			},

			// Snapshot formulasi penyakit pada hasil diagnosis
			diseaseFormulas:
				(this.result as MizajDiagnosisResult).diseaseFormulas ?? null,
			diseaseDetails:
				(this.result as MizajDiagnosisResult).diseaseDetails ?? null,
		};
	}

	/**
	 * Format ringkas untuk list/summary
	 */
	forSummary() {
		return {
			slug: this.result.slug,
			method: this.result.method,
			createdAt: this.result.createdAt,
			patientName: this.result.form.name,
			mizajType: this.result.mizajCategory.type,
			jiwaDominantType: this.result.jiwaDominantType,
			indicationType: this.result.indicationCategory.type,
		};
	}

	/**
	 * Format untuk detail hasil diagnosis (tanpa jawaban)
	 */
	forDetailResult() {
		return {
			slug: this.result.slug,
			method: this.result.method,
			createdAt: this.result.createdAt,
			mentorId: this.result.form.userId,

			patient: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				mentor: this.result.form.mentor,
				mentorWhatsapp: this.result.form.mentorWhatsapp ?? null,
				complaint: this.result.form.complaint,
				treatment: this.result.form.treatment,
				whatsapp: this.result.form.whatsapp,
				season: this.result.form.season,
				province: this.result.form.province,
				maritalStatus: this.result.form.maritalStatus,
				childrenCount: this.result.form.childrenCount,
				tonguePhotoPath: this.result.form.tonguePhotoPath,
				attachmentPaths: this.result.form.attachmentPaths,
				diseases: (this.result.form.diseases ?? []).map((d) => d.name),
			},

			diagnosis: {
				mizajCategory: {
					type: this.result.mizajCategory.type,
					details: this.result.mizajCategoryDetails,
				},
				jiwaDominantType: this.result.jiwaDominantType,
				indication: {
					type: this.result.indicationCategory.type,
					details: this.result.indicationCategoryDetails,
				},
				// Snapshot formulasi penyakit
				diseaseFormulas:
					(this.result as MizajDiagnosisResult).diseaseFormulas ?? null,
				diseaseDetails:
					(this.result as MizajDiagnosisResult).diseaseDetails ?? null,
			},
		};
	}
}
