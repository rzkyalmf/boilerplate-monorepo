import { describe, expect, it } from "vitest";
import {
	AppError,
	NotFoundError,
	toHttpErrorResponse,
	ValidationError,
} from "../src/shared/errors/app-error.js";

describe("toHttpErrorResponse", () => {
	it("maps AppError correctly", () => {
		const error = new NotFoundError("Data tidak ada");

		const response = toHttpErrorResponse(error);

		expect(response.statusCode).toBe(404);
		expect(response.body).toEqual({
			status: "error",
			message: "Data tidak ada",
			code: "NOT_FOUND",
		});
	});

	it("maps unknown error to 500 response", () => {
		const response = toHttpErrorResponse(new Error("Oops"));

		expect(response.statusCode).toBe(500);
		expect(response.body).toEqual({
			status: "error",
			message: "Oops",
			code: "INTERNAL_SERVER_ERROR",
		});
	});

	it("preserves custom AppError code and status", () => {
		const error = new AppError("Conflict", 409, "CONFLICT");
		const response = toHttpErrorResponse(error);

		expect(response.statusCode).toBe(409);
		expect(response.body.code).toBe("CONFLICT");
	});

	it("supports ValidationError defaults", () => {
		const response = toHttpErrorResponse(new ValidationError("Data invalid"));

		expect(response.statusCode).toBe(400);
		expect(response.body.code).toBe("VALIDATION_ERROR");
	});
});
