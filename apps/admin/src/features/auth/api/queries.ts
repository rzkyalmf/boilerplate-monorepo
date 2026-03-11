import { useQuery } from "@tanstack/react-query";
import { api } from "@/utils/api";

export const useMe = () => {
	return useQuery({
		queryKey: ["me"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.me.get();

			if (error) {
				throw new Error("Unauthenticated");
			}

			return data;
		},

		retry: false,
	});
};

export const useAdminMe = () => {
	return useQuery({
		queryKey: ["admin-me"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.admin.me.get();

			if (error) {
				throw new Error("Unauthenticated");
			}

			return data;
		},
		retry: false,
	});
};
