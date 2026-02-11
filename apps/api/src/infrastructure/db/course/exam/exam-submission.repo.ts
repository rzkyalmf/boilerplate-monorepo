import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type { IExamSubmission } from "../../../entity/interfaces/course/exam-submission.interface.js";
import type {
	CreateExamAnswer,
	CreateExamSubmission,
} from "../../../entity/types/course/exam-submission.type.js";

@injectable()
export class ExamSubmissionRepository implements IExamSubmission {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async getAll() {
		try {
			const data = await this.prisma.examSubmission.findMany({
				include: {
					user: {
						select: {
							id: true,
							name: true,
							email: true,
						},
					},
					exam: {
						select: {
							id: true,
							chapter: {
								select: {
									title: true,
									slug: true,
								},
							},
						},
					},
					answers: {
						include: {
							question: {
								select: {
									id: true,
									text: true,
								},
							},
							choice: {
								select: {
									id: true,
									text: true,
									isCorrect: true,
								},
							},
						},
					},
				},
			});
			return data;
		} catch (error) {
			console.error(`${this.constructor.name}.getAll failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to retrieve exam submissions from database");
			}

			throw new DBError(
				"Unexpected error occurred while retrieving exam submissions",
			);
		}
	}

	async getByUserAndExam(userId: string, examId: string) {
		try {
			const submission = await this.prisma.examSubmission.findUnique({
				where: {
					userId_examId: {
						userId,
						examId,
					},
				},
				include: {
					exam: {
						select: {
							id: true,
							showResult: true,
							chapter: {
								select: {
									title: true,
									slug: true,
								},
							},
						},
					},
					answers: {
						include: {
							question: {
								select: {
									id: true,
									text: true,
								},
							},
							choice: {
								select: {
									id: true,
									text: true,
									isCorrect: true,
								},
							},
						},
					},
				},
			});

			return submission;
		} catch (error) {
			console.error(`${this.constructor.name}.getByUserAndExam failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve exam submission by user and exam from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving exam submission",
			);
		}
	}

	async getAllByUserId(userId: string) {
		try {
			const submissions = await this.prisma.examSubmission.findMany({
				where: {
					userId,
				},
				include: {
					exam: {
						select: {
							id: true,
							chapter: {
								select: {
									title: true,
									slug: true,
								},
							},
						},
					},
				},
				orderBy: {
					submittedAt: "desc",
				},
			});

			return submissions;
		} catch (error) {
			console.error(`${this.constructor.name}.getAllByUserId failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to retrieve user exam submissions from database",
				);
			}

			throw new DBError(
				"Unexpected error occurred while retrieving user exam submissions",
			);
		}
	}

	async create(data: CreateExamSubmission) {
		try {
			const submission = await this.prisma.examSubmission.create({
				data: {
					userId: data.userId,
					examId: data.examId,
					score: data.score,
					totalQuestions: data.totalQuestions,
					correctAnswers: data.correctAnswers,
					answers: {
						create: data.answers.map((answer: CreateExamAnswer) => ({
							questionId: answer.questionId,
							choiceId: answer.choiceId,
							isCorrect: answer.isCorrect,
						})),
					},
				},
				include: {
					answers: true,
				},
			});

			return submission;
		} catch (error) {
			console.error(`${this.constructor.name}.create failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2002") {
					throw new DBError("User has already submitted this exam");
				}
				throw new DBError("Failed to create exam submission in database");
			}

			throw new DBError(
				"Unexpected error occurred while creating exam submission",
			);
		}
	}

	async delete(id: string) {
		try {
			await this.prisma.examSubmission.delete({
				where: {
					id,
				},
			});
		} catch (error) {
			console.error(`${this.constructor.name}.delete failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Exam submission not found");
				}
				throw new DBError("Failed to delete exam submission from database");
			}

			throw new DBError(
				"Unexpected error occurred while deleting exam submission",
			);
		}
	}
}
