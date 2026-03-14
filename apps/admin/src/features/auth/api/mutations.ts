import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type LoginSchema = {
	email: string;
	password: string;
};

export const useLogin = () => {
	const navigate = useNavigate();

	return useMutation({
		mutationKey: ["login"],
		mutationFn: async ({ email, password }: LoginSchema) => {
			const { data, error } = await api.api.v1.admin.login.post({
				email,
				password,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ?? "Login gagal";

				throw new Error(message);
			}

			return data;
		},

		onSuccess: () => {
			toast.success("Login berhasil");
			navigate({ to: "/" });
		},

		onError: (error) => {
			toast.error(
				error instanceof Error && error.message ? error.message : "Login gagal",
			);
		},
	});
};

export const useLogout = () => {
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["logout"],
		mutationFn: async () => {
			const { error } = await api.api.v1.admin.logout.post();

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
