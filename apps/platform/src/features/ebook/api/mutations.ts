import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { api } from "@/utils/api";

export const useRequestEbook = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			slugOrId,
			paymentProof,
		}: {
			slugOrId: string;
			paymentProof: File;
		}) => {
			const { data, error } = await api.api.v1["ebook-purchase"]({
				id: slugOrId,
			}).post({
				paymentProof,
			});

			if (error) {
				throw new Error(
					error.value
						? String(error.value)
						: "Gagal mengajukan permintaan akses",
				);
			}
			return data;
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["my-ebooks"],
			});
			queryClient.invalidateQueries({
				queryKey: ["ebook", variables.slugOrId],
			});
			toast.success("Permintaan akses berhasil dikirim");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
