import {
	type Batch,
	type BatchPremiumClass,
	type Chapter,
	type Lesson,
	type PremiumClass,
	type PremiumClassAccess,
	TypeClass,
} from "../../../../generated/prisma/client.js";

export class PremiumClassAccessDTO {
	private classAccess: PremiumClassAccess & {
		batchPremiumClass?: BatchPremiumClass & {
			premiumClass: PremiumClass & {
				chapter: (Chapter & {
					lessons: Lesson[];
				})[];
			};
			batch: Batch;
		};
	};

	constructor(classAccess: PremiumClassAccessDTO["classAccess"]) {
		this.classAccess = classAccess;
	}

	forDetail() {
		const premiumClass = this.classAccess.batchPremiumClass?.premiumClass;
		const totalLessons = premiumClass?.chapter.flatMap((c) => c.lessons).length;
		const totalDuration = premiumClass?.chapter
			.flatMap((c) => c.lessons)
			.reduce((acc, lesson) => acc + lesson.time, 0);

		const typeClass =
			premiumClass?.type === TypeClass.INTENSIF
				? "Intensif"
				: premiumClass?.type === TypeClass.PRAKTIKUM
					? "Praktikum"
					: "Tambahan";

		return {
			id: this.classAccess.id,
			batchPremiumClassId: this.classAccess.batchPremiumClassId,
			onBanned: this.classAccess.onBanned,
			typeClass,
			title: this.classAccess.batchPremiumClass?.premiumClass.title,
			level: this.classAccess.batchPremiumClass?.premiumClass.level,
			batchName: this.classAccess.batchPremiumClass?.batch.batchName,
			slug: this.classAccess.batchPremiumClass?.premiumClass.slug,
			totalLessons,
			totalDuration,
		};
	}
}
