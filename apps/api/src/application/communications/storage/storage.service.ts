import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl as awsGetSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getS3Client } from "../../../infrastructure/communications/storage/s3.client.js";
import { StorageError } from "./errors/storage.error.js";
import type {
	DeleteFileArgs,
	GetSignedUrlArgs,
	IStorageService,
	UploadFileArgs,
	UploadFileBody,
} from "./interfaces/storage.interface.js";

export class StorageService implements IStorageService {
	async uploadFile(args: UploadFileArgs) {
		const bucket = (args.bucket ?? process.env.MINIO_BUCKET ?? "").trim();
		if (!bucket) {
			throw new StorageError("MINIO_BUCKET belum diset");
		}

		const objectKey = normalizeObjectKey(args.folder, args.key);
		const body = normalizeUploadBody(args.body);
		const client = getS3Client();

		const data = await client.send(
			new PutObjectCommand({
				Bucket: bucket,
				Key: objectKey,
				ContentType: args.contentType ?? "application/octet-stream",
				Body: body,
			}),
		);

		return { success: true, data, objectKey };
	}

	async deleteFile(args: DeleteFileArgs) {
		const bucket = (args.bucket ?? process.env.MINIO_BUCKET ?? "").trim();
		if (!bucket) {
			throw new StorageError("MINIO_BUCKET belum diset");
		}

		const objectKey = normalizeObjectKey(args.folder, args.key);
		const client = getS3Client();

		const data = await client.send(
			new DeleteObjectCommand({
				Bucket: bucket,
				Key: objectKey,
			}),
		);

		return { success: true, data, objectKey };
	}

	async getSignedUrl(args: GetSignedUrlArgs) {
		const bucket = (
			args.bucket ??
			process.env.MINIO_BUCKET_PRIVATE ??
			process.env.MINIO_BUCKET ??
			""
		).trim();

		if (!bucket) {
			throw new StorageError(
				"MINIO_BUCKET_PRIVATE atau MINIO_BUCKET belum diset",
			);
		}

		const objectKey = normalizeObjectKey(args.folder, args.key);
		const client = getS3Client();

		return awsGetSignedUrl(
			client,
			new GetObjectCommand({
				Bucket: bucket,
				Key: objectKey,
			}),
			{ expiresIn: args.expiresInSeconds ?? 60 },
		);
	}
}

function normalizeObjectKey(folder: string | undefined, key: string) {
	const safeFolder = (folder ?? "").trim().replace(/\/+$/, "");
	const safeKey = key.trim().replace(/^\/+/, "");

	if (!safeKey) {
		throw new StorageError("key file wajib diisi");
	}

	return safeFolder ? `${safeFolder}/${safeKey}` : safeKey;
}

function normalizeUploadBody(body: UploadFileBody) {
	if (
		body instanceof Uint8Array ||
		typeof body === "string" ||
		Buffer.isBuffer(body)
	) {
		return body;
	}

	return Buffer.from(body);
}
