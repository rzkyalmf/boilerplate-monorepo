import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";

@injectable()
export class ChoiceRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.choice.findMany();
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve choices from database");
			}

			throw new DBError("Unexpected error occurred while retrieving choices");
		}
	}

	async getOne(id: string) {
		try {
			const choice = await this.prisma.choice.findFirst({
				where: {
					id,
				},
			});

			if (!choice) {
				throw new NotFoundError("choice not found");
			}

			return choice;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve choice from database");
		}
	}

	async create(questionId: string) {
		try {
			const defaultChoices = [
				{ text: "Pilihan A", isCorrect: true },
				{ text: "Pilihan B", isCorrect: false },
				{ text: "Pilihan C", isCorrect: false },
				{ text: "Pilihan D", isCorrect: false },
			];

			const create = await this.prisma.choice.createMany({
				data: defaultChoices.map((c) => ({ ...c, questionId })),
			});

			return create;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2003") {
					throw new DBError("Invalid question ID provided");
				}
				throw new DBError("Failed to create choices in database");
			}

			throw new DBError("Unexpected error occurred while creating choices");
		}
	}

	async update(id: string, data: { text: string; isCorrect: boolean }) {
		try {
			return await this.prisma.choice.update({
				where: { id },
				data,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Choice not found");
				}
				throw new DBError("Failed to update choice in database");
			}

			throw new DBError("Unexpected error occurred while updating choice");
		}
	}

	async delete(questionId: string) {
		try {
			await this.prisma.choice.deleteMany({
				where: {
					questionId,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Choice not found");
				}
				throw new DBError("Failed to delete choices from database");
			}

			throw new DBError("Unexpected error occurred while deleting choices");
		}
	}
}
