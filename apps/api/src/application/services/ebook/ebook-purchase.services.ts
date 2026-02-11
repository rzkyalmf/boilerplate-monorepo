import "reflect-metadata";

import { inject, injectable } from "inversify";
import { EbookPurchaseStatus } from "../../../../generated/prisma/client.js";
import {
	AutorizationError,
	DBError,
	NotFoundError,
	ValidationError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IEbook } from "../../../infrastructure/entity/interfaces/ebook/ebook.interface.js";
import type { IEbookPurchase } from "../../../infrastructure/entity/interfaces/ebook/ebook-purchase.interface.js";
import { StorageServices } from "../../communications/storage/storage.services.js";
import { EbookPurchaseDTO } from "../../dtos/ebook/ebook-purchase-dto.js";
import { generateRandomAlphaNumeric } from "../../helpers/crypto/crypto.helpers.js";

@injectable()
export class EbookPurchaseServices {
	constructor(
		@inject(TYPES.ebookRepo) private ebookRepo: IEbook,
		@inject(TYPES.ebookPurchaseRepo) private ebookPurchaseRepo: IEbookPurchase,
		@inject(StorageServices) private storageServices: StorageServices,
	) {}

	async getOnePurchase(args: { id: string; role: string }) {
		try {
			if (args.role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const purchase = await this.ebookPurchaseRepo.getOne(args.id);
			return new EbookPurchaseDTO(purchase).forAdminList();
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async updatePurchaseStatus(args: {
		id: string;
		status: EbookPurchaseStatus;
		role: string;
	}) {
		try {
			if (args.role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			await this.ebookPurchaseRepo.update(args.id, {
				status: args.status,
			});

			const updated = await this.ebookPurchaseRepo.getOne(args.id);
			return new EbookPurchaseDTO(updated).forAdminList();
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async getAllPurchases(args: {
		role: string;
		userId?: string;
		ebookId?: string;
		status?: string;
	}) {
		try {
			if (args.role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			let status: EbookPurchaseStatus | undefined;
			if (args.status) {
				const normalized = args.status.trim().toUpperCase();
				const allowed = Object.values(EbookPurchaseStatus);
				if (!allowed.includes(normalized as EbookPurchaseStatus)) {
					throw new ValidationError("Invalid ebook purchase status");
				}
				status = normalized as EbookPurchaseStatus;
			}

			const purchases = await this.ebookPurchaseRepo.getAll({
				userId: args.userId,
				ebookId: args.ebookId,
				status,
			});

			return purchases.map((p) => new EbookPurchaseDTO(p).forAdminList());
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof ValidationError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async deletePurchase(args: { id: string; role: string }) {
		try {
			if (args.role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const purchase = await this.ebookPurchaseRepo.getOne(args.id);

			const proofPath = purchase.paymentProofPath;
			if (proofPath) {
				const lastSlash = proofPath.lastIndexOf("/");
				if (lastSlash !== -1) {
					const folder = proofPath.substring(0, lastSlash);
					const key = proofPath.substring(lastSlash + 1);
					const bucket = process.env.MINIO_BUCKET ?? "new-ithbi";
					try {
						await this.storageServices.deleteFile({ bucket, folder, key });
					} catch (e) {
						console.error(
							"Failed to delete ebook purchase payment proof:",
							{ id: args.id, proofPath },
							e,
						);
					}
				}
			}

			await this.ebookPurchaseRepo.delete(args.id);
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async createPurchase(args: {
		slugOrId: string;
		userId: string;
		paymentProof: File;
	}) {
		try {
			if (!args.paymentProof?.name) {
				throw new ValidationError("paymentProof is required");
			}

			const ebook = await this.ebookRepo.getOne(args.slugOrId);

			const uniqueCode =
				typeof ebook.code === "string" ? Number.parseInt(ebook.code, 10) : 0;
			const amount = ebook.price + (Number.isNaN(uniqueCode) ? 0 : uniqueCode);

			const bucket = process.env.MINIO_BUCKET;
			const folder = `ebook-purchases/${args.userId}/${ebook.id}`;

			const safeName = args.paymentProof.name.replace(/\s+/g, "_");
			const key = `${generateRandomAlphaNumeric(8)}-${safeName}`;

			await this.storageServices.uploadFile({
				bucket,
				key,
				body: args.paymentProof,
				folder,
			});

			const paymentProofPath = `${folder}/${key}`;

			return await this.ebookPurchaseRepo.create({
				userId: args.userId,
				ebookId: ebook.id,
				status: "PENDING",
				amount,
				paymentProofPath,
			});
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof ValidationError
			) {
				throw error;
			}
			throw error;
		}
	}
}
