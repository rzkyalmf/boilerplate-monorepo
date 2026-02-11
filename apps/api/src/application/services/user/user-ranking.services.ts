import "reflect-metadata";

import { inject, injectable } from "inversify";
import { DBError } from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IUserRanking } from "../../../infrastructure/entity/interfaces/user/user-ranking.interface.js";
import { UserRankingDTO } from "../../dtos/user/user-ranking-dto.js";

@injectable()
export class UserRankingServices {
	constructor(
		@inject(TYPES.userRankingRepo) private userRankingRepo: IUserRanking,
	) {}

	async getUserRankings(classId: string) {
		try {
			const rankings = await this.userRankingRepo.getUserRankings(classId);
			return UserRankingDTO.forList(rankings);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getUserRank(userId: string, classId: string) {
		try {
			const ranking = await this.userRankingRepo.getUserRank(userId, classId);
			if (!ranking) {
				return null;
			}
			return UserRankingDTO.forDetail(ranking);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
