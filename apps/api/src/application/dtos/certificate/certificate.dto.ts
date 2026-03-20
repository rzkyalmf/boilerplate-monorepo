import type { RequestStatus } from "../../../../generated/prisma/client.js";
import type { CertificateWithRelations } from "../../../infrastructure/entity/types/certificate/certificate.type.js";

export type CertificateExamSummary = {
	totalExams: number;
	completedExams: number;
	averageScore: number;
	isLocked: boolean;
};

export class CertificateDTO {
	constructor(
		private certificate: CertificateWithRelations,
		private examSummary?: CertificateExamSummary,
	) {}

	forUserList() {
		return {
			certificateId: this.certificate.id,
			status: this.certificate.status,
			course: this.certificate.course
				? {
						id: this.certificate.course.id,
						title: this.certificate.course.title,
						slug: this.certificate.course.slug,
						level: this.certificate.course.level,
					}
				: null,
			examSummary: this.examSummary ?? {
				totalExams: 0,
				completedExams: 0,
				averageScore: 0,
				isLocked: false,
			},
		};
	}

	forAdminList() {
		const status = this.certificate.status as RequestStatus;
		return {
			certificateId: this.certificate.id,
			status,
			course: this.certificate.course
				? {
						id: this.certificate.course.id,
						title: this.certificate.course.title,
						slug: this.certificate.course.slug,
						level: this.certificate.course.level,
					}
				: null,
			user: {
				id: this.certificate.user.id,
				name: this.certificate.user.name,
				email: this.certificate.user.email,
			},
			examSummary: this.examSummary ?? {
				totalExams: 0,
				completedExams: 0,
				averageScore: 0,
				isLocked: false,
			},
		};
	}
}
