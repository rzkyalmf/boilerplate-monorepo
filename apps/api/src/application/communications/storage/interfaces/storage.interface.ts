export type UploadFileBody = string | Uint8Array | Buffer | ArrayBuffer;

export interface UploadFileArgs {
	key: string;
	folder?: string;
	bucket?: string;
	body: UploadFileBody;
	contentType?: string;
}

export interface DeleteFileArgs {
	key: string;
	folder?: string;
	bucket?: string;
}

export interface GetSignedUrlArgs {
	key: string;
	folder?: string;
	bucket?: string;
	expiresInSeconds?: number;
}

export interface IStorageService {
	uploadFile(
		args: UploadFileArgs,
	): Promise<{ success: boolean; data: unknown; objectKey: string }>;
	deleteFile(
		args: DeleteFileArgs,
	): Promise<{ success: boolean; data: unknown; objectKey: string }>;
	getSignedUrl(args: GetSignedUrlArgs): Promise<string>;
}
