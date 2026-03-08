import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const usePremiumClasses = () => {
	return useQuery({
		queryKey: ["premium-classes"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["premium-class"].get();

			if (error) {
				throw new Error("Gagal memuat daftar kelas");
			}

			return data.data;
		},
	});
};

export const usePremiumClass = (idOrSlug: string) => {
	return useQuery({
		queryKey: ["premium-class", idOrSlug],
		queryFn: async () => {
			const { data, error } = await api.api.v1["premium-class"]({
				idOrSlug,
			}).get();

			if (error) {
				throw new Error("Gagal memuat detail kelas");
			}

			return data.data;
		},
		enabled: !!idOrSlug,
	});
};

export const useChaptersByClassId = (premiumClassId: string) => {
	return useQuery({
		queryKey: ["chapters", premiumClassId],
		queryFn: async () => {
			const { data, error } = await api.api.v1.chapter.get({
				query: { premiumClassId },
			});

			if (error) {
				throw new Error("Gagal memuat daftar chapter");
			}

			return data.data ?? [];
		},
		enabled: !!premiumClassId,
	});
};

export const useBatchesByClassId = (premiumClassId: string) => {
	return useQuery({
		queryKey: ["batches", premiumClassId],
		queryFn: async () => {
			const { data, error } = await api.api.v1["batch-premium-class"].get({
				query: { premiumClassId },
			});

			if (error) {
				throw new Error("Gagal memuat daftar batch");
			}

			return data.data ?? [];
		},
		enabled: !!premiumClassId,
	});
};

export const useChapter = (id: string) => {
	return useQuery({
		queryKey: ["chapter", id],
		queryFn: async () => {
			const { data, error } = await api.api.v1.chapter({ id }).get();

			if (error) {
				throw new Error("Gagal memuat detail chapter");
			}

			return data.data;
		},
		enabled: !!id,
	});
};

export const useLessonsByChapterId = (chapterId: string) => {
	return useQuery({
		queryKey: ["lessons", chapterId],
		queryFn: async () => {
			const { data, error } = await api.api.v1.lesson.get({
				query: { chapterId },
			});

			if (error) {
				throw new Error("Gagal memuat daftar pelajaran");
			}

			return data.data ?? [];
		},
		enabled: !!chapterId,
	});
};

export const useQuestionsByExamId = (examId: string) => {
	return useQuery({
		queryKey: ["questions", examId],
		queryFn: async () => {
			const { data, error } = await api.api.v1.question.get({
				query: { examId },
			});

			if (error) {
				throw new Error("Gagal memuat daftar soal");
			}

			return data.data ?? [];
		},
		enabled: !!examId,
	});
};

export const useTransactionsByBatchPremiumClassId = (
	batchPremiumClassId: string,
) => {
	return useQuery({
		queryKey: ["transactions", batchPremiumClassId],
		queryFn: async () => {
			const { data, error } = await api.api.v1[
				"transactions-premium-class"
			].get({
				query: { batchPremiumClassId },
			});

			if (error) {
				throw new Error("Gagal memuat transaksi batch");
			}

			return data.data ?? [];
		},
		enabled: !!batchPremiumClassId,
	});
};

export type PremiumClassListItem = NonNullable<
	ReturnType<typeof usePremiumClasses>["data"]
>[number];

export type PremiumClassDetail = NonNullable<
	ReturnType<typeof usePremiumClass>["data"]
>;

export type ChapterListItem = NonNullable<
	ReturnType<typeof useChaptersByClassId>["data"]
>[number];

export type BatchListItem = NonNullable<
	ReturnType<typeof useBatchesByClassId>["data"]
>[number];

export type ChapterDetail = NonNullable<ReturnType<typeof useChapter>["data"]>;

export type LessonListItem = NonNullable<
	ReturnType<typeof useLessonsByChapterId>["data"]
>[number];

export type QuestionListItem = NonNullable<
	ReturnType<typeof useQuestionsByExamId>["data"]
>[number];

export type TransactionAdminItem = NonNullable<
	ReturnType<typeof useTransactionsByBatchPremiumClassId>["data"]
>[number];
