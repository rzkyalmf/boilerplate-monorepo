import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api } from "@/utils/api";

type EbookPayload = {
	title: string;
	description?: string | null;
	price: number;
	author?: string | null;
	pages?: number | null;
	publishYear?: number | null;
	filePdf?: File | null;
	samplePdf?: File | null;
	cover?: File | null;
};

export const useCreateEbook = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["ebooks", "create"],
		mutationFn: async (payload: EbookPayload) => {
			const { data, error } = await api.api.v1.ebook.post({
				title: payload.title,
				description: payload.description ?? null,
				price: String(payload.price),
				author: payload.author ?? null,
				pages:
					typeof payload.pages === "number" ? String(payload.pages) : undefined,
				publishYear:
					typeof payload.publishYear === "number"
						? String(payload.publishYear)
						: undefined,
				filePdf: payload.filePdf ?? undefined,
				samplePdf: payload.samplePdf ?? undefined,
				cover: payload.cover ?? undefined,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambahkan ebook";
				throw new Error(message);
			}

			return data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ebooks", "admin"] });
			toast.success("Ebook berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateEbook = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["ebooks", "update"],
		mutationFn: async (payload: EbookPayload & { id: string }) => {
			const { id, ...rest } = payload;
			const { data, error } = await api.api.v1.ebook({ id }).patch({
				title: rest.title,
				description: rest.description ?? null,
				price: typeof rest.price === "number" ? String(rest.price) : undefined,
				author: rest.author ?? null,
				pages: typeof rest.pages === "number" ? String(rest.pages) : undefined,
				publishYear:
					typeof rest.publishYear === "number"
						? String(rest.publishYear)
						: undefined,
				filePdf: rest.filePdf ?? undefined,
				cover: rest.cover ?? undefined,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui ebook";
				throw new Error(message);
			}

			return data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ebooks", "admin"] });
			toast.success("Ebook berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleEbookActive = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["ebooks", "toggle-active"],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1.ebook({ id })["toggle-active"].patch();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mengubah status ebook";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ebooks", "admin"] });
			toast.success("Status ebook diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteEbook = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["ebooks", "delete"],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1.ebook({ id }).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus ebook";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ebooks", "admin"] });
			toast.success("Ebook berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useGenerateEbookSignedUrl = () => {
	return useMutation({
		mutationKey: ["ebooks", "signed-url"],
		mutationFn: async (slugOrId: string) => {
			const { data, error } = await api.api.v1.ebook["signed-url"]({
				id: slugOrId,
			}).get();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memuat URL ebook";
				throw new Error(message);
			}

			return data.data.url;
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateEbookPurchaseStatus = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["ebook-purchases", "update-status"],
		mutationFn: async (payload: { id: string; status: string }) => {
			const { error } = await api.api.v1["ebook-purchase"]({
				id: payload.id,
			}).status.patch({
				status: payload.status,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui status pembelian";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ebook-purchases", "admin"] });
			toast.success("Status pembelian diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteEbookPurchase = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["ebook-purchases", "delete"],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1["ebook-purchase"]({ id }).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus pembelian";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ebook-purchases", "admin"] });
			toast.success("Pembelian berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
