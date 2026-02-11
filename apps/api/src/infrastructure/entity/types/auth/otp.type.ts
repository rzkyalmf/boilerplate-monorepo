import type { VerificationCode } from "../../../../../generated/prisma/client.js";

// Type Authentication
export type CreateOTP = Omit<
	VerificationCode,
	"id" | "createdAt" | "lastSentAt"
>;
export type UpdateOTP = Partial<VerificationCode>;
