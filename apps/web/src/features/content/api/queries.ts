import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export type ContentKey =
	| "PLATFORM_GUIDE_VIDEO"
	| "ADMIN_GUIDE_VIDEO"
	| "MIZAJ_SCANNER_GUIDE_VIDEO"
	| "LANDING_CLASS_BASIC"
	| "LANDING_CLASS_PENGANTAR"
	| "LANDING_CLASS_ADVANCE"
	| "ADMIN_WHATSAPP";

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
