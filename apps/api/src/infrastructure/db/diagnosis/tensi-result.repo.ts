import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { ITensiResult } from "../../entity/interfaces/diagnosis/tensi-result.interface.js";
import type { CreateTensiResult } from "../../entity/types/diagnosis/tensi-result.type.js";

@injectable()
export class TensiResultRepository implements ITensiResult {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async create(data: CreateTensiResult) {
		try {
			const newTensiResult = await this.prisma.tensiResult.create({
				data,
			});

			return newTensiResult;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create tensi result in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating tensi result",
			);
		}
	}

	async getBySlug(slug: string) {
		try {
			const tensiResult = await this.prisma.tensiResult.findUnique({
				where: {
					slug,
				},
				include: {
					formula: true,
					form: true,
				},
			});

			return tensiResult;
		} catch (error) {
			console.error(`${this.constructor.name}.getBySlug failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get tensi result from database");
			}

			throw new DBError("Unexpected error occurred while getting tensi result");
		}
	}

	async getAll() {
		try {
			const tensiResults = await this.prisma.tensiResult.findMany({
				include: {
					formula: true,
					form: true,
				},
				orderBy: {
					createdAt: "desc",
				},
			});

			return tensiResults;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get tensi results from database");
			}

			throw new DBError(
				"Unexpected error occurred while getting tensi results",
			);
		}
	}

	async getAllByUserId(userId: string) {
		try {
			const tensiResults = await this.prisma.tensiResult.findMany({
				where: {
					form: {
						userId,
					},
				},
				include: {
					formula: true,
					form: true,
				},
				orderBy: {
					createdAt: "desc",
				},
			});

			return tensiResults;
		} catch (error) {
			console.error(`${this.constructor.name}.getAllByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get tensi results by userId from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while getting tensi results by userId",
			);
		}
	}

	async getAllByUserIdPaginated(
		userId: string,
		skip: number,
		take: number,
		search?: string,
	) {
		try {
			const where: Prisma.TensiResultWhereInput = {
				form: {
					userId,
				},
			};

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

			const tensiResults = await this.prisma.tensiResult.findMany({
				where,
				include: {
					formula: true,
					form: true,
				},
				orderBy: {
					createdAt: "desc",
				},
				skip,
				take,
			});

			return tensiResults;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByUserIdPaginated failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get paginated tensi results by userId from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while getting paginated tensi results by userId",
			);
		}
	}
}
