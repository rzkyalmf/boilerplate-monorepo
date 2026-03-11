import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import {
	AutorizationError,
	DBError,
	NotFoundError,
} from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { ITokenBlacklist } from "../../entity/interfaces/auth/otp.interface.js";

@injectable()
export class TokenBlacklistRepository implements ITokenBlacklist {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async isBlacklisted(token: string) {
		const blacklisted = await this.prisma.tokenBlacklist.findUnique({
			where: { token },
		});

		if (blacklisted) {
			throw new AutorizationError("token is blacklisted");
		}

		return false;
	}

	async addToBlacklist(token: string) {
		try {
			await this.prisma.tokenBlacklist.create({
				data: {
					token,
					expiredAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.addToBlacklist failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new NotFoundError("Token already blacklisted");
				}
			}
			throw new DBError("Failed to add token to blacklist in database");
		}
	}
}
