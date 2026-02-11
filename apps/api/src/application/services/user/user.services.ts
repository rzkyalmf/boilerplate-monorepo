import { inject, injectable } from "inversify";
import "reflect-metadata";

import { DBError } from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IUser } from "../../../infrastructure/entity/interfaces/user/user.interface.js";
import type {
	UpdateProfilePayload,
	UserWithVerificationCode,
} from "../../../infrastructure/entity/types/user/user.type.js";
import { RegisteredUserDTO } from "../../dtos/user/registered-user-dto.js";

@injectable()
export class UserServices {
	constructor(@inject(TYPES.userRepo) private userRepo: IUser) {}

	async updateProfile(userId: string, payload: UpdateProfilePayload) {
		try {
			// Hanya izinkan field tertentu untuk diupdate
			const data: UpdateProfilePayload = {};
			if (payload.name !== undefined) data.name = payload.name;
			if (payload.phoneNumber !== undefined)
				data.phoneNumber = payload.phoneNumber;
			if (payload.avatarUrl !== undefined) data.avatarUrl = payload.avatarUrl;

			const updated = await this.userRepo.update(userId, data);
			return {
				id: updated.id,
				name: updated.name,
				email: updated.email,
				phoneNumber: updated.phoneNumber ?? null,
				avatarUrl: updated.avatarUrl ?? null,
				role: updated.role,
				points: updated.points,
				affiliateStatus: updated.affiliateStatus,
			};
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getRegisteredUserByEmail(email: string) {
		try {
			const user = await this.userRepo.getOne(email.toLowerCase());
			const userWithCode = user as UserWithVerificationCode;
			const dto = new RegisteredUserDTO(userWithCode);
			return dto.forList();
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
