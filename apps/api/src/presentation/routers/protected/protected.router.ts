import { Elysia } from "elysia";
import { affiliateRouter } from "./affiliate/affiliate.router.js";
import { certificateRouter } from "./certificate/certificate.router.js";
import { contentLinkRouter } from "./content/content-link.router.js";
import { batchRouter } from "./course/batch/batch.router.js";
import { batchPremiumClassRouter } from "./course/batch/batch-premium-class.router.js";
import { chapterRouter } from "./course/chapter/chapter.router.js";
import { examRouter } from "./course/exam/exam.router.js";
import { examSubmissionRouter } from "./course/exam/exam-submission.router.js";
import { questionRouter } from "./course/exam/question.router.js";
import { lessonRouter } from "./course/lesson/lesson.router.js";
import { lessonProgressRouter } from "./course/lesson-progress/lesson-progress.js";
import { premiumClassRouter } from "./course/premium-class/premium-class.router.js";
import { premiumClassAccessRouter } from "./course/premium-class/premium-class-access.js";
import { qnaRouter } from "./course/qna/qna.router.js";
import { diagnosisRouter } from "./diagnosis/diagnosis.router.js";
import { diagnosisQuestionRouter } from "./diagnosis/diagnosis-questions.router.js";
import { diseaseRouter } from "./diagnosis/disease.router.js";
import { freeMizajAccessProtectedRouter } from "./diagnosis/free-mizaj-access.router.js";
import { indicationCategoryRouter } from "./diagnosis/indication-category.router.js";
import { mentorNoteRouter } from "./diagnosis/mentor-note.router.js";
import { mizajCategoryRouter } from "./diagnosis/mizaj-category.router.js";
import { tensiRouter } from "./diagnosis/tensi.router.js";
import { tensiFormulaRouter } from "./diagnosis/tensi-formula.router.js";
import { treatmentFormulaRouter } from "./diagnosis/treatment-formula.router.js";
import { ebookRouter } from "./ebook/ebook.router.js";
import { ebookPurchaseRouter } from "./ebook/ebook-purchase.router.js";
import { fileRouter } from "./storage/file.router.js";
import { transactionInstallmentPaymentRouter } from "./transaction/installment-payment.router.js";
import { pointTransactionRouter } from "./transaction/point-transaction.router.js";
import { transactionPremiumClassRouter } from "./transaction/transaction-premium-class.router.js";
import { userProfileRouter } from "./user/user-profile.router.js";
import { userRankingRouter } from "./user/user-ranking.router.js";
import { webhooksRouter } from "./webhook/webhooks.router.js";

export const protectedRouter = new Elysia({ prefix: "/v1" })
	.use(webhooksRouter)
	.use(fileRouter)
	.use(ebookRouter)
	.use(ebookPurchaseRouter)
	.use(certificateRouter)
	.use(qnaRouter)
	.use(premiumClassRouter)
	.use(batchRouter)
	.use(chapterRouter)
	.use(lessonRouter)
	.use(lessonProgressRouter)
	.use(questionRouter)
	.use(examRouter)
	.use(examSubmissionRouter)
	.use(batchPremiumClassRouter)
	.use(transactionPremiumClassRouter)
	.use(transactionInstallmentPaymentRouter)
	.use(pointTransactionRouter)
	.use(premiumClassAccessRouter)
	.use(userProfileRouter)
	.use(userRankingRouter)
	.use(diagnosisQuestionRouter)
	.use(diagnosisRouter)
	.use(mentorNoteRouter)
	.use(tensiRouter)
	.use(tensiFormulaRouter)
	.use(treatmentFormulaRouter)
	.use(mizajCategoryRouter)
	.use(indicationCategoryRouter)
	.use(diseaseRouter)
	.use(freeMizajAccessProtectedRouter)
	.use(affiliateRouter)
	.use(contentLinkRouter);
