import { AppError } from "../../../../shared/errors/app-error.js";

export class StorageError extends AppError {
	constructor(message: string) {
		super(message, 500, "STORAGE_ERROR");
	}
}
