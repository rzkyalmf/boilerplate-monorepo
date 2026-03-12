import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	type ContentKey,
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IContentLink } from "../../entity/interfaces/content/content-link.interface.js";
import type {
	CreateContentLink,
	UpdateContentLink,
} from "../../entity/types/content/content-link.type.js";

@injectable()
export class ContentLinkRepository implements IContentLink {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			return await this.prisma.contentLink.findMany({
				orderBy: { key: "asc" },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve content links from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving content links",
			);
		}
	}

	async getOne(key: ContentKey) {
		try {
			return await this.prisma.contentLink.findUnique({
				where: { key },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve content link from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving content link",
			);
		}
	}

	async create(data: CreateContentLink) {
		try {
			return await this.prisma.contentLink.create({
				data,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("Content link already exists");
				}
				throw new DBError("Failed to create content link in database");
			}
			throw new DBError(
				"Unexpected error occurred while creating content link",
			);
		}
	}

	async update(key: ContentKey, data: UpdateContentLink) {
		try {
			return await this.prisma.contentLink.update({
				where: { key },
				data,
			});
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Content link not found");
				}
				throw new DBError("Failed to update content link in database");
			}
			throw new DBError(
				"Unexpected error occurred while updating content link",
			);
		}
	}

	async delete(key: ContentKey) {
		try {
			await this.prisma.contentLink.delete({
				where: { key },
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Content link not found");
				}
				throw new DBError("Failed to delete content link from database");
			}
			throw new DBError(
				"Unexpected error occurred while deleting content link",
			);
		}
	}
}
