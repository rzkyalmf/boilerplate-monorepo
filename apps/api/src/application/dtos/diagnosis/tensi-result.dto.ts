import type {
	DiagnosisForm,
	TensiFormula,
	TensiResult,
} from "../../../../generated/prisma/client.js";

// Tipe untuk hasil tensi dengan relasi yang di-include
type TensiResultWithRelations = TensiResult & {
	formula: TensiFormula;
	form: DiagnosisForm & { mentorWhatsapp?: string | null };
};

export class TensiResultDTO {
	private result: TensiResultWithRelations;

	constructor(result: TensiResultWithRelations) {
		this.result = result;
	}

	/**
	 * Format untuk list hasil tensi
	 */
	forList() {
		return {
			slug: this.result.slug,
			createdAt: this.result.createdAt,

			// Informasi form diagnosis
			form: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				mentor: this.result.form.mentor,
				mentorWhatsapp: this.result.form.mentorWhatsapp ?? null,
				complaint: this.result.form.complaint,
			},

			// Data pengukuran tensi
			measurements: {
				sistolik: this.result.sistolik,
				diastolik: this.result.diastolik,
				heartRate: this.result.heartRate,
				oxygenSaturation: this.result.oxygenSaturation,
			},

			// Hasil formula yang cocok
			formula: {
				id: this.result.formula.id,
				name: this.result.formula.name,
			},
		};
	}

	/**
	 * Format minimal sesuai kebutuhan aggregate:
	 * { slug, method, createdAt, form: { name, age, gender } }
	 * Note: TensiResult tidak memiliki field 'method' di schema, kita set konstanta "TENSI"
	 */
	forMinimal() {
		return {
			slug: this.result.slug,
			method: "TENSI",
			createdAt: this.result.createdAt,
			form: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				complaint: this.result.form.complaint,
			},
		};
	}

	/**
	 * Format untuk list banyak hasil tensi
	 */
	static forListMany(results: TensiResultWithRelations[]) {
		return results.map((result) => new TensiResultDTO(result).forList());
	}

	/**
	 * Format minimal untuk list banyak hasil tensi
	 */
	static forMinimalListMany(results: TensiResultWithRelations[]) {
		return results.map((result) => new TensiResultDTO(result).forMinimal());
	}

	/**
	 * Format untuk response API yang akan dikonsumsi frontend
	 */
	forApiResponse() {
		return {
			slug: this.result.slug,
			createdAt: this.result.createdAt,

			// Informasi form diagnosis
			form: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				mentor: this.result.form.mentor,
				mentorWhatsapp: this.result.form.mentorWhatsapp ?? null,
				complaint: this.result.form.complaint,
			},

			// Data pengukuran tensi
			measurements: {
				sistolik: this.result.sistolik,
				diastolik: this.result.diastolik,
				heartRate: this.result.heartRate,
				oxygenSaturation: this.result.oxygenSaturation,
			},

			// Hasil formula yang cocok
			formula: {
				id: this.result.formula.id,
				name: this.result.formula.name,
				description: this.result.formula.description,
				ageCategory: this.result.formula.ageCategory,
			},
		};
	}

	/**
	 * Format ringkas untuk list/summary
	 */
	forSummary() {
		return {
			slug: this.result.slug,
			createdAt: this.result.createdAt,
			patientName: this.result.form.name,
			age: this.result.form.age,
			ageCategory: this.result.form.ageCategory,
			formulaName: this.result.formula.name,
			sistolik: this.result.sistolik,
			diastolik: this.result.diastolik,
			heartRate: this.result.heartRate,
			oxygenSaturation: this.result.oxygenSaturation,
		};
	}

	/**
	 * Format untuk detail hasil tensi
	 */
	forDetailResult() {
		return {
			slug: this.result.slug,
			createdAt: this.result.createdAt,

			patient: {
				name: this.result.form.name,
				age: this.result.form.age,
				gender: this.result.form.gender,
				mentor: this.result.form.mentor,
				mentorWhatsapp: this.result.form.mentorWhatsapp ?? null,
				complaint: this.result.form.complaint,
			},

			measurements: {
				sistolik: this.result.sistolik,
				diastolik: this.result.diastolik,
				heartRate: this.result.heartRate,
				oxygenSaturation: this.result.oxygenSaturation,
			},

			diagnosis: {
				formula: {
					name: this.result.formula.name,
					description: this.result.formula.description,
					ageCategory: this.result.formula.ageCategory,
				},
			},
		};
	}
}
