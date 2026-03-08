import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const useEbooksAdmin = () => {
	return useQuery({
		queryKey: ["ebooks", "admin"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.ebook.get();

			if (error) {
				throw new Error("Gagal memuat daftar ebook");
			}

			return data.data ?? [];
		},
	});
};

export const useEbookPurchasesAdmin = () => {
	return useQuery({
		queryKey: ["ebook-purchases", "admin"],
		queryFn: async () => {
			const { data, error } = await api.api.v1["ebook-purchase"].get();

			if (error) {
				throw new Error("Gagal memuat daftar pembelian ebook");
			}

			return data.data ?? [];
		},
	});
};

export type EbookAdminItem = NonNullable<
	ReturnType<typeof useEbooksAdmin>["data"]
>[number];

export type EbookPurchaseAdminItem = NonNullable<
	ReturnType<typeof useEbookPurchasesAdmin>["data"]
>[number];
