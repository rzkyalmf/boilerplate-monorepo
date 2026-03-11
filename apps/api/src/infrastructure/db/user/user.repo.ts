import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	type AffiliateStatus,
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IUser } from "../../entity/interfaces/user/user.interface.js";
import type {
	CreateUser,
	UpdateUser,
} from "../../entity/types/user/user.type.js";

@injectable()
export class UserRepository implements IUser {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getOne(userIdOrEmail: string) {
		try {
			const user = await this.prisma.user.findFirst({
				where: {
					OR: [
						{
							id: userIdOrEmail,
						},
						{
							email: userIdOrEmail,
						},
					],
				},
				include: {
					verificationCode: {
						select: {
							code: true,
						},
					},
				},
			});

			if (!user) {
				throw new NotFoundError("User not found");
			}

			return user;
		} catch (error) {
			console.error(`${this.constructor.name}.getOne failed:`, error);
			if (error instanceof NotFoundError) {
				throw error;
			}
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve user from database");
			}
			throw new DBError("Unexpected error occurred while retrieving user");
		}
	}

	async getAllByAffiliateStatus(status: AffiliateStatus) {
		try {
			const users = await this.prisma.user.findMany({
				where: {
					affiliateStatus: status,
				},
			});

			return users;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByAffiliateStatus failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve users from database");
			}
			throw new DBError("Unexpected error occurred while retrieving users");
		}
	}

	async countActive() {
		try {
			return await this.prisma.user.count({
				where: {
					isVerified: true,
					onBanned: false,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.countActive failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to count active users from database");
			}
			throw new DBError(
				"Unexpected error occurred while counting active users",
			);
		}
	}

	async checkEmailExists(email: string) {
		try {
			const user = await this.prisma.user.findFirst({
				where: {
					email: email,
				},
			});

			return user; // Return user or null, tidak throw error
		} catch (error) {
			console.error(`${this.constructor.name}.checkEmailExists failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to check email in database");
			}
			throw new DBError("Unexpected error occurred while checking email");
		}
	}

	async create(data: CreateUser) {
		try {
			const newUser = await this.prisma.user.create({
				data,
			});

			return newUser;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("User with this email already exists");
				}
				throw new DBError("Failed to create user in database");
			}

			throw new DBError("Unexpected error occurred while creating user");
		}
	}

	async update(userId: string, data: UpdateUser) {
		try {
			const updatedUser = await this.prisma.user.update({
				where: {
					id: userId,
				},
				data,
			});

			return updatedUser;
		} catch (error) {
			console.error(`${this.constructor.name}.update failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to update user in database");
			}
			throw new DBError("Unexpected error occurred while updating user");
		}
	}

	async delete(userId: string) {
		try {
			await this.prisma.user.delete({
				where: {
					id: userId,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to delete user from database");
			}
			throw new DBError("Unexpected error occurred while deleting user");
		}
	}
}
