import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IUserRanking } from "../../entity/interfaces/user/user-ranking.interface.js";

@injectable()
export class UserRankingRepository implements IUserRanking {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getUserRankings(classId: string) {
		try {
			// Get user statistics grouped by chapter from exam submissions
			const userStats = await this.prisma.user.findMany({
				where: {
					examSubmissions: {
						some: {
							exam: {
								chapter: {
									premiumClassId: classId,
								},
							},
						}, // Only users who have submitted exams for this class
					},
				},
				select: {
					id: true,
					name: true,
					avatarUrl: true,
					examSubmissions: {
						where: {
							exam: {
								chapter: {
									premiumClassId: classId,
								},
							},
						},
						select: {
							score: true,
							submittedAt: true,
							exam: {
								select: {
									chapter: {
										select: {
											id: true,
											premiumClassId: true,
										},
									},
								},
							},
						},
						orderBy: {
							submittedAt: "desc",
						},
					},
				},
			});

			// Calculate rankings based on total score per chapter
			const rankings = userStats
				.map((user) => {
					// Group submissions by chapter
					const chapterScores = new Map<string, number>();
					let lastSubmitDate = new Date(0);

					for (const submission of user.examSubmissions) {
						const chapterId = submission.exam.chapter.id;
						chapterScores.set(chapterId, submission.score);

						if (submission.submittedAt > lastSubmitDate) {
							lastSubmitDate = submission.submittedAt;
						}
					}

					// Calculate total score from all chapters
					const totalScore = Array.from(chapterScores.values()).reduce(
						(sum, score) => sum + score,
						0,
					);
					const totalExams = chapterScores.size;
					const averageScore = totalExams > 0 ? totalScore / totalExams : 0;

					return {
						rank: 0, // Will be set after sorting
						user: {
							id: user.id,
							name: user.name,
							avatar: user.avatarUrl || "",
						},
						totalScore,
						totalExams,
						averageScore: Math.round(averageScore * 100) / 100,
						lastSubmitDate,
					};
				})
				// Sort by total score (descending), then by average score (descending), then by earliest submit time (ascending)
				.sort((a, b) => {
					if (b.totalScore !== a.totalScore) {
						return b.totalScore - a.totalScore;
					}
					if (b.averageScore !== a.averageScore) {
						return b.averageScore - a.averageScore;
					}
					// Earlier submit time gets higher rank (ascending order)
					return a.lastSubmitDate.getTime() - b.lastSubmitDate.getTime();
				})
				// Assign ranks
				.map((user, index) => ({
					...user,
					rank: index + 1,
				}));

			return rankings;
		} catch (error) {
			console.error(`${this.constructor.name}.getUserRankings failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve user rankings from database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving user rankings",
			);
		}
	}

	async getUserRank(userId: string, classId: string) {
		try {
			const allRankings = await this.getUserRankings(classId);
			return allRankings.find((ranking) => ranking.user.id === userId) || null;
		} catch (error) {
			console.error(`${this.constructor.name}.getUserRank failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve user rank from database");
			}
			throw new DBError("Unexpected error occurred while retrieving user rank");
		}
	}
}
