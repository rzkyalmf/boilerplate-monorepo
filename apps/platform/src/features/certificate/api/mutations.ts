import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api } from "@/lib/api";

export const useRequestCertificate = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (courseId: string) => {
			const { error } = await api.api.v1.certificate.request.post({
				courseId,
			});
			if (error) {
				throw new Error(
					(error.value as { message?: string })?.message ??
						"Gagal mengirim request sertifikat",
				);
			}
		},
		onSuccess: () => {
			toast.success("Request sertifikat dikirim");
			queryClient.invalidateQueries({ queryKey: ["certificates", "me"] });
		},
		onError: (error) => {
			toast.error(error instanceof Error ? error.message : "Terjadi kesalahan");
		},
	});
};
