import type { UserRanking } from "../../types/user/user-ranking.type.js";

export interface IUserRanking {
	getUserRankings(classId: string): Promise<UserRanking[]>;
	getUserRank(userId: string, classId: string): Promise<UserRanking | null>;
}
