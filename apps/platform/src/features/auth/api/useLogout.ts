import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import toast from "react-hot-toast";
import { api } from "@/utils/api";

export const useLogout = () => {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["logout"],
		mutationFn: async () => {
			const { error } = await api.api.v1.logout.post();

			if (error) {
				throw new Error("Logout gagal");
			}
		},
		onSuccess: () => {
			queryClient.removeQueries({ queryKey: ["me"] });
			toast.success("Logout berhasil");
			navigate({ to: "/login" });
		},
		onError: (error) => {
			toast.error(
				error instanceof Error && error.message
					? error.message
					: "Logout gagal",
			);
		},
	});
};
