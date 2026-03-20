import type {
	Certificate,
	PremiumClass,
	RequestStatus,
	User,
} from "../../../../../generated/prisma/client.js";

export type CreateCertificate = Omit<
	Certificate,
	"id" | "createdAt" | "updatedAt"
>;
export type UpdateCertificate = Partial<Certificate>;

export type CertificateFilters = {
	userId?: string;
	courseId?: string;
	status?: RequestStatus;
	email?: string;
};

export type CertificateCourse = Pick<
	PremiumClass,
	"id" | "title" | "slug" | "level"
> & {
	chapter: {
		exams: { id: string; isLocked: boolean } | null;
	}[];
};

export type CertificateUser = Pick<User, "id" | "name" | "email">;

export type CertificateWithRelations = Certificate & {
	user: CertificateUser;
	course: CertificateCourse | null;
};
