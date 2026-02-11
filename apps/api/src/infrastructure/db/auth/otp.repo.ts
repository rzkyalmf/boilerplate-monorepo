import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { ICodeOtp } from "../../entity/interfaces/auth/otp.interface.js";
import type { CreateOTP, UpdateOTP } from "../../entity/types/auth/otp.type.js";

@injectable()
export class OtpRepository implements ICodeOtp {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getOne(userIdorCode: string) {
		try {
			const data = await this.prisma.verificationCode.findFirst({
				where: {
					OR: [
						{
							userId: userIdorCode,
						},
						{
							code: userIdorCode,
						},
					],
				},
			});

			if (!data) {
				throw new NotFoundError("Data not founds");
			}

			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}

			throw new DBError("Failed to retrieve OTP from database");
		}
	}

	async create(data: CreateOTP) {
		try {
			const newCode = await this.prisma.verificationCode.upsert({
				where: {
					userId: data.userId,
				},
				update: {
					code: data.code,
				},
				create: data,
			});

			return newCode;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("OTP for this email already exists");
				}
				throw new DBError("Failed to create OTP in database");
			}

			throw new DBError("Unexpected error occurred while creating OTP");
		}
	}

	async update(otpId: string, data: UpdateOTP) {
		try {
			const updatedOtp = await this.prisma.verificationCode.update({
				where: {
					id: otpId,
				},
				data,
			});

			return updatedOtp;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("OTP not found");
				}
				throw new DBError("Failed to update OTP in database");
			}

			throw new DBError("Unexpected error occurred while updating OTP");
		}
	}

	async delete(otpId: string) {
		try {
			await this.prisma.verificationCode.delete({
				where: {
					id: otpId,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("OTP not found");
				}
				throw new DBError("Failed to delete OTP from database");
			}

			throw new DBError("Unexpected error occurred while deleting OTP");
		}
	}
}
