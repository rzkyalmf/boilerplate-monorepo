import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import toast from "react-hot-toast";
import { api } from "@/utils/api";

type LoginSchema = {
	email: string;
	password: string;
};

export const useLogin = () => {
	const navigate = useNavigate();

	return useMutation({
		mutationKey: ["login"],
		mutationFn: async ({ email, password }: LoginSchema) => {
			const { data, error } = await api.api.v1.login.post({ email, password });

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
