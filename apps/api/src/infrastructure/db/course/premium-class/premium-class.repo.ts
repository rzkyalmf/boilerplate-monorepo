import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type {
	CreatePremiumClass,
	UpdatePremiumClass,
} from "../../../entity/types/course/premium-class.type.js";

@injectable()
export class PremiumClassRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.premiumClass.findMany({
				orderBy: {
					createdAt: "asc",
				},
				include: {
					batchPremiumClass: {
						include: {
							batch: true,
						},
					},
				},
			});

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve premium classes from database");
			}

			throw new DBError(
				"Unexpected error occurred while retrieving premium classes",
			);
		}
	}

	async countAll() {
		try {
			return await this.prisma.premiumClass.count();
		} catch (error) {
			console.error(`${this.constructor.name}.countAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to count premium classes from database");
			}

			throw new DBError(
				"Unexpected error occurred while counting premium classes",
			);
		}
	}

	async getOne(idOrSlug: string) {
		try {
			const data = await this.prisma.premiumClass.findFirst({
				where: {
					OR: [
						{
							id: idOrSlug,
						},
						{
							slug: idOrSlug,
						},
					],
				},
			});

			if (!data) {
				throw new NotFoundError("Premium class not found");
			}

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve premium class from database");
		}
	}

	async getOneBySlug(slug: string) {
		try {
			const data = await this.prisma.premiumClass.findUnique({
				where: { slug },
			});

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOneBySlug failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError(
				"Failed to retrieve premium class by slug from database",
			);
		}
	}

	async create(data: CreatePremiumClass) {
		try {
			const newData = await this.prisma.premiumClass.create({
				data,
			});

			return newData;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError(
						"Premium class with this title or slug already exists",
					);
				}
				throw new DBError("Failed to create premium class in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating premium class",
			);
		}
	}

	async update(id: string, data: UpdatePremiumClass) {
		try {
			const updateData = await this.prisma.premiumClass.update({
				where: {
					id,
				},
				data,
			});

			return updateData;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Premium class not found");
				}
				if (error.code === "P2002") {
					throw new DBError(
						"Premium class with this title or slug already exists",
					);
				}
				throw new DBError("Failed to update premium class in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating premium class",
			);
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.premiumClass.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Premium class not found");
				}
				throw new DBError("Failed to delete premium class from database");
			}

			throw new DBError(
				"Unexpected error occurred while deleting premium class",
			);
		}
	}
}
