import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";

@injectable()
export class DiagnosisChoiceRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getById(id: string) {
		try {
			const choice = await this.prisma.diagnosisChoice.findUnique({
				where: {
					id,
					isActive: true,
				},
				include: {
					mizajCategory: true,
				},
			});

			if (!choice) {
				throw new NotFoundError(`DiagnosisChoice with id ${id} not found`);
			}

			return choice;
		} catch (error) {
			console.error(`${this.constructor.name}.getById failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve diagnosis choice from database");
			}

			throw new DBError(
				"Unexpected error occurred while retrieving diagnosis choice",
			);
		}
	}
}
