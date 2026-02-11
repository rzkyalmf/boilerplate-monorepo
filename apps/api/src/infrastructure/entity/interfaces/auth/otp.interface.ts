import type { VerificationCode } from "../../../../../generated/prisma/client.js";
import type { CreateOTP, UpdateOTP } from "../../types/auth/otp.type.js";

// Interface Authentication
export interface ICodeOtp {
	getOne: (userIdorCode: string) => Promise<VerificationCode>;
	create: (data: CreateOTP) => Promise<VerificationCode>;
	update: (id: string, data: UpdateOTP) => Promise<VerificationCode>;
	delete: (id: string) => Promise<void>;
}

export interface ITokenBlacklist {
	isBlacklisted(token: string): Promise<boolean>;
	addToBlacklist(token: string): Promise<void>;
}
