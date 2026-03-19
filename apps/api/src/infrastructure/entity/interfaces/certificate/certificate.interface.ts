import type { Certificate } from "../../../../../generated/prisma/client.js";
import type {
	CertificateFilters,
	CertificateWithRelations,
	CreateCertificate,
	UpdateCertificate,
} from "../../types/certificate/certificate.type.js";

export interface ICertificate {
	getAll: (filters?: CertificateFilters) => Promise<CertificateWithRelations[]>;
	getByUserId: (userId: string) => Promise<CertificateWithRelations[]>;
	getOne: (id: string) => Promise<CertificateWithRelations>;
	findByUserAndCourse: (
		userId: string,
		courseId: string,
	) => Promise<Certificate | null>;
	create: (data: CreateCertificate) => Promise<Certificate>;
	update: (id: string, data: UpdateCertificate) => Promise<Certificate>;
}
