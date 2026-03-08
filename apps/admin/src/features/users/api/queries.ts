import { useMutation } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const useSearchRegisteredUser = () => {
	return useMutation({
		mutationKey: ["users", "registered", "search"],
		mutationFn: async (email: string) => {
			const { data, error } = await api.api.v1.user.registered.get({
				query: { email },
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mencari user";
				throw new Error(message);
			}

			return data.data;
		},
	});
};

export type SearchUserItem = NonNullable<
	ReturnType<typeof useSearchRegisteredUser>["data"]
>;
