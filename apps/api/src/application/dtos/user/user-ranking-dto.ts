import type { UserRanking } from "../../../infrastructure/entity/types/user/user-ranking.type.js";

export class UserRankingDTO {
	rank: number;
	user: {
		id: string;
		name: string;
		avatar?: string;
	};
	totalScore: number;
	totalExams: number;
	averageScore: number;
	lastSubmitDate: Date;

	constructor(data: UserRanking) {
		this.rank = data.rank;
		this.user = {
			id: data.user.id,
			name: data.user.name,
			avatar: data.user.avatar,
		};
		this.totalScore = data.totalScore;
		this.totalExams = data.totalExams;
		this.averageScore = data.averageScore;
		this.lastSubmitDate = data.lastSubmitDate;
	}

	static forList(rankings: UserRanking[]) {
		return rankings.map((ranking) => new UserRankingDTO(ranking).toJSON());
	}

	static forDetail(ranking: UserRanking) {
		return new UserRankingDTO(ranking).toJSON();
	}

	private toJSON() {
		return {
			rank: this.rank,
			user: this.user,
			totalScore: this.totalScore,
			totalExams: this.totalExams,
			averageScore: this.averageScore,
			lastSubmitDate: this.lastSubmitDate,
		};
	}
}
