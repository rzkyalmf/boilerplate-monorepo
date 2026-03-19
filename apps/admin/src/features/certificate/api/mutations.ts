import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

export const useUpdateCertificateStatus = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (payload: {
			id: string;
			status: "UNDER_REVIEW" | "APPROVED" | "NO_REQUEST";
		}) => {
			const { error } = await api.api.v1
				.certificate({
					id: payload.id,
				})
				.status.patch({ status: payload.status });
			if (error) {
				throw new Error(
					(error.value as { message?: string })?.message ??
						"Gagal mengubah status sertifikat",
				);
			}
		},
		onSuccess: () => {
			toast.success("Status sertifikat diperbarui");
			queryClient.invalidateQueries({
				queryKey: ["certificates", "admin"],
			});
		},
		onError: (error) => {
			toast.error(error instanceof Error ? error.message : "Terjadi kesalahan");
		},
	});
};
