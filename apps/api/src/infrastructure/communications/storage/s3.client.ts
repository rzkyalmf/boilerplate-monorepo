import { S3Client } from "@aws-sdk/client-s3";
import "dotenv/config"; // Ensure env vars are loaded before S3Client initialization

// MinIO/S3 client configuration placed in infrastructure layer
// Ensure these envs are set: MINIO_ENDPOINT, MINIO_ACCESS_KEY, MINIO_SECRET_KEY, MINIO_REGION
export const s3Client = new S3Client({
	region: process.env.MINIO_REGION ?? "apac",
	endpoint: (process.env.MINIO_ENDPOINT ?? "").trim(),
	credentials: {
		accessKeyId: (process.env.MINIO_ACCESS_KEY ?? "").trim(),
		secretAccessKey: (process.env.MINIO_SECRET_KEY ?? "").trim(),
	},
	forcePathStyle: true,
});
