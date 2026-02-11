import type {
	DiagnosisChoice,
	DiagnosisQuestion,
	MizajCategory,
} from "../../../../generated/prisma/client.js";

export class DiagnosisQuestionDTO {
	private question: DiagnosisQuestion & {
		choices?: (DiagnosisChoice & { mizajCategory?: MizajCategory })[];
	};

	constructor(question: DiagnosisQuestionDTO["question"]) {
		this.question = question;
	}

	forList() {
		return {
			id: this.question.id,
			text: this.question.text,
			category: this.question.category,
			choices:
				this.question.choices?.map((c) => ({
					id: c.id,
					text: c.label,
				})) ?? [],
		};
	}
}
