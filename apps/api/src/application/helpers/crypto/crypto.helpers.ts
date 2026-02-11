import * as crypto from "node:crypto";

/**
 * Generate random code with specified number of digits
 * @param digits - Number of digits for the code (default: 6)
 * @returns Random code as string
 */
export const generateRandomCode = (digits = 6): string => {
	if (digits < 1 || digits > 10) {
		throw new Error("Digits must be between 1 and 10");
	}

	const min = 10 ** (digits - 1);
	const max = 10 ** digits - 1;

	return crypto.randomInt(min, max + 1).toString();
};

/**
 * Generate random uppercase alphanumeric string
 * @param length - Number of characters for the string (default: 6)
 * @returns Random uppercase alphanumeric string (A-Z, 0-9)
 */
export const generateRandomAlphaNumeric = (length = 6): string => {
	if (length < 1 || length > 32) {
		throw new Error("Length must be between 1 and 32");
	}
	const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	const bytes = crypto.randomBytes(length);
	let result = "";
	for (let i = 0; i < length; i++) {
		result += chars[bytes[i] % chars.length];
	}
	return result;
};
