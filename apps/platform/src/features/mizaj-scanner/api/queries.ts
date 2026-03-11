import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const useGetFreeMizajCodes = (page = 1, limit = 10) => {
	return useQuery({
		queryKey: ["free-mizaj-codes", page, limit],
		queryFn: async () => {
			const { data, error } = await api.api.v1["free-diagnosis"].codes.get({
				query: {
					page: String(page),
					limit: String(limit),
				},
			});

			if (error) {
				throw new Error("Gagal mengambil daftar kode akses");
			}

			return data;
		},
		placeholderData: keepPreviousData,
	});
};

export const useGetCodeTransactions = (code: string) => {
	return useQuery({
		queryKey: ["code-transactions", code],
		queryFn: async () => {
			const { data, error } = await api.api.v1["point-transactions"]
				.code({
					code,
				})
				.get();

			if (error) {
				throw new Error("Gagal mengambil riwayat transaksi");
			}

			return data.data;
		},
		enabled: !!code,
	});
};

export const useGetHistoryAnalysis = (
	page = 1,
	limit = 10,
	method?: string,
	search?: string,
) => {
	return useQuery({
		queryKey: ["history-analysis", page, limit, method, search],
		queryFn: async () => {
			const { data, error } = await api.api.v1.diagnosis.result.me.get({
				query: {
					page: String(page),
					limit: String(limit),
					method: method || undefined,
					search: search || undefined,
				},
			});

			if (error) {
				throw new Error("Gagal mengambil riwayat analisis");
			}

			// Combine and sort results
			const combined = [...data.data.mizajResults, ...data.data.tensiResults];

			// Sort by newest first
			combined.sort(
				(a, b) =>
					new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
			);

			return combined.map((item) => ({
				...item,
				hasMentorNote: "hasMentorNote" in item ? item.hasMentorNote : false,
			})) as unknown as ((typeof combined)[number] & {
				hasMentorNote: boolean;
				id?: string;
			})[];
		},
		placeholderData: keepPreviousData,
	});
};

export const useGetDiagnosisResult = (slug: string) => {
	return useQuery({
		queryKey: ["diagnosis-result", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1.diagnosis.result({ slug }).get();

			if (error) {
				throw new Error("Gagal mengambil detail diagnosis");
			}

			return data.data;
		},
		enabled: !!slug,
	});
};

export const useTopMizajUsers = (limit = 5) => {
	return useQuery({
		queryKey: ["top-mizaj-users", limit],
		queryFn: async () => {
			const { data, error } = await api.api.v1.diagnosis["top-users"].get({
				query: { limit: String(limit) },
			});

			if (error) {
				throw new Error("Gagal mengambil top pengguna");
			}

			return data.data ?? [];
		},
	});
};

export const useGetMizajCategories = () => {
	return useQuery({
		queryKey: ["mizaj-categories"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["mizaj-category"].get();

			if (error) {
				throw new Error("Gagal mengambil kategori mizaj");
			}

			return data?.data;
		},
	});
};

export const useGetIndicationCategories = () => {
	return useQuery({
		queryKey: ["indication-categories"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["indication-category"].get();

			if (error) {
				throw new Error("Gagal mengambil kategori indikasi");
			}

			return data?.data;
		},
	});
};

export const useGetDiseases = () => {
	return useQuery({
		queryKey: ["diseases"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.disease.get();

			if (error) {
				throw new Error("Gagal mengambil daftar penyakit");
			}

			return data?.data;
		},
	});
};

export const useGetFormulasByFormId = (slug: string) => {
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

export const useGetMentorNotes = (slug: string) => {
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

export type HistoryAnalysisData = NonNullable<
	ReturnType<typeof useGetHistoryAnalysis>["data"]
>[number];

export type PointTransactionData = NonNullable<
	ReturnType<typeof useGetCodeTransactions>["data"]
>[number];

export type FreeMizajCodeData = NonNullable<
	ReturnType<typeof useGetFreeMizajCodes>["data"]
>["data"][number];

export type DiagnosisResultDetailData = NonNullable<
	ReturnType<typeof useGetDiagnosisResult>["data"]
>;

export type DiseaseData = NonNullable<
	ReturnType<typeof useGetDiseases>["data"]
>[number];

export type CategoryData = NonNullable<
	ReturnType<typeof useGetMizajCategories>["data"]
>[number];

export type IndicationData = NonNullable<
	ReturnType<typeof useGetIndicationCategories>["data"]
>[number];

export type FormulaData = NonNullable<
	ReturnType<typeof useGetFormulasByFormId>["data"]
>[number];

export type MentorNoteData = NonNullable<
	ReturnType<typeof useGetMentorNotes>["data"]
>[number];

export type TopUser = NonNullable<
	ReturnType<typeof useTopMizajUsers>["data"]
>[number];
