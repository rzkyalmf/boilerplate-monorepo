import { AppError } from "../../../../shared/errors/app-error.js";

export class EmailError extends AppError {
	constructor(message: string) {
		super(message, 500, "EMAIL_ERROR");
	}
}
