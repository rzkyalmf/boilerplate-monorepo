import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { api } from "@/utils/api";

export const useCreateQnaThread = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			premiumClassId,
			content,
			files,
		}: {
			premiumClassId: string;
			content: string;
			files?: FileList | null;
		}) => {
			const attachmentList =
				files && files.length > 0 ? Array.from(files) : undefined;

			const attachments =
				attachmentList && attachmentList.length === 1
					? attachmentList[0]
					: attachmentList;

			const { data, error } = await api.api.v1.qna.thread.post({
				premiumClassId,
				content,
				attachments: attachments ?? undefined,
			});

			if (error) {
				throw new Error(
					error.value ? String(error.value) : "Gagal membuat pertanyaan",
				);
			}

			return data;
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["qna-threads", variables.premiumClassId],
			});
			toast.success("Pertanyaan berhasil dibuat");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateQnaAnswer = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			threadId,
			content,
			files,
		}: {
			threadId: string;
			content: string;
			files?: FileList | null;
		}) => {
			const attachmentList =
				files && files.length > 0 ? Array.from(files) : undefined;

			const attachments =
				attachmentList && attachmentList.length === 1
					? attachmentList[0]
					: attachmentList;

			const { data, error } = await api.api.v1.qna.answer.post({
				threadId,
				content,
				attachments: attachments ?? undefined,
			});

			if (error) {
				throw new Error(
					error.value ? String(error.value) : "Gagal mengirim jawaban",
				);
			}

			return data;
		},
		onSuccess: (_, _variables) => {
			// Invalidate the specific thread to update answers
			// We might need to invalidate the threads list too if it shows answer counts
			queryClient.invalidateQueries({
				queryKey: ["qna-threads"], // Broad invalidation to be safe
			});
			toast.success("Jawaban berhasil dikirim");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleLessonWatched = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ lessonId }: { lessonId: string }) => {
			const { data, error } = await api.api.v1["lesson-progress"]({
				lessonId,
			}).toggle.post();

			if (error) {
				throw new Error("Gagal memperbarui status pelajaran");
			}

			return data;
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["lesson-progress", variables.lessonId],
			});
			// Also invalidate chapters to update the sidebar checkmarks
			queryClient.invalidateQueries({
				queryKey: ["chapters"],
			});
			toast.success("Status pelajaran diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useSubmitExam = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			examId,
			answers,
		}: {
			examId: string;
			answers: Array<{ questionId: string; choiceId: string }>;
		}) => {
			const { data, error } = await api.api.v1["exam-submission"].post({
				examId,
				answers,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					(error.value ? String(error.value) : undefined);
				throw new Error(message ?? "Gagal mengirim jawaban ujian");
			}

			return data.data;
		},
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["exam-submission", variables.examId],
			});
			toast.success("Hasil ujian berhasil dikirim");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useRequestPremiumClassAccess = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			email,
			batchPremiumClassId,
			paymentPlan,
			installmentMonths,
		}: {
			email: string;
			batchPremiumClassId: string;
			paymentPlan: "FULL" | "INSTALLMENT";
			installmentMonths?: number;
		}) => {
			const { data, error } = await api.api.v1["transactions-premium-class"][
				"admin-create-by-email"
			].post({
				email,
				batchPremiumClassId,
				paymentPlan,
				installmentMonths,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					(error.value ? String(error.value) : undefined);
				throw new Error(message ?? "Gagal mengajukan permintaan akses");
			}

			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["class-access"],
			});
			toast.success("Permintaan akses berhasil dikirim");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
