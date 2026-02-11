import * as crypto from "node:crypto";
import * as argon2 from "argon2";
import { NotFoundError } from "elysia";
import { inject, injectable } from "inversify";
import "reflect-metadata";
import { AutorizationError } from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IAffiliateCode } from "../../../infrastructure/entity/interfaces/affiliate/affiliate-code.interface.js";
import type {
	ICodeOtp,
	ITokenBlacklist,
} from "../../../infrastructure/entity/interfaces/auth/otp.interface.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import type { IEmailService } from "../../communications/mail/interfaces/email.interface.js";
import { generateRandomCode } from "../../helpers/crypto/crypto.helpers.js";
import { JWTError } from "../../security/jwt/errors/jwt.error.js";
import type { IJWT } from "../../security/jwt/interfaces/jwt.interface.js";

@injectable()
export class AuthServices {
	constructor(
		@inject(TYPES.userRepo) private userRepo: IUser,
		@inject(TYPES.otpRepo) private OtpRepo: ICodeOtp,
		@inject(TYPES.emailServices) private emailServices: IEmailService,
		@inject(TYPES.jwt) private jwt: IJWT,
		@inject(TYPES.tokenBlacklist) private tokenBlacklist: ITokenBlacklist,
		@inject(TYPES.affiliateCodeRepo) private affiliateCodeRepo: IAffiliateCode,
	) {}

	async registerUser(
		name: string,
		email: string,
		phoneNumber: string,
		password: string,
		referralCode?: string,
	) {
		try {
			const hashedPassword = await argon2.hash(password);

			const existingUser = await this.userRepo.checkEmailExists(email);

			if (existingUser?.isVerified) {
				throw new AutorizationError("Email User sudah terdaftar");
			}

			if (existingUser && !existingUser.isVerified) {
				await this.userRepo.delete(existingUser.id);
			}

			const affiliateCode = await this.affiliateCodeRepo.getByCode(
				referralCode || "",
			);

			const newUser = await this.userRepo.create({
				name,
				email: email.toLowerCase(),
				phoneNumber,
				password: hashedPassword,
				referredByAffiliateId: affiliateCode?.id || null,
			});

			const otp = await this.OtpRepo.create({
				userId: newUser.id,
				code: generateRandomCode(6),
			});

			const token = await this.jwt.sign({
				id: newUser.id,
				role: newUser.role,
				type: "register-user",
			});

			await this.emailServices.sendVerificationCode(token, otp.code);

			return token;
		} catch (error) {
			if (error instanceof AutorizationError) {
				throw error;
			}
			throw error;
		}
	}

	async verifyRegistration(token: string, code: string) {
		try {
			const payload = await this.jwt.verify(token);
			const user = await this.userRepo.getOne(payload.id);

			if (user.isVerified) {
				throw new AutorizationError("User already verified");
			}

			const otp = await this.OtpRepo.getOne(code);

			if (otp.userId !== user.id) {
				throw new AutorizationError("Kode OTP Salah");
			}

			await this.OtpRepo.delete(otp.id);
			await this.userRepo.update(payload.id, { isVerified: true });

			await this.emailServices.sendVerificationSuccessEmail(user.email);

			const Logintoken = await this.jwt.sign({
				id: user.id,
				role: user.role,

				type: "login",
			});

			return {
				Logintoken,
			};
		} catch (error) {
			if (error instanceof NotFoundError) {
				throw new AutorizationError("Kode OTP Salah");
			}

			if (error instanceof JWTError) {
				throw new AutorizationError("Verification Error");
			}

			throw error;
		}
	}

	async loginUser(email: string, password: string) {
		try {
			const user = await this.userRepo.getOne(email.toLowerCase());

			if (!user.isVerified) {
				throw new AutorizationError(
					"account not verified, check your email for verification",
				);
			}

			if (user.onBanned) {
				throw new AutorizationError("account is banned");
			}

			if (!user.password) {
				throw new AutorizationError("Please login via google account");
			}

			const matchPassword = await argon2.verify(user.password, password);
			if (!matchPassword) {
				throw new AutorizationError("Password Salah");
			}

			const token = await this.jwt.sign({
				id: user.id,
				role: user.role,

				type: "login",
			});

			return {
				token,
			};
		} catch (error) {
			if (error instanceof NotFoundError) {
				throw new AutorizationError("Akun tidak ditemukan");
			}
			throw error;
		}
	}

	async verifyAccessToken(token: string) {
		try {
			await this.tokenBlacklist.isBlacklisted(token);
			const payload = await this.jwt.verify(token);
			const user = await this.userRepo.getOne(payload.id);

			if (!user.isVerified) {
				throw new AutorizationError("account not verified");
			}

			if (user.onBanned) {
				throw new AutorizationError("account is banned");
			}

			return user;
		} catch (error) {
			if (error instanceof JWTError) {
				throw new AutorizationError("Verification Error");
			}
			throw error;
		}
	}

	async logout(token: string) {
		try {
			await this.jwt.verify(token);
			await this.tokenBlacklist.addToBlacklist(token);
		} catch (error) {
			if (error instanceof JWTError) {
				throw new AutorizationError("Verification Error");
			}
			throw error;
		}
	}

	async forgotPassword(email: string) {
		try {
			const user = await this.userRepo.getOne(email.toLowerCase());

			if (!user.isVerified) {
				throw new AutorizationError(
					"Akun belum terverifikasi, cek email atau daftar ulang.",
				);
			}

			if (!user.password) {
				throw new AutorizationError("Please login via google account");
			}

			const generateCode = crypto.randomInt(100000, 999999).toString();
			await this.OtpRepo.create({
				userId: user.id,
				code: generateCode,
			});

			const token = await this.jwt.sign({
				id: user.id,
				role: user.role,

				type: "forgot-password",
			});

			await this.emailServices.sendForgotPasswordCode(token, generateCode);

			return token;
		} catch (error) {
			if (error instanceof NotFoundError) {
				throw new AutorizationError("Email tidak ditemukan");
			}
			throw error;
		}
	}

	async verifyForgotPassword(token: string, code: string) {
		try {
			const payload = await this.jwt.verify(token);
			const user = await this.userRepo.getOne(payload.id);
			const otp = await this.OtpRepo.getOne(code);

			if (otp.userId !== user.id) {
				throw new AutorizationError("Invalid OTP code");
			}

			await this.OtpRepo.delete(otp.id);

			const newToken = await this.jwt.sign({
				id: user.id,
				role: user.role,

				type: "verify-forgot-password",
			});

			return newToken;
		} catch (error) {
			if (error instanceof NotFoundError) {
				throw new AutorizationError("Invalid OTP code");
			}

			if (error instanceof JWTError) {
				throw new AutorizationError("Verification Error");
			}

			throw error;
		}
	}

	async resetPassword(token: string, password: string) {
		try {
			const payload = await this.jwt.verify(token);
			const user = await this.userRepo.getOne(payload.id);

			const hashedPassword = await argon2.hash(password);
			await this.userRepo.update(user.id, {
				password: hashedPassword,
			});

			await this.emailServices.sendPasswordResetSuccessEmail(user.email);

			return;
		} catch (error) {
			if (error instanceof NotFoundError) {
				throw new AutorizationError("Invalid OTP code");
			}

			if (error instanceof JWTError) {
				throw new AutorizationError("Verification Error");
			}
		}
	}
}
