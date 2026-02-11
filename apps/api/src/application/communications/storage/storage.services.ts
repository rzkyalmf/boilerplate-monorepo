import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl as awsGetSignedUrl } from "@aws-sdk/s3-request-presigner";
import { injectable } from "inversify";
import { s3Client } from "../../../infrastructure/communications/storage/s3.client.js";
import { StorageError } from "./errors/storage.error.js";
import type {
	DeleteFileArgs,
	GetSignedUrlArgs,
	IStorageService,
	UploadFileArgs,
} from "./interfaces/storage.interface.js";

@injectable()
export class StorageServices implements IStorageService {
	async uploadFile(args: UploadFileArgs) {
		try {
			const bucket = args.bucket ?? process.env.MINIO_BUCKET;

			if (!bucket || bucket.trim().length === 0) {
				throw new StorageError("Storage bucket environment not set");
			}

			const folder = (args.folder ?? "").trim().replace(/\/+$/, "");
			const key = args.key.trim().replace(/^\/+/, "");
			const objectKey = folder ? `${folder}/${key}` : key;

			const buffer =
				args.body instanceof File
					? Buffer.from(await args.body.arrayBuffer())
					: args.body;
			// Gunakan tipe file asli jika tersedia
			const contentType =
				args.body instanceof File ? args.body.type : "application/octet-stream";

			const data = await s3Client.send(
				new PutObjectCommand({
					Bucket: bucket,
					Key: objectKey,
					ContentType: contentType,
					Body: buffer,
				}),
			);

			return { success: true, data };
		} catch (error) {
			console.error("Storage upload error:", error);
			throw new StorageError("Gagal mengunggah file ke storage");
		}
	}

	async deleteFile(args: DeleteFileArgs) {
		try {
			const bucket = args.bucket ?? process.env.MINIO_BUCKET;
			if (!bucket || bucket.trim().length === 0) {
				throw new StorageError("Storage bucket environment not set");
			}

			const folder = (args.folder ?? "").trim().replace(/\/+$/, "");
			const key = args.key.trim().replace(/^\/+/, "");
			const objectKey = folder ? `${folder}/${key}` : key;

			const data = await s3Client.send(
				new DeleteObjectCommand({
					Bucket: bucket,
					Key: objectKey,
				}),
			);

			return { success: true, data };
		} catch (error) {
			console.error("Storage delete error:", error);
			throw new StorageError("Gagal menghapus file dari storage");
		}
	}

	async getSignedUrl(args: GetSignedUrlArgs) {
		try {
			const bucket =
				args.bucket ??
				process.env.MINIO_BUCKET_PRIVATE ??
				process.env.MINIO_BUCKET;
			if (!bucket || bucket.trim().length === 0) {
				throw new StorageError("Storage bucket environment not set");
			}

			const folder = (args.folder ?? "").trim().replace(/\/+$/, "");
			const key = args.key.trim().replace(/^\/+/, "");
			const objectKey = folder ? `${folder}/${key}` : key;

			return await awsGetSignedUrl(
				s3Client,
				new GetObjectCommand({
					Bucket: bucket,
					Key: objectKey,
				}),
				{ expiresIn: args.expiresInSeconds ?? 60 },
			);
		} catch (error) {
			console.error("Storage getSignedUrl error:", error);
			throw new StorageError("Gagal membuat signed url");
		}
	}
}
