import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export const useCertificatesAdmin = () => {
	return useQuery({
		queryKey: ["certificates", "admin"],
		queryFn: async () => {
			const { data, error } = await api.api.v1.certificate.get();
			if (error) {
				throw new Error("Gagal memuat data sertifikat");
			}
			return data.data ?? [];
		},
	});
};

export type CertificateAdminItem = NonNullable<
	ReturnType<typeof useCertificatesAdmin>["data"]
>[number];
