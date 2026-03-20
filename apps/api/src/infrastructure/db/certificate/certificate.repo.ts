import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { ICertificate } from "../../entity/interfaces/certificate/certificate.interface.js";
import type {
	CertificateFilters,
	CertificateWithRelations,
	CreateCertificate,
	UpdateCertificate,
} from "../../entity/types/certificate/certificate.type.js";

@injectable()
export class CertificateRepository implements ICertificate {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	private withRelations() {
		return {
			user: {
				select: {
					id: true,
					name: true,
					email: true,
				},
			},
			course: {
				select: {
					id: true,
					title: true,
					slug: true,
					level: true,
					chapter: {
						select: {
							exams: {
								select: {
									id: true,
									isLocked: true,
								},
							},
						},
					},
				},
			},
		} as const;
	}

	async getAll(
		filters?: CertificateFilters,
	): Promise<CertificateWithRelations[]> {
		try {
			const data = await this.prisma.certificate.findMany({
				where: {
					...(filters?.userId && { userId: filters.userId }),
					...(filters?.courseId && { courseId: filters.courseId }),
					...(filters?.status && { status: filters.status }),
					...(filters?.email && {
						user: {
							email: {
								contains: filters.email,
								mode: "insensitive",
							},
						},
					}),
				},
				include: this.withRelations(),
				orderBy: {
					createdAt: "desc",
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve certificates from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving certificates",
			);
		}
	}

	async getByUserId(userId: string): Promise<CertificateWithRelations[]> {
		try {
			const data = await this.prisma.certificate.findMany({
				where: { userId },
				include: this.withRelations(),
				orderBy: {
					createdAt: "desc",
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve certificates from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving certificates",
			);
		}
	}

	async getOne(id: string): Promise<CertificateWithRelations> {
		try {
			const data = await this.prisma.certificate.findFirst({
				where: { id },
				include: this.withRelations(),
			});
			if (!data) {
				throw new NotFoundError("Certificate not found");
			}
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve certificate from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving certificate",
			);
		}
	}

	async findByUserAndCourse(userId: string, courseId: string) {
		try {
			return await this.prisma.certificate.findFirst({
				where: { userId, courseId },
			});
		} catch (error) {
			console.error(
				`${this.constructor.name}.findByUserAndCourse failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to find certificate from database");
			}
			throw new DBError("Unexpected error occurred while finding certificate");
		}
	}

	async create(data: CreateCertificate) {
		try {
			return await this.prisma.certificate.create({ data });
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create certificate in database");
			}
			throw new DBError("Unexpected error occurred while creating certificate");
		}
	}

	async update(id: string, data: UpdateCertificate) {
		try {
			return await this.prisma.certificate.update({
				where: { id },
				data,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Certificate not found");
				}
				throw new DBError("Failed to update certificate in database");
			}
			throw new DBError("Unexpected error occurred while updating certificate");
		}
	}
}
