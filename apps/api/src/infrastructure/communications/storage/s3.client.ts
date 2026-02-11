import { S3Client } from "@aws-sdk/client-s3";

// MinIO/S3 client configuration placed in infrastructure layer
// Ensure these envs are set: MINIO_ENDPOINT, MINIO_ACCESS_KEY, MINIO_SECRET_KEY, MINIO_REGION
export const s3Client = new S3Client({
	region: "apac",
	endpoint: process.env.MINIO_ENDPOINT,
	credentials: {
		accessKeyId: process.env.MINIO_ACCESS_KEY ?? "",
		secretAccessKey: process.env.MINIO_SECRET_KEY ?? "",
	},
	forcePathStyle: true,
});
