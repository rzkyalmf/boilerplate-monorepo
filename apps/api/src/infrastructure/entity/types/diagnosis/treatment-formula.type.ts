export type CreateTreatmentFormula = {
	name: string;
	description?: string | null;
	diseaseIds?: string[]; // daftar disease yang akan dihubungkan saat create
};

export type UpdateTreatmentFormula = {
	name?: string;
	description?: string | null;
	diseaseIds?: string[]; // jika diisi, akan menggantikan relasi (set)
};
