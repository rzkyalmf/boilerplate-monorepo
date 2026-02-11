import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type {
	CreateBatch,
	UpdateBatch,
} from "../../../entity/types/course/batch.type.js";

@injectable()
export class BatchRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.batch.findMany({
				orderBy: {
					batchName: "asc",
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve batches from database");
			}

			throw new DBError("Unexpected error occurred while retrieving batches");
		}
	}

	async getOne(id: string) {
		try {
			const batch = await this.prisma.batch.findFirst({
				where: {
					id,
				},
				include: {
					batchPremiumClass: {
						include: {
							premiumClass: true,
						},
					},
				},
			});

			if (!batch) {
				throw new NotFoundError("Batch not found");
			}

			return batch;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve batch from database");
		}
	}

	async create(data: CreateBatch) {
		try {
			const createdBatch = await this.prisma.batch.create({
				data,
			});
			return createdBatch;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Batch with this name already exists");
				}
				throw new DBError("Failed to create batch in database");
			}

			throw new DBError("Unexpected error occurred while creating batch");
		}
	}

	async update(id: string, data: UpdateBatch) {
		try {
			const updatedBatch = await this.prisma.batch.update({
				where: {
					id,
				},
				data,
			});

			return updatedBatch;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Batch not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Batch with this name already exists");
				}
				throw new DBError("Failed to update batch in database");
			}

			throw new DBError("Unexpected error occurred while updating batch");
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.batch.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Batch not found");
				}
				throw new DBError("Failed to delete batch from database");
			}

			throw new DBError("Unexpected error occurred while deleting batch");
		}
	}
}
