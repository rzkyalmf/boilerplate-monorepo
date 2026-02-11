import type {
	User,
	VerificationCode,
} from "../../../../../generated/prisma/client.js";

export type CreateUser = Pick<
	User,
	"name" | "email" | "phoneNumber" | "password" | "referredByAffiliateId"
>;

export type UpdateUser = Partial<User>;

export type UpdateProfilePayload = {
	name?: string;
	phoneNumber?: string | null;
	avatarUrl?: string | null;
};

export type UserWithVerificationCode = User & {
	verificationCode?: Pick<VerificationCode, "code"> | null;
};
