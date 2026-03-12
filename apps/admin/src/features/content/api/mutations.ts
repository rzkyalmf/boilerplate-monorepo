import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type UpsertContentLinkPayload = {
	key:
		| "PLATFORM_GUIDE_VIDEO"
		| "ADMIN_GUIDE_VIDEO"
		| "MIZAJ_SCANNER_GUIDE_VIDEO"
		| "LANDING_CLASS_BASIC"
		| "LANDING_CLASS_PENGANTAR"
		| "LANDING_CLASS_ADVANCE"
		| "ADMIN_WHATSAPP";
	url: string;
};

export const useUpsertContentLink = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["content-link", "upsert"],
		mutationFn: async (payload: UpsertContentLinkPayload) => {
			const { key, url } = payload;
			const { error } = await api.api.v1["content-links"]({ key }).patch({
				url,
			});

			if (!error) {
				return;
			}

			const { error: createError } = await api.api.v1["content-links"].post({
				key,
				url,
			});

			if (createError) {
				const message =
					(createError.value as { message?: string })?.message ??
					"Gagal menyimpan tautan konten";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["content-link"] });
			queryClient.invalidateQueries({ queryKey: ["content-links"] });
		},
	});
};
