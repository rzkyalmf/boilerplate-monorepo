import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	DBError,
	ValidationError,
} from "../../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../../infrastructure/entity/injection-tokens.js";
import type { IChoice } from "../../../../infrastructure/entity/interfaces/course/choice.interface.js";
import type { IExam } from "../../../../infrastructure/entity/interfaces/course/exam.interface.js";
import type { IExamSubmission } from "../../../../infrastructure/entity/interfaces/course/exam-submission.interface.js";
import type { IQuestion } from "../../../../infrastructure/entity/interfaces/course/question.interface.js";
import type { CreateExamSubmission } from "../../../../infrastructure/entity/types/course/exam-submission.type.js";

interface SubmitExamRequest {
	userId: string;
	examId: string;
	answers: Array<{
		questionId: string;
		choiceId: string;
	}>;
}

@injectable()
export class ExamSubmissionServices {
	constructor(
		@inject(TYPES.examSubmissionRepo)
		private examSubmissionRepo: IExamSubmission,
		@inject(TYPES.examRepo) private examRepo: IExam,
		@inject(TYPES.questionRepo) private questionRepo: IQuestion,
		@inject(TYPES.choiceRepo) private choiceRepo: IChoice,
	) {}

	async submitExam(data: SubmitExamRequest) {
		try {
			// Check if user already submitted this exam
			const existingSubmission = await this.examSubmissionRepo.getByUserAndExam(
				data.userId,
				data.examId,
			);

			if (existingSubmission) {
				throw new ValidationError("User has already submitted this exam");
			}

			// Validate exam exists
			const exam = await this.examRepo.getOne(data.examId);
			if (!exam) {
				throw new ValidationError("Exam not found");
			}

			// Get all questions for this exam
			const questions = await this.questionRepo.getAllByExamId(data.examId);
			if (!questions || questions.length === 0) {
				throw new ValidationError("No questions found for this exam");
			}

			// Validate all submitted answers
			const questionIds = questions.map((q) => q.id);
			const submittedQuestionIds = data.answers.map((a) => a.questionId);

			// Check if all questions are answered
			const missingQuestions = questionIds.filter(
				(qId) => !submittedQuestionIds.includes(qId),
			);
			if (missingQuestions.length > 0) {
				throw new ValidationError(
					`Missing answers for questions: ${missingQuestions.join(", ")}`,
				);
			}

			// Check for extra questions
			const extraQuestions = submittedQuestionIds.filter(
				(qId) => !questionIds.includes(qId),
			);
			if (extraQuestions.length > 0) {
				throw new ValidationError(
					`Invalid questions submitted: ${extraQuestions.join(", ")}`,
				);
			}

			// Validate choices and calculate score
			let correctAnswers = 0;
			const processedAnswers = [];

			for (const answer of data.answers) {
				// Validate choice exists and belongs to the question
				const choice = await this.choiceRepo.getOne(answer.choiceId);
				if (!choice) {
					throw new ValidationError(`Choice ${answer.choiceId} not found`);
				}

				if (choice.questionId !== answer.questionId) {
					throw new ValidationError(
						`Choice ${answer.choiceId} does not belong to question ${answer.questionId}`,
					);
				}

				const isCorrect = choice.isCorrect;
				if (isCorrect) {
					correctAnswers++;
				}

				processedAnswers.push({
					questionId: answer.questionId,
					choiceId: answer.choiceId,
					isCorrect,
				});
			}

			// Calculate score (percentage)
			const score = Math.round((correctAnswers / questions.length) * 100);

			// Create submission data
			const submissionData: CreateExamSubmission = {
				userId: data.userId,
				examId: data.examId,
				score,
				totalQuestions: questions.length,
				correctAnswers,
				answers: processedAnswers,
			};

			// Save submission
			const submission = await this.examSubmissionRepo.create(submissionData);

			return {
				id: submission.id,
				score,
				totalQuestions: questions.length,
				correctAnswers,
				submittedAt: submission.submittedAt,
			};
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getSubmissionByUserAndExam(userId: string, examId: string) {
		try {
			const submission = await this.examSubmissionRepo.getByUserAndExam(
				userId,
				examId,
			);

			if (!submission) {
				return null;
			}

			return submission;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllSubmissionsByUserId(userId: string) {
		try {
			const submissions = await this.examSubmissionRepo.getAllByUserId(userId);

			return submissions;
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}
}
