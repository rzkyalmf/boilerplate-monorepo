import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const useDiagnosisMe = () => {
	return useQuery({
		queryKey: ["diagnosis-me"],
		queryFn: async () => {
			const { data, error } =
				await api.api.v1.public["free-diagnosis"].me.get();
			if (error) throw new Error("Sesi tidak valid");
			return data;
		},
		retry: false,
	});
};

export const useGetQuestions = () => {
	return useQuery({
		queryKey: ["questions"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.public.diagnosis.get();
			if (error) throw new Error("Gagal mengambil daftar pertanyaan");
			return data?.data || [];
		},
	});
};

export const useGetDiagnosisResult = (slug: string) => {
	return useQuery({
		queryKey: ["diagnosis-result", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1.public.diagnosis
				.result({ slug })
				.get();
			if (error) throw new Error("Hasil diagnosis tidak ditemukan");
			return data.data;
		},
		enabled: !!slug,
		refetchOnWindowFocus: false,
	});
};

export const useGetDiseases = () => {
	return useQuery({
		queryKey: ["diseases"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.disease.get();
			if (error) throw new Error("Gagal mengambil daftar penyakit");
			return data?.data;
		},
	});
};

export type MizajResultSummary = NonNullable<
	ReturnType<typeof useGetDiagnosisResult>["data"]
>;

export type PatientInfo = MizajResultSummary["patient"];

export type QuestionData = NonNullable<
	ReturnType<typeof useGetQuestions>["data"]
>[number];

export type DiseaseData = NonNullable<
	ReturnType<typeof useGetDiseases>["data"]
>[number];
