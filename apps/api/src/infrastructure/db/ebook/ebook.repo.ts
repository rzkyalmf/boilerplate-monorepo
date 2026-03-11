import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IEbook } from "../../entity/interfaces/ebook/ebook.interface.js";
import type {
	CreateEbook,
	EbookEntity,
	UpdateEbook,
} from "../../entity/types/ebook/ebook.type.js";

@injectable()
export class EbookRepository implements IEbook {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return (await this.prisma.ebook.findMany({
				orderBy: {
					title: "asc",
				},
			})) as unknown as EbookEntity[];
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve ebook from database");
			}
			throw new DBError("Unexpected error occurred while retrieving ebook");
		}
	}

	async countAll() {
		try {
			return await this.prisma.ebook.count();
		} catch (error) {
			console.error(`${this.constructor.name}.countAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to count ebooks from database");
			}
			throw new DBError("Unexpected error occurred while counting ebooks");
		}
	}

	async getOne(slugOrId: string) {
		try {
			const ebook = await this.prisma.ebook.findFirst({
				where: {
					OR: [{ id: slugOrId }, { slug: slugOrId }],
				},
			});

			if (!ebook) {
				throw new NotFoundError("Ebook not found");
			}

			return ebook as unknown as EbookEntity;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve ebook from database");
			}
			throw new DBError("Unexpected error occurred while retrieving ebook");
		}
	}

	async getOneByTitle(title: string) {
		try {
			const ebook = await this.prisma.ebook.findFirst({
				where: {
					title,
				},
			});

			return ebook as unknown as EbookEntity | null;
		} catch (error) {
			console.error(`${this.constructor.name}.getOneByTitle failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve ebook by title from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving ebook by title",
			);
		}
	}

	async create(data: CreateEbook) {
		try {
			return (await this.prisma.ebook.create({
				data: data as unknown as Prisma.EbookCreateInput,
			})) as unknown as EbookEntity;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Ebook already exists");
				}
				throw new DBError("Failed to create ebook in database");
			}
			throw new DBError("Unexpected error occurred while creating ebook");
		}
	}

	async update(id: string, data: UpdateEbook) {
		try {
			return (await this.prisma.ebook.update({
				where: { id },
				data: data as unknown as Prisma.EbookUpdateInput,
			})) as unknown as EbookEntity;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Ebook not found");
				}
				if (error.code === "P2002") {
					throw new DBError("Ebook already exists");
				}
				throw new DBError("Failed to update ebook in database");
			}
			throw new DBError("Unexpected error occurred while updating ebook");
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.ebook.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Ebook not found");
				}
				throw new DBError("Failed to delete ebook from database");
			}
			throw new DBError("Unexpected error occurred while deleting ebook");
		}
	}
}
