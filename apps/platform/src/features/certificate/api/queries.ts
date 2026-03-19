import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useMyCertificates = () => {
	return useQuery({
		queryKey: ["certificates", "me"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.certificate.me.get();
			if (error) {
				throw new Error("Gagal memuat sertifikat");
			}
			return data.data ?? [];
		},
	});
};

export type CertificateUserItem = NonNullable<
	ReturnType<typeof useMyCertificates>["data"]
>[number];
