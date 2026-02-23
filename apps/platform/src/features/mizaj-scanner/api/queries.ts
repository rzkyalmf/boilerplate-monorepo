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
