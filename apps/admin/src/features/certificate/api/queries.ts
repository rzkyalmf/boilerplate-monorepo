import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export type CertificateStatusFilter = "ALL" | "UNDER_REVIEW" | "APPROVED";

export const useCertificatesAdmin = (
	email?: string,
	status: CertificateStatusFilter = "ALL",
) => {
	return useQuery({
		queryKey: ["certificates", "admin", email, status],
		queryFn: async () => {
			const { data, error } = await api.api.v1.certificate.get({
				query: {
					email: email?.trim() || undefined,
					status: status === "ALL" ? undefined : status,
				},
			});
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
