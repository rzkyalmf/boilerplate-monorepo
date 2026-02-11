export interface UploadFileArgs {
	key: string;
	folder: string;
	bucket?: string;
	body: File | Uint8Array;
}

export interface DeleteFileArgs {
	key: string;
	folder: string;
	bucket?: string;
}

export interface GetSignedUrlArgs {
	key: string;
	folder: string;
	bucket?: string;
	expiresInSeconds?: number;
}

export interface IStorageService {
	uploadFile(
		args: UploadFileArgs,
	): Promise<{ success: boolean; data: unknown }>;
	deleteFile(
		args: DeleteFileArgs,
	): Promise<{ success: boolean; data: unknown }>;
	getSignedUrl(args: GetSignedUrlArgs): Promise<string>;
}
