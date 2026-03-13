import type { ContentKey } from "@ithbi/shared-utils";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useContentLink = (key: ContentKey) => {
	return useQuery({
		queryKey: ["content-link", key],
		queryFn: async () => {
			const { data, error } = await api.api.v1.public.content({ key }).get();
			if (error) {
				throw new Error("Gagal memuat tautan konten");
			}
			return data?.data as { key: ContentKey; url: string } | null;
		},
		enabled: !!key,
	});
};
