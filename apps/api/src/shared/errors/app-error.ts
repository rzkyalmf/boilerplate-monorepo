export class AppError extends Error {
	constructor(
		message: string,
		public readonly status: number,
		public readonly code: string,
	) {
		super(message);
	}
}

export class NotFoundError extends AppError {
	constructor(message: string) {
		super(message, 404, "NOT_FOUND");
	}
}

export class ValidationError extends AppError {
	constructor(message: string) {
		super(message, 400, "VALIDATION_ERROR");
	}
}

export type HttpErrorResponse = {
	statusCode: number;
	body: {
		status: "error";
		message: string;
		code: string;
	};
};

export function toHttpErrorResponse(error: unknown): HttpErrorResponse {
	if (error instanceof AppError) {
		return {
			statusCode: error.status,
			body: {
				status: "error",
				message: error.message,
				code: error.code,
			},
		};
	}

	return {
		statusCode: 500,
		body: {
			status: "error",
			message: error instanceof Error ? error.message : "Internal server error",
			code: "INTERNAL_SERVER_ERROR",
		},
	};
}
