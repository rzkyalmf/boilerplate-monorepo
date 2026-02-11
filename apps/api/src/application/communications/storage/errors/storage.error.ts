export class StorageError extends Error {
	public status: number;
	public code: "STORAGE_ERROR";

	constructor(message: string) {
		super(message);
		this.status = 500;
		this.code = "STORAGE_ERROR";
	}
}
