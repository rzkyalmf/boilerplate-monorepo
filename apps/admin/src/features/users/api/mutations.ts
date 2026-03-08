import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api } from "@/utils/api";

export const useGrantUserPoints = () => {
	return useMutation({
		mutationKey: ["users", "grant-points"],
		mutationFn: async (payload: { email: string; amountPoints: number }) => {
			const { email, amountPoints } = payload;
			const { error } = await api.api.v1["point-transactions"][
				"send-points"
			].post({
				email,
				amountPoints,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menambahkan poin";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			toast.success("Poin berhasil ditambahkan");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
