import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

type LoginSchema = {
	email: string;
	password: string;
};

type RegisterSchema = {
	name: string;
	email: string;
	phoneNumber: string;
	password: string;
	referralCode?: string;
};

type EmailPayload = {
	email: string;
};

type VerifyOtpPayload = {
	token: string;
	code: string;
};

type ResetPasswordPayload = {
	token: string;
	password: string;
};

export const useLogin = () => {
	const navigate = useNavigate();

	return useMutation({
		mutationKey: ["login"],
		mutationFn: async ({ email, password }: LoginSchema) => {
			console.log(email, password);
			const { data, error } = await api.api.v1.login.post({ email, password });

			if (error) {
				const message =
					(error.value as { message?: string })?.message ?? "Login gagal";

				throw new Error(message);
			}

			console.log(data);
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

export const useRegister = () => {
	return useMutation({
		mutationKey: ["register"],
		mutationFn: async ({
			name,
			email,
			phoneNumber,
			password,
			referralCode,
		}: RegisterSchema) => {
			const { data, error } = await api.api.v1.register.post({
				name,
				email,
				phoneNumber,
				password,
				referralCode,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ?? "Register gagal";
				throw new Error(message);
			}

			return data.data?.token ?? "";
		},
		onSuccess: () => {
			toast.success("Kode verifikasi dikirim ke email");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useForgotPassword = () => {
	return useMutation({
		mutationKey: ["forgot-password"],
		mutationFn: async ({ email }: EmailPayload) => {
			const { data, error } = await api.api.v1["forgot-password"].post({
				email,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mengirim email reset";
				throw new Error(message);
			}

			return data.data?.token ?? "";
		},
		onSuccess: () => {
			toast.success("Kode verifikasi dikirim ke email");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useVerifyForgotPassword = () => {
	return useMutation({
		mutationKey: ["verify-forgot-password"],
		mutationFn: async ({ token, code }: VerifyOtpPayload) => {
			const { data, error } = await api.api.v1["verify-forgot-password"].post({
				token,
				code,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ?? "Verifikasi gagal";
				throw new Error(message);
			}

			return data.data?.token ?? "";
		},
		onSuccess: () => {
			toast.success("Kode verifikasi valid");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useResetPassword = () => {
	const navigate = useNavigate();

	return useMutation({
		mutationKey: ["reset-password"],
		mutationFn: async ({ token, password }: ResetPasswordPayload) => {
			const { data, error } = await api.api.v1["reset-password"].post({
				token,
				password,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal mereset password";
				throw new Error(message);
			}

			return data;
		},
		onSuccess: () => {
			toast.success("Password berhasil diubah");
			navigate({ to: "/login" });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useVerifyRegister = () => {
	const navigate = useNavigate();

	return useMutation({
		mutationKey: ["verify-register"],
		mutationFn: async ({ token, code }: VerifyOtpPayload) => {
			const { data, error } = await api.api.v1.verify.post({
				token,
				code,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ?? "Verifikasi gagal";
				throw new Error(message);
			}

			return data;
		},
		onSuccess: () => {
			toast.success("Akun berhasil diverifikasi");
			navigate({ to: "/login" });
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
