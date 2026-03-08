import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type {
	CreateMizajDiagnosisResult,
	UpdateMizajDiagnosisResult,
} from "../../entity/types/diagnosis/mizaj-diagnosis-result.type.js";

@injectable()
export class MizajDiagnosisResultRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async create(data: CreateMizajDiagnosisResult) {
		try {
			const newMizajDiagnosisResult =
				await this.prisma.mizajDiagnosisResult.create({
					data,
				});

			return newMizajDiagnosisResult;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to create mizaj diagnosis result in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while creating mizaj diagnosis result",
			);
		}
	}

	async update(id: string, data: UpdateMizajDiagnosisResult) {
		try {
			const updatedMizajDiagnosisResult =
				await this.prisma.mizajDiagnosisResult.update({
					where: { slug: id },
					data,
				});

			return updatedMizajDiagnosisResult;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to update mizaj diagnosis result in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while updating mizaj diagnosis result",
			);
		}
	}

	async updateByFormId(slug: string, data: UpdateMizajDiagnosisResult) {
		try {
			const updated = await this.prisma.mizajDiagnosisResult.update({
				where: { slug },
				data,
			});

			return updated;
		} catch (error) {
			console.error(`${this.constructor.name}.updateByFormId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to update mizaj diagnosis result by formId in database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while updating mizaj diagnosis result by formId",
			);
		}
	}

	async getAll() {
		try {
			const results = await this.prisma.mizajDiagnosisResult.findMany({
				include: {
					form: {
						include: {
							diseases: true,
						},
					},
					mizajCategory: true,
					indicationCategory: true,
				},
				orderBy: {
					createdAt: "desc",
				},
			});

			return results;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get all mizaj diagnosis results from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while getting all mizaj diagnosis results",
			);
		}
	}

	async getAllPaginated(
		skip: number,
		take: number,
		search?: string,
		mentorId?: string,
	) {
		try {
			const where: Prisma.MizajDiagnosisResultWhereInput = {};

			if (mentorId) {
				where.form = {
					userId: mentorId,
				};
			}

			if (search) {
				where.OR = [
					{ slug: { contains: search, mode: "insensitive" } },
					{
						form: {
							name: { contains: search, mode: "insensitive" },
						},
					},
				];
			}

			const results = await this.prisma.mizajDiagnosisResult.findMany({
				where,
				include: {
					form: {
						include: {
							diseases: true,
						},
					},
					mizajCategory: true,
					indicationCategory: true,
				},
				orderBy: {
					createdAt: "desc",
				},
				skip,
				take,
			});

			return results;
		} catch (error) {
			console.error(`${this.constructor.name}.getAllPaginated failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get paginated mizaj diagnosis results from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while getting paginated mizaj diagnosis results",
			);
		}
	}

	async getAllByUserId(userId: string) {
		try {
			const results = await this.prisma.mizajDiagnosisResult.findMany({
				where: {
					form: {
						userId,
					},
				},
				include: {
					mentorNotes: {
						select: {
							id: true,
						},
					},
					form: {
						include: {
							diseases: true,
						},
					},
					mizajCategory: true,
					indicationCategory: true,
				},
				orderBy: {
					createdAt: "desc",
				},
			});

			return results;
		} catch (error) {
			console.error(`${this.constructor.name}.getAllByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get mizaj diagnosis results by userId from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while getting mizaj diagnosis results by userId",
			);
		}
	}

	async getAllByUserIdPaginated(
		userId: string,
		skip: number,
		take: number,
		_method?: string,
		search?: string,
	) {
		try {
			const where: Prisma.MizajDiagnosisResultWhereInput = {
				form: {
					userId,
				},
			};

			if (search) {
				// We need to use AND/OR structure carefully because `form` is a relation filter
				// Since we want to search by name inside `form` OR by slug on the result itself
				// This structure is complex in Prisma.
				// Let's simplify: if search is present, we filter by slug (ID) OR patient name.
				// However, patient name is inside `form`.
				// So: (slug contains search) OR (form.name contains search)

				where.OR = [
					{ slug: { contains: search, mode: "insensitive" } },
					{
						form: {
							name: { contains: search, mode: "insensitive" },
						},
					},
				];
			}

			const results = await this.prisma.mizajDiagnosisResult.findMany({
				where,
				include: {
					mentorNotes: {
						select: {
							id: true,
						},
					},
					form: {
						include: {
							diseases: true,
						},
					},
					mizajCategory: true,
					indicationCategory: true,
				},
				orderBy: {
					createdAt: "desc",
				},
				skip,
				take,
			});

			return results;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByUserIdPaginated failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get paginated mizaj diagnosis results by userId from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while getting paginated mizaj diagnosis results by userId",
			);
		}
	}

	async getBySlug(slug: string) {
		try {
			const result = await this.prisma.mizajDiagnosisResult.findUnique({
				where: { slug },
				include: {
					form: {
						select: {
							id: true,
							name: true,
							age: true,
							ageCategory: true,
							gender: true,
							mentor: true,
							mentorWhatsapp: true,
							whatsapp: true,
							complaint: true,
							treatment: true,
							season: true,
							province: true,
							maritalStatus: true,
							childrenCount: true,
							tonguePhotoPath: true,
							attachmentPaths: true,
							userId: true,
							createdAt: true,

							// relasi
							diseases: true,
						},
					},
					mizajCategory: true,
					indicationCategory: true,
				},
			});

			return result;
		} catch (error) {
			console.error(`${this.constructor.name}.getBySlug failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get mizaj diagnosis result by slug from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while getting mizaj diagnosis result by slug",
			);
		}
	}
}
