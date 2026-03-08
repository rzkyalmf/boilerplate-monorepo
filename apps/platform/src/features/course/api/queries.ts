import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

// 1. Get All Class Access
export const useClassAccess = () => {
	return useQuery({
		queryKey: ["class-access"],
		queryFn: async () => {
			const { data, error } =
				await api.api.v1["premium-class-access"].user.get();

			if (error) {
				throw new Error("Unauthenticated");
			}

			return data.data;
		},
		retry: false,
	});
};

export const usePremiumClasses = () => {
	return useQuery({
		queryKey: ["premium-classes"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["premium-class"].get();

			if (error) {
				throw new Error("Gagal mengambil daftar kelas");
			}

			return data.data;
		},
	});
};

export const useBatchPremiumClassesByClassId = (premiumClassId: string) => {
	return useQuery({
		queryKey: ["batch-premium-class", premiumClassId],
		queryFn: async () => {
			const { data, error } = await api.api.v1["batch-premium-class"].get({
				query: {
					premiumClassId,
				},
			});

			if (error) {
				throw new Error("Gagal mengambil batch kelas");
			}

			return data.data;
		},
		enabled: !!premiumClassId,
	});
};

// 2. Get One Premium Class (Detail)
export const usePremiumClass = (slug: string) => {
	return useQuery({
		queryKey: ["premium-class", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1["premium-class"]({
				idOrSlug: slug,
			}).get();

			if (error) {
				console.error("Error fetching premium class:", error);
				throw new Error("Gagal mengambil detail kelas");
			}

			return data.data;
		},
		enabled: !!slug,
	});
};

// 3. Get Chapters by Class Slug
export const useChapters = (slug: string) => {
	return useQuery({
		queryKey: ["chapters", slug],
		queryFn: async () => {
			const { data, error } = await api.api.v1.chapter.class({ slug }).get();

			if (error) {
				throw new Error("Gagal mengambil materi kelas");
			}

			return data.data;
		},
		enabled: !!slug,
	});
};

// 4. Get User Ranking by Class ID
export const useUserRanking = (classId: string) => {
	return useQuery({
		queryKey: ["user-ranking", classId],
		queryFn: async () => {
			const { data, error } = await api.api.v1["user-ranking"].get({
				query: { classId },
			});

			if (error) {
				throw new Error("Gagal mengambil data peringkat");
			}

			return data.data;
		},
		enabled: !!classId,
	});
};

// 5. Get QnA Threads by Class ID
export const useQnaThreads = (premiumClassId: string) => {
	return useQuery({
		queryKey: ["qna-threads", premiumClassId],
		queryFn: async () => {
			const { data, error } = await api.api.v1.qna
				.threads({ premiumClassId })
				.get();

			if (error) {
				throw new Error("Gagal mengambil diskusi QnA");
			}

			return data.data;
		},
		enabled: !!premiumClassId,
	});
};

// 6. Get One Lesson
export const useLesson = (slug: string) => {
	return useQuery({
		queryKey: ["lesson", slug],
		queryFn: async () => {
			// @ts-expect-error - Eden Treaty dynamic path syntax
			const { data, error } = await api.api.v1.lesson({ slug }).get();

			if (error) {
				throw new Error("Gagal mengambil data pelajaran");
			}

			return data.data;
		},
		enabled: !!slug,
		placeholderData: keepPreviousData,
	});
};

// 7. Get Lesson Progress
export const useLessonProgress = (lessonId: string) => {
	return useQuery({
		queryKey: ["lesson-progress", lessonId],
		queryFn: async () => {
			const { data, error } = await api.api.v1["lesson-progress"]({
				lessonId,
			}).get();

			if (error) {
				throw new Error("Gagal mengambil progress pelajaran");
			}

			return data.data;
		},
		enabled: !!lessonId,
	});
};

export const useExamByChapterSlug = (chapterSlug: string) => {
	return useQuery({
		queryKey: ["exam", chapterSlug],
		queryFn: async () => {
			const { data, error } = await api.api.v1.exam({ chapterSlug }).get();

			if (error) {
				throw new Error("Gagal mengambil data ujian");
			}

			return data.data;
		},
		enabled: !!chapterSlug,
	});
};

export const useExamQuestions = (examId: string, enabled = true) => {
	return useQuery({
		queryKey: ["exam-questions", examId],
		queryFn: async () => {
			const { data, error } = await api.api.v1.question.get({
				query: { examId },
			});

			if (error) {
				throw new Error("Gagal mengambil pertanyaan ujian");
			}

			return data.data ?? [];
		},
		enabled: !!examId && enabled,
	});
};

export const useExamSubmission = (examId: string) => {
	return useQuery({
		queryKey: ["exam-submission", examId],
		queryFn: async () => {
			const { data, error } = await api.api.v1["exam-submission"]({
				examId,
			}).get();

			if (error) {
				const status = (error as { status?: number }).status;
				if (status === 404) {
					return null;
				}
				throw new Error("Gagal mengambil data submission ujian");
			}

			return data.data;
		},
		enabled: !!examId,
	});
};

export type ClassAccessData = NonNullable<
	ReturnType<typeof useClassAccess>["data"]
>;

export type PremiumClassSummary = NonNullable<
	ReturnType<typeof usePremiumClasses>["data"]
>[number];

export type BatchPremiumClassDetail = NonNullable<
	ReturnType<typeof useBatchPremiumClassesByClassId>["data"]
>[number];

export type PremiumClassDetail = NonNullable<
	ReturnType<typeof usePremiumClass>["data"]
>;

export type ChapterDetail = NonNullable<
	ReturnType<typeof useChapters>["data"]
>[number];

export type UserRanking = NonNullable<
	ReturnType<typeof useUserRanking>["data"]
>[number];

export type QnaThread = NonNullable<
	ReturnType<typeof useQnaThreads>["data"]
>[number];

export type LessonDetail = NonNullable<ReturnType<typeof useLesson>["data"]>;

export type LessonProgressDetail = NonNullable<
	ReturnType<typeof useLessonProgress>["data"]
>;

export type ExamDetail = NonNullable<
	ReturnType<typeof useExamByChapterSlug>["data"]
>;

export type ExamQuestion = NonNullable<
	ReturnType<typeof useExamQuestions>["data"]
>[number];

export type ExamSubmission = NonNullable<
	ReturnType<typeof useExamSubmission>["data"]
>;
