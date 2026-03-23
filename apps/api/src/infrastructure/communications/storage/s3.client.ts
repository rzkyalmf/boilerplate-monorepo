import { S3Client } from "@aws-sdk/client-s3";
import { StorageError } from "../../../application/communications/storage/errors/storage.error.js";

let s3Client: S3Client | null = null;

export function getS3Client() {
	if (s3Client) {
		return s3Client;
	}

	const endpoint = (process.env.MINIO_ENDPOINT ?? "").trim();
	const accessKeyId = (process.env.MINIO_ACCESS_KEY ?? "").trim();
	const secretAccessKey = (process.env.MINIO_SECRET_KEY ?? "").trim();
	const region = (process.env.MINIO_REGION ?? "apac").trim();

	if (!endpoint || !accessKeyId || !secretAccessKey) {
		throw new StorageError(
			"MINIO_ENDPOINT, MINIO_ACCESS_KEY, MINIO_SECRET_KEY wajib diset",
		);
	}

	s3Client = new S3Client({
		region,
		endpoint,
		credentials: {
			accessKeyId,
			secretAccessKey,
		},
		forcePathStyle: true,
	});

	return s3Client;
}
