import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const useMyEbooks = () => {
	return useQuery({
		queryKey: ["my-ebooks"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.ebook.me.get();

			if (error) {
				throw new Error("Gagal mengambil data ebook");
			}

			return data.data;
		},
	});
};

export type Ebook = NonNullable<ReturnType<typeof useMyEbooks>["data"]>[number];

export const useOneEbook = (slugOrId: string) => {
	return useQuery({
		queryKey: ["ebook", slugOrId],
		queryFn: async () => {
			const { data, error } = await api.api.v1.ebook({ id: slugOrId }).get();

			if (error) {
				throw new Error("Gagal mengambil detail ebook");
			}

			return data.data;
		},
		enabled: !!slugOrId,
	});
};

export const useEbookSignedUrl = (slugOrId: string) => {
	return useQuery({
		queryKey: ["ebook-signed-url", slugOrId],
		queryFn: async () => {
			const { data, error } = await api.api.v1.ebook["signed-url"]({
				id: slugOrId,
			}).get();

			if (error) {
				throw new Error("Gagal mengambil URL ebook");
			}

			return data.data.url;
		},
		enabled: !!slugOrId,
	});
};
