import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api } from "@/utils/api";

type CreatePremiumClassPayload = {
	title: string;
	level: "Basic" | "Medium" | "Advance";
	price: number;
	isInstallmentAvailable: boolean;
	installmentPerMonth: number;
	installmentMonths: number;
};

type UpdatePremiumClassPayload = {
	id: string;
	title: string;
	level?: "Basic" | "Medium" | "Advance";
	typeClass: "INTENSIF" | "PRAKTIKUM" | "TAMBAHAN";
	price: number;
	isInstallmentAvailable: boolean;
	installmentPerMonth: number;
	installmentMonths: number;
};

export const useCreatePremiumClass = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["premium-classes", "create"],
		mutationFn: async (payload: CreatePremiumClassPayload) => {
			const { error } = await api.api.v1["premium-class"].post(payload);

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambahkan kelas";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["premium-classes"] });
			toast.success("Kelas berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdatePremiumClass = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["premium-classes", "update"],
		mutationFn: async (payload: UpdatePremiumClassPayload) => {
			const { id, ...body } = payload;
			const { error } = await api.api.v1["premium-class"]({
				idOrSlug: id,
			}).patch(body);

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui kelas";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["premium-classes"] });
			toast.success("Kelas berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeletePremiumClass = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["premium-classes", "delete"],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1["premium-class"]({
				idOrSlug: id,
			}).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus kelas";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["premium-classes"] });
			toast.success("Kelas berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateChapter = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["chapters", "create", premiumClassId],
		mutationFn: async () => {
			const { error } = await api.api.v1.chapter.post({ premiumClassId });

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambahkan chapter";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["chapters", premiumClassId] });
			toast.success("Chapter berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateChapter = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["chapters", "update", premiumClassId],
		mutationFn: async (payload: {
			id: string;
			title: string;
			index: number;
		}) => {
			const { id, title, index } = payload;
			const { error } = await api.api.v1.chapter({ id }).patch({
				title,
				index,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui chapter";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["chapters", premiumClassId] });
			toast.success("Chapter berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteChapter = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["chapters", "delete", premiumClassId],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1.chapter({ id }).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus chapter";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["chapters", premiumClassId] });
			toast.success("Chapter berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateBatch = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["batches", "create", premiumClassId],
		mutationFn: async () => {
			const { error } = await api.api.v1.batch.post({ premiumClassId });

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambahkan batch";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["batches", premiumClassId] });
			queryClient.invalidateQueries({ queryKey: ["premium-classes"] });
			toast.success("Batch berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateQnaAnswer = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["qna-answers", "create"],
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
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mengirim jawaban";
				throw new Error(message);
			}

			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["qna-threads"] });
			toast.success("Jawaban berhasil dikirim");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateBatch = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["batches", "update", premiumClassId],
		mutationFn: async (payload: {
			id: string;
			batchName: string;
			date: string;
		}) => {
			const { id, batchName, date } = payload;
			const { error } = await api.api.v1.batch({ id }).patch({
				batchName,
				date,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui batch";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["batches", premiumClassId] });
			toast.success("Batch berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteBatch = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["batches", "delete", premiumClassId],
		mutationFn: async (batchPremiumClassId: string) => {
			const { error } = await api.api.v1["batch-premium-class"]({
				id: batchPremiumClassId,
			}).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus batch";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["batches", premiumClassId] });
			queryClient.invalidateQueries({ queryKey: ["premium-classes"] });
			toast.success("Batch berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleBatchActive = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["batches", "toggle", premiumClassId],
		mutationFn: async (batchPremiumClassId: string) => {
			const { error } = await api.api.v1["batch-premium-class"][
				"toggle-active"
			].patch({
				id: batchPremiumClassId,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mengubah status batch";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["batches", premiumClassId] });
			toast.success("Status batch diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateLesson = (chapterId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["lessons", "create", chapterId],
		mutationFn: async () => {
			const { error } = await api.api.v1.lesson.post({ chapterId });

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambahkan pelajaran";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["lessons", chapterId] });
			toast.success("Pelajaran berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateLesson = (chapterId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["lessons", "update", chapterId],
		mutationFn: async (payload: {
			id: string;
			title: string;
			videoUrl: string;
			time: number;
			index: number;
			filePdf?: File | null;
		}) => {
			const { id, title, videoUrl, time, index, filePdf } = payload;
			const { error } = await api.api.v1.lesson({ id }).patch({
				title,
				videoUrl,
				time: String(time),
				index: String(index),
				filePdf: filePdf ?? undefined,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui pelajaran";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["lessons", chapterId] });
			toast.success("Pelajaran berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteLesson = (chapterId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["lessons", "delete", chapterId],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1.lesson({ id }).delete();

			if (error) {
				const message = "Gagal menghapus pelajaran";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["lessons", chapterId] });
			toast.success("Pelajaran berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateQuestion = (examId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["questions", "create", examId],
		mutationFn: async () => {
			const { error } = await api.api.v1.question.post({ examId });

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambahkan soal";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["questions", examId] });
			toast.success("Soal berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateQuestion = (examId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["questions", "update", examId],
		mutationFn: async (payload: {
			id: string;
			text: string;
			choices: { id: string; text: string; isCorrect: boolean }[];
		}) => {
			const { id, text, choices } = payload;
			const { error } = await api.api.v1.question({ id }).patch({
				text,
				choices,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui soal";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["questions", examId] });
			toast.success("Soal berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteQuestion = (examId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["questions", "delete", examId],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1.question({ id }).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus soal";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["questions", examId] });
			toast.success("Soal berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useTogglePremiumClassAccessBanned = (
	batchPremiumClassId: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["transactions", "banned", batchPremiumClassId],
		mutationFn: async (premiumClassAccessId: string) => {
			const { error } = await api.api.v1["premium-class-access"].banned.patch({
				id: premiumClassAccessId,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mengubah status peserta";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["transactions", batchPremiumClassId],
			});
			toast.success("Status peserta diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateManualInstallmentPayment = (
	batchPremiumClassId: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["transactions", "installment", batchPremiumClassId],
		mutationFn: async (transactionPremiumClassId: string) => {
			const { error } = await api.api.v1["installment-payment"].manual.post({
				transactionPremiumClassId,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambah cicilan";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["transactions", batchPremiumClassId],
			});
			toast.success("Cicilan berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useTogglePremiumClassAccessBannedForClass = (
	premiumClassId: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["transactions-banned", premiumClassId, "toggle"],
		mutationFn: async (premiumClassAccessId: string) => {
			const { error } = await api.api.v1["premium-class-access"].banned.patch({
				id: premiumClassAccessId,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mengubah status peserta";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["transactions-banned", premiumClassId],
			});
			toast.success("Status peserta diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateManualInstallmentPaymentForClass = (
	premiumClassId: string,
) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["transactions-banned", premiumClassId, "installment"],
		mutationFn: async (transactionPremiumClassId: string) => {
			const { error } = await api.api.v1["installment-payment"].manual.post({
				transactionPremiumClassId,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambah cicilan";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["transactions-banned", premiumClassId],
			});
			toast.success("Cicilan berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateTransactionByEmail = (batchPremiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["transactions", "create", batchPremiumClassId],
		mutationFn: async (payload: {
			email: string;
			paymentPlan: "FULL" | "INSTALLMENT";
			installmentMonths?: number;
		}) => {
			const { email, paymentPlan, installmentMonths } = payload;
			const { error } = await api.api.v1["transactions-premium-class"][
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
					"Gagal menambahkan transaksi";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["transactions", batchPremiumClassId],
			});
			toast.success("Transaksi berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateTransactionBatchForClass = (premiumClassId: string) => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["transactions-batch-update", premiumClassId],
		mutationFn: async (payload: {
			transactionId: string;
			targetBatchPremiumClassId: string;
		}) => {
			const { transactionId, targetBatchPremiumClassId } = payload;
			const { error } = await api.api.v1["transactions-premium-class"][
				"admin-update-batch"
			].patch({
				transactionId,
				targetBatchPremiumClassId,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui batch";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["transactions-by-email", premiumClassId],
			});
			queryClient.invalidateQueries({
				queryKey: ["transactions-banned", premiumClassId],
			});
			toast.success("Batch peserta diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
