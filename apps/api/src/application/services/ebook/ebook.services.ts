import "reflect-metadata";

import { inject, injectable } from "inversify";
import type { EbookPurchaseStatus } from "../../../../generated/prisma/client.js";
import {
	AutorizationError,
	DBError,
	NotFoundError,
	ValidationError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IEbook } from "../../../infrastructure/entity/interfaces/ebook/ebook.interface.js";
import type { IEbookPurchase } from "../../../infrastructure/entity/interfaces/ebook/ebook-purchase.interface.js";
import type { UpdateEbook } from "../../../infrastructure/entity/types/ebook/ebook.type.js";
import { StorageServices } from "../../communications/storage/storage.services.js";
import {
	generateRandomAlphaNumeric,
	generateRandomCode,
} from "../../helpers/crypto/crypto.helpers.js";
import { generateSlug } from "../../utils/generate-slug.js";

@injectable()
export class EbookServices {
	constructor(
		@inject(TYPES.ebookRepo) private ebookRepo: IEbook,
		@inject(TYPES.ebookPurchaseRepo) private ebookPurchaseRepo: IEbookPurchase,
		@inject(StorageServices) private storageServices: StorageServices,
	) {}

	async getAll() {
		try {
			const ebooks = await this.ebookRepo.getAll();

			return ebooks;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllWithPurchaseStatus(userId?: string) {
		try {
			const ebooks = await this.ebookRepo.getAll();

			if (!userId) {
				return ebooks.map((ebook) => ({
					id: ebook.id,
					author: ebook.author,
					title: ebook.title,
					slug: ebook.slug,
					price: ebook.price,
					description: ebook.description,
					coverPath: ebook.coverPath,
					isActive: ebook.isActive,
					isPurchased: false,
					purchaseStatus: null,
				}));
			}

			const purchases = await this.ebookPurchaseRepo.getAll({ userId });

			const statusByEbookId = new Map<string, EbookPurchaseStatus>();
			for (const purchase of purchases) {
				if (!statusByEbookId.has(purchase.ebookId)) {
					statusByEbookId.set(purchase.ebookId, purchase.status);
				}
			}

			return ebooks.map((ebook) => {
				const purchaseStatus = statusByEbookId.get(ebook.id) ?? null;
				const isPurchased =
					purchaseStatus === "PENDING" || purchaseStatus === "APPROVED";

				return {
					id: ebook.id,
					author: ebook.author,
					title: ebook.title,
					slug: ebook.slug,
					price: ebook.price,
					description: ebook.description,
					coverPath: ebook.coverPath,
					isActive: ebook.isActive,
					isPurchased,
					purchaseStatus,
				};
			});
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getOne(slugOrId: string, userId?: string) {
		try {
			const ebook = await this.ebookRepo.getOne(slugOrId);

			if (!userId) {
				return { ...ebook, isPurchased: false, purchaseStatus: null };
			}

			const purchases = await this.ebookPurchaseRepo.getAll({
				userId,
				ebookId: ebook.id,
			});

			const purchaseStatus = purchases[0]?.status ?? null;
			const isPurchased =
				purchaseStatus === "PENDING" || purchaseStatus === "APPROVED";

			return { ...ebook, isPurchased, purchaseStatus };
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async toggleIsActive(args: { id: string; role: string }) {
		try {
			if (args.role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const ebook = await this.ebookRepo.getOne(args.id);
			const nextIsActive = !ebook.isActive;

			const updated = await this.ebookRepo.update(args.id, {
				isActive: nextIsActive,
			});

			return { id: updated.id, isActive: updated.isActive };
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

	async updateIsActive(args: { id: string; isActive: boolean; role: string }) {
		try {
			if (args.role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			return await this.ebookRepo.update(args.id, { isActive: args.isActive });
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

	async getPrivateFileSignedUrl(
		slugOrId: string,
		role: string,
		userId: string,
	) {
		try {
			const ebook = await this.ebookRepo.getOne(slugOrId);

			if (!ebook.isActive && role !== "ADMIN") {
				throw new AutorizationError("Ebook is not available");
			}

			if (role !== "ADMIN") {
				const purchases = await this.ebookPurchaseRepo.getAll({
					userId,
					ebookId: ebook.id,
					status: "APPROVED",
				});

				if (purchases.length === 0) {
					throw new AutorizationError("Ebook is not purchased");
				}
			}

			const filePath = ebook.filePath;
			if (!filePath) {
				throw new NotFoundError("File not found");
			}

			const lastSlash = filePath.lastIndexOf("/");
			if (lastSlash === -1) {
				throw new ValidationError("Invalid file path format");
			}

			const folder = filePath.substring(0, lastSlash);
			const key = filePath.substring(lastSlash + 1);
			const bucket = process.env.MINIO_BUCKET_PRIVATE ?? "private-files";

			const url = await this.storageServices.getSignedUrl({
				bucket,
				folder,
				key,
				expiresInSeconds: 60,
			});

			return { url, expiresInSeconds: 60 };
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof ValidationError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async createWithUpload(args: {
		title: string;
		description?: string | null;
		price: number;
		author?: string | null;
		pages?: number | null;
		publishYear?: number | null;
		isActive?: boolean;
		filePdf: File;
		samplePdf?: File;
		cover?: File;
	}) {
		try {
			const bucketPrivate = process.env.MINIO_BUCKET_PRIVATE;
			const bucketPublic = process.env.MINIO_BUCKET;
			const title = args.title.trim();
			if (!title) throw new ValidationError("Title is required");
			if (!args.filePdf?.name)
				throw new ValidationError("PDF file is required");

			const code = args.price > 1000 ? generateRandomCode(3) : null;

			const slug = `${generateRandomAlphaNumeric(4)}-${generateSlug(title)}`;
			const folder = `ebooks/${slug}`;

			const pdfSafeName = args.filePdf.name.replace(/\s+/g, "_");
			await this.storageServices.uploadFile({
				bucket: bucketPrivate,
				key: pdfSafeName,
				body: args.filePdf,
				folder,
			});
			const filePath = `${folder}/${pdfSafeName}`;

			let samplePdfPath: string | undefined;
			if (args.samplePdf?.name) {
				const sampleSafeName = args.samplePdf.name.replace(/\s+/g, "_");
				const sampleKey = `${generateRandomAlphaNumeric(6)}-${sampleSafeName}`;
				await this.storageServices.uploadFile({
					bucket: bucketPublic,
					key: sampleKey,
					body: args.samplePdf,
					folder,
				});
				samplePdfPath = `${folder}/${sampleKey}`;
			}

			let coverPath: string | undefined;
			if (args.cover?.name) {
				const coverSafeName = args.cover.name.replace(/\s+/g, "_");
				const coverKey = `${generateRandomAlphaNumeric(6)}-${coverSafeName}`;
				await this.storageServices.uploadFile({
					bucket: bucketPublic,
					key: coverKey,
					body: args.cover,
					folder,
				});
				coverPath = `${folder}/${coverKey}`;
			}

			return await this.ebookRepo.create({
				title,
				slug,
				description: args.description ?? null,
				price: args.price,
				code,
				author: args.author ?? null,
				pages: args.pages ?? null,
				publishYear: args.publishYear ?? null,
				filePath,
				samplePdf: samplePdfPath ?? null,
				coverPath: coverPath ?? null,
				isActive: args.isActive ?? true,
			});
		} catch (error) {
			if (error instanceof DBError || error instanceof ValidationError) {
				throw error;
			}
			throw error;
		}
	}

	async updateWithUpload(
		id: string,
		data: UpdateEbook,
		filePdf?: File,
		cover?: File,
	) {
		try {
			const bucketPrivate = process.env.MINIO_BUCKET_PRIVATE;
			const bucketPublic = process.env.MINIO_BUCKET;
			const getEbook = await this.ebookRepo.getOne(id);

			if (data.title && data.title !== getEbook.title) {
				const existing = await this.ebookRepo.getOneByTitle(data.title);
				if (existing && existing.id !== id) {
					throw new DBError("Ebook already exists");
				}
			}

			const updates: UpdateEbook = { ...data };

			const nextPrice = updates.price ?? getEbook.price;

			if (data.code !== undefined) {
				const codeRaw = typeof data.code === "string" ? data.code.trim() : "";
				updates.code = data.code === null || !codeRaw ? null : codeRaw;
			}

			const nextCode =
				updates.code !== undefined ? updates.code : (getEbook.code ?? null);
			if (nextPrice > 1000 && !nextCode) {
				updates.code = generateRandomCode(3);
			}

			if (filePdf?.name) {
				const folder = `ebooks/${id}`;
				const safeName = filePdf.name.replace(/\s+/g, "_");

				await this.storageServices.uploadFile({
					bucket: bucketPrivate,
					key: safeName,
					body: filePdf,
					folder,
				});

				updates.filePath = `${folder}/${safeName}`;

				const oldPath = getEbook.filePath;
				if (oldPath) {
					const lastSlash = oldPath.lastIndexOf("/");
					if (lastSlash !== -1) {
						const oldFolder = oldPath.substring(0, lastSlash);
						const oldKey = oldPath.substring(lastSlash + 1);
						try {
							await this.storageServices.deleteFile({
								bucket: bucketPrivate,
								folder: oldFolder,
								key: oldKey,
							});
						} catch (e) {
							console.error(
								"Failed to delete old ebook PDF:",
								{ id, oldPath },
								e,
							);
						}
					}
				}
			}

			if (cover?.name) {
				const folder = `ebooks/${id}`;
				const coverSafeName = cover.name.replace(/\s+/g, "_");
				const coverKey = `${generateRandomAlphaNumeric(6)}-${coverSafeName}`;

				await this.storageServices.uploadFile({
					bucket: bucketPublic,
					key: coverKey,
					body: cover,
					folder,
				});

				updates.coverPath = `${folder}/${coverKey}`;

				const oldCoverPath = getEbook.coverPath;
				if (oldCoverPath) {
					const lastSlash = oldCoverPath.lastIndexOf("/");
					if (lastSlash !== -1) {
						const oldFolder = oldCoverPath.substring(0, lastSlash);
						const oldKey = oldCoverPath.substring(lastSlash + 1);
						try {
							await this.storageServices.deleteFile({
								bucket: bucketPublic,
								folder: oldFolder,
								key: oldKey,
							});
						} catch (e) {
							console.error(
								"Failed to delete old ebook cover:",
								{ id, oldCoverPath },
								e,
							);
						}
					}
				}
			}

			return await this.ebookRepo.update(id, updates);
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

	async delete(id: string) {
		try {
			const bucketPrivate = process.env.MINIO_BUCKET_PRIVATE ?? "private-files";
			const bucketPublic = process.env.MINIO_BUCKET ?? "new-ithbi";
			const ebook = await this.ebookRepo.getOne(id);

			const filePath = ebook.filePath;
			const samplePdfPath = ebook.samplePdf;
			const coverPath = ebook.coverPath;

			await this.ebookRepo.delete(id);

			const deletePath = async (bucket: string, path: string) => {
				const lastSlash = path.lastIndexOf("/");
				if (lastSlash === -1) return;
				const folder = path.substring(0, lastSlash);
				const key = path.substring(lastSlash + 1);
				await this.storageServices.deleteFile({ bucket, folder, key });
			};

			if (filePath) {
				try {
					await deletePath(bucketPrivate, filePath);
				} catch (e) {
					console.error("Failed to delete ebook PDF:", { id, filePath }, e);
				}
			}
			if (samplePdfPath) {
				try {
					await deletePath(bucketPublic, samplePdfPath);
				} catch (e) {
					console.error(
						"Failed to delete ebook sample PDF:",
						{ id, samplePdfPath },
						e,
					);
				}
			}
			if (coverPath) {
				try {
					await deletePath(bucketPublic, coverPath);
				} catch (e) {
					console.error("Failed to delete ebook cover:", { id, coverPath }, e);
				}
			}
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}
}
