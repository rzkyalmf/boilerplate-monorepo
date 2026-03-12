import { inject, injectable } from "inversify";
import "reflect-metadata";

import type { ContentKey } from "../../../../generated/prisma/client.js";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IContentLink } from "../../../infrastructure/entity/interfaces/content/content-link.interface.js";
import type {
	CreateContentLink,
	UpdateContentLink,
} from "../../../infrastructure/entity/types/content/content-link.type.js";

@injectable()
export class ContentLinkServices {
	constructor(
		@inject(TYPES.contentLinkRepo)
		private contentLinkRepo: IContentLink,
	) {}

	async getAll() {
		try {
			return await this.contentLinkRepo.getAll();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(key: ContentKey) {
		try {
			return await this.contentLinkRepo.getOne(key);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async create(data: CreateContentLink) {
		try {
			return await this.contentLinkRepo.create(data);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async update(key: ContentKey, data: UpdateContentLink) {
		try {
			const updated = await this.contentLinkRepo.update(key, data);
			return updated;
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async delete(key: ContentKey) {
		try {
			await this.contentLinkRepo.delete(key);
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}
}
