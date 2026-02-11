import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type {
	CreatePremiumClassAccess,
	UpdatePremiumClassAccess,
} from "../../../entity/types/course/premium-class.type.js";

@injectable()
export class PremiumClassAccessRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.premiumClassAccess.findMany();
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve premium class access from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving premium class access",
			);
		}
	}

	async getAllWithUserId(userId: string) {
		try {
			const data = await this.prisma.premiumClassAccess.findMany({
				orderBy: {
					createdAt: "asc",
				},
				where: {
					userId,
				},
				include: {
					batchPremiumClass: {
						include: {
							premiumClass: {
								include: {
									chapter: {
										include: {
											lessons: true,
										},
									},
								},
							},
							batch: true,
						},
					},
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAllWithUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve premium class access from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving premium class access",
			);
		}
	}

	async getOne(id: string) {
		try {
			const data = await this.prisma.premiumClassAccess.findFirst({
				where: {
					id,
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

			throw new DBError(
				"Failed to retrieve premium class access from database",
			);
		}
	}

	async create(data: CreatePremiumClassAccess) {
		try {
			const newData = await this.prisma.premiumClassAccess.create({
				data,
			});

			return newData;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Premium class access already exists");
				}
				if (error.code === "P2003") {
					throw new DBError(
						"Invalid user ID or batch premium class ID provided",
					);
				}
				throw new DBError("Failed to create premium class access in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating premium class access",
			);
		}
	}

	async update(id: string, data: UpdatePremiumClassAccess) {
		try {
			const updateData = await this.prisma.premiumClassAccess.update({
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
					throw new NotFoundError("Premium class access not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Premium class access already exists");
				}
				throw new DBError("Failed to update premium class access in database");
			}

			throw new DBError(
				"Unexpected error occurred while updating premium class access",
			);
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.premiumClassAccess.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Premium class access not found");
				}
				throw new DBError(
					"Failed to delete premium class access from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while deleting premium class access",
			);
		}
	}

	async findByUserIdAndBatchPremiumClassId(
		userId: string,
		batchPremiumClassId: string,
	) {
		try {
			const data = await this.prisma.premiumClassAccess.findFirst({
				where: {
					userId,
					batchPremiumClassId,
				},
			});

			return data;
		} catch (error) {
			console.error(
				`${this.constructor.name}.findByUserIdAndBatchPremiumClassId failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to find premium class access from database");
			}

			throw new DBError(
				"Unexpected error occurred while finding premium class access",
			);
		}
	}

	async findByUserId(id: string) {
		try {
			const data = await this.prisma.premiumClassAccess.findMany({
				where: {
					userId: id,
				},
			});
			return data.length > 0;
		} catch (error) {
			console.error(`${this.constructor.name}.findByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to find premium class access from database");
			}

			throw new DBError(
				"Unexpected error occurred while finding premium class access",
			);
		}
	}
}
