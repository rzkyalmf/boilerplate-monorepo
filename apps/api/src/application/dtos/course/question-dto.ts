import type { Choice, Question } from "../../../../generated/prisma/client.js";

export class QuestionDTO {
	private question: Question & { choices?: Choice[] }; // optional

	constructor(question: QuestionDTO["question"]) {
		this.question = question;
	}

	forList() {
		return {
			id: this.question.id,
			text: this.question.text,
			choices:
				this.question.choices?.map((c) => ({
					id: c.id,
					text: c.text,
					isCorrect: c.isCorrect,
				})) ?? [],
		};
	}
}
