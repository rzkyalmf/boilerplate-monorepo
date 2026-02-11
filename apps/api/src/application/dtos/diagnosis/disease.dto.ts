import type { Disease } from "../../../../generated/prisma/client.js";

export class DiseaseDTO {
	private disease: Disease;

	constructor(disease: Disease) {
		this.disease = disease;
	}

	forApiResponse() {
		return {
			id: this.disease.id,
			name: this.disease.name,
		};
	}

	forList() {
		return this.forApiResponse();
	}

	static forListMany(diseases: Disease[]) {
		return diseases.map((d) => new DiseaseDTO(d).forList());
	}

	// Format list dengan total pasien (jumlah form yang terkait disease)
	static forListManyWithPatientCount(
		items: {
			id: string;
			name: string;
			formCount: number;
			formulaCount?: number;
		}[],
	) {
		return items.map((item) => ({
			id: item.id,
			name: item.name,
			totalPatients: item.formCount,
			totalFormulas: item.formulaCount ?? 0,
		}));
	}
}
