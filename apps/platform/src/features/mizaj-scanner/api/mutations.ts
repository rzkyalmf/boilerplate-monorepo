import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { api } from "@/utils/api";

export const useCreateFreeMizajCode = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ points }: { points: number }) => {
			const { data, error } = await api.api.v1["free-diagnosis"][
				"create-code"
			].post({
				points,
			});

			if (error) {
				throw new Error(
					error.value ? String(error.value) : "Gagal membuat kode akses",
				);
			}

			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["free-mizaj-codes"],
			});
			toast.success("Kode akses berhasil dibuat");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useToggleFreeMizajCode = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ code }: { code: string }) => {
			const { data, error } = await api.api.v1["free-diagnosis"]
				.code({ code })
				.toggle.patch();

			if (error) {
				throw new Error("Gagal mengubah status kode akses");
			}

			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["free-mizaj-codes"],
			});
			toast.success("Status kode akses berhasil diubah");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
