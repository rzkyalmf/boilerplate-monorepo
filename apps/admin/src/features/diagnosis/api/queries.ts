import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const useTensiFormulas = () => {
	return useQuery({
		queryKey: ["diagnosis", "tensi-formula"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["tensi-formula"].get();

			if (error) {
				throw new Error("Gagal memuat formula tensi");
			}

			return data.data ?? [];
		},
	});
};

export type TensiFormulaItem = NonNullable<
	ReturnType<typeof useTensiFormulas>["data"]
>[number];

export const useIndicationCategories = () => {
	return useQuery({
		queryKey: ["diagnosis", "indication-category"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["indication-category"].get();

			if (error) {
				throw new Error("Gagal memuat data indikasi");
			}

			return data.data ?? [];
		},
	});
};

export type IndicationCategoryItem = NonNullable<
	ReturnType<typeof useIndicationCategories>["data"]
>[number];

export const useMizajCategories = () => {
	return useQuery({
		queryKey: ["diagnosis", "mizaj-category"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["mizaj-category"].get();

			if (error) {
				throw new Error("Gagal memuat kategori mizaj");
			}

			return data.data ?? [];
		},
	});
};

export type MizajCategoryItem = NonNullable<
	ReturnType<typeof useMizajCategories>["data"]
>[number];

export const useDiseases = () => {
	return useQuery({
		queryKey: ["diagnosis", "disease"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.disease.get();

			if (error) {
				throw new Error("Gagal memuat data penyakit");
			}

			return data.data ?? [];
		},
	});
};

export type DiseaseItem = NonNullable<
	ReturnType<typeof useDiseases>["data"]
>[number];

export const useTreatmentFormulas = () => {
	return useQuery({
		queryKey: ["diagnosis", "treatment-formula"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["treatment-formula"].get();

			if (error) {
				throw new Error("Gagal memuat treatment formula");
			}

			return data.data ?? [];
		},
	});
};

export type TreatmentFormulaItem = NonNullable<
	ReturnType<typeof useTreatmentFormulas>["data"]
>[number];

export const useDiagnosisResultsAdmin = (
	page = 1,
	limit = 10,
	search?: string,
	mentorEmail?: string,
) => {
	return useQuery({
		queryKey: ["diagnosis", "results-admin", page, limit, search, mentorEmail],
		queryFn: async () => {
			const { data, error } = await api.api.v1.diagnosis.result.get({
				query: {
					page: String(page),
					limit: String(limit),
					search: search || undefined,
					mentorEmail: mentorEmail || undefined,
				},
			});

			if (error) {
				throw new Error("Gagal memuat hasil diagnosis");
			}

			return data.data ?? [];
		},
		placeholderData: keepPreviousData,
	});
};

export type DiagnosisResultAdminItem = NonNullable<
	ReturnType<typeof useDiagnosisResultsAdmin>["data"]
>[number];

export const useDiagnosisResultDetail = (slug: string) => {
	return useQuery({
		queryKey: ["diagnosis", "result-detail", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1.diagnosis.result({ slug }).get();

			if (error) {
				throw new Error("Gagal memuat detail diagnosis");
			}

			return data.data;
		},
		enabled: !!slug,
	});
};

export type DiagnosisResultDetailData = NonNullable<
	ReturnType<typeof useDiagnosisResultDetail>["data"]
>;

export const useTensiResultsAdmin = () => {
	return useQuery({
		queryKey: ["diagnosis", "tensi-results"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.tensi.result.get();

			if (error) {
				throw new Error("Gagal memuat hasil tensi");
			}

			return data.data ?? [];
		},
	});
};

export type TensiResultItem = NonNullable<
	ReturnType<typeof useTensiResultsAdmin>["data"]
>[number];

export const useTensiResultDetail = (slug: string) => {
	return useQuery({
		queryKey: ["diagnosis", "tensi-result-detail", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1.tensi.result({ slug }).get();

			if (error) {
				throw new Error("Gagal memuat detail hasil tensi");
			}

			return data.data;
		},
		enabled: !!slug,
	});
};

export type TensiResultDetailData = NonNullable<
	ReturnType<typeof useTensiResultDetail>["data"]
>;

export const useMentorNotes = (slug: string) => {
	return useQuery({
		queryKey: ["mentor-notes", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1.diagnosis
				.result({ slug })
				["mentor-notes"].get();

			if (error) {
				throw new Error("Gagal mengambil catatan mentor");
			}

			return data.data;
		},
		enabled: !!slug,
	});
};

export type MentorNoteItem = NonNullable<
	ReturnType<typeof useMentorNotes>["data"]
>[number];

export const useFormulasByFormId = (slug: string) => {
	return useQuery({
		queryKey: ["formulas-by-form", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1["treatment-formula"].byform.get({
				query: {
					formid: slug,
				},
			});

			if (error) {
				throw new Error("Gagal mengambil daftar formula");
			}

			return data.data;
		},
		enabled: !!slug,
	});
};

export type FormulaByFormIdItem = NonNullable<
	ReturnType<typeof useFormulasByFormId>["data"]
>[number];
