import { Container } from "inversify";
import { prisma } from "../../utils/prisma.js";
import { AffiliateCodeRepository } from "../infrastructure/db/affiliate/affiliate-code.repo.js";
import { AffiliateCommissionRepository } from "../infrastructure/db/affiliate/affiliate-commission.repo.js";
import { OtpRepository } from "../infrastructure/db/auth/otp.repo.js";
import { TokenBlacklistRepository } from "../infrastructure/db/auth/token.blacklist.repo.js";
import { CertificateRepository } from "../infrastructure/db/certificate/certificate.repo.js";
import { ContentLinkRepository } from "../infrastructure/db/content/content-link.repo.js";
import { BatchRepository } from "../infrastructure/db/course/batch/batch.repo.js";
import { BatchPremiumClassRepository } from "../infrastructure/db/course/batch/batch-premium-class.repo.js";
import { ChapterRepository } from "../infrastructure/db/course/chapter/chapter.repo.js";
import { ChoiceRepository } from "../infrastructure/db/course/exam/choice.repo.js";
import { ExamRepository } from "../infrastructure/db/course/exam/exam.repo.js";
import { ExamSubmissionRepository } from "../infrastructure/db/course/exam/exam-submission.repo.js";
import { QuestionRepository } from "../infrastructure/db/course/exam/question.repo.js";
import { LessonRepository } from "../infrastructure/db/course/lesson/lesson.repo.js";
import { LessonProgressRepository } from "../infrastructure/db/course/lesson-progress/lesson-progress.repo.js";
import { PremiumClassRepository } from "../infrastructure/db/course/premium-class/premium-class.repo.js";
import { PremiumClassAccessRepository } from "../infrastructure/db/course/premium-class/premium-class-access.repo.js";
import { QnaRepository } from "../infrastructure/db/course/qna/qna.repo.js";
import { DiagnosisChoiceRepository } from "../infrastructure/db/diagnosis/diagnosis-choice.repo.js";
import { DiagnosisFormRepository } from "../infrastructure/db/diagnosis/diagnosis-form.repo.js";
import { DiagnosisQuestionRepository } from "../infrastructure/db/diagnosis/diagnosis-question.repo.js";
import { DiseaseRepository } from "../infrastructure/db/diagnosis/disease.repo.js";
import { MentorNoteRepository } from "../infrastructure/db/diagnosis/mentor-note.repo.js";
import { MizajDiagnosisResultRepository } from "../infrastructure/db/diagnosis/mizaj-diagnosis-result.repo.js";
import { TensiFormulaRepository } from "../infrastructure/db/diagnosis/tensi-formula.repo.js";
import { TensiResultRepository } from "../infrastructure/db/diagnosis/tensi-result.repo.js";
import { TreatmentFormulaRepository } from "../infrastructure/db/diagnosis/treatment-formula.repo.js";
import { EbookRepository } from "../infrastructure/db/ebook/ebook.repo.js";
import { EbookPurchaseRepository } from "../infrastructure/db/ebook/ebook-purchase.repo.js";
import { FreeMizajAccessRepository } from "../infrastructure/db/mizaj/free-mizaj-access.repo.js";
import { IndicationCategoryRepository } from "../infrastructure/db/mizaj/indication-category.repo.js";
import { MizajCategoryRepository } from "../infrastructure/db/mizaj/mizaj-category.repo.js";
import { InstallmentPaymentRepository } from "../infrastructure/db/transaction/installment-payment.repo.js";
import { PointTransactionRepository } from "../infrastructure/db/transaction/point-transaction.repo.js";
import { TransactionPremiumClassRepository } from "../infrastructure/db/transaction/transaction-premium-class.repo.js";
import { UserRepository } from "../infrastructure/db/user/user.repo.js";
import { UserRankingRepository } from "../infrastructure/db/user/user-ranking.repo.js";
import { TYPES } from "../infrastructure/entity/injection-tokens.js";
import { EmailServices } from "./communications/mail/mail.services.js";
import { StorageServices } from "./communications/storage/storage.services.js";
import { JWTProvider } from "./security/jwt/jwt.provider.js";
import { AffiliateServices } from "./services/affiliate/affiliate.services.js";
import { AuthServices } from "./services/auth/auth.services.js";
import { CertificateServices } from "./services/certificate/certificate.services.js";
import { ContentLinkServices } from "./services/content/content-link.services.js";
import { BatchServices } from "./services/course/batch/batch.services.js";
import { BatchPremiumClassServices } from "./services/course/batch/batch-premium-class.services.js";
import { ChapterServices } from "./services/course/chapter/chapter.services.js";
import { ExamServices } from "./services/course/exam/exam.services.js";
import { ExamSubmissionServices } from "./services/course/exam/exam-submission.services.js";
import { QuestionServices } from "./services/course/exam/question.services.js";
import { LessonServices } from "./services/course/lesson/lesson.services.js";
import { LessonProgressServices } from "./services/course/lesson-progress/lesson-progress.services.js";
import { PremiumClassServices } from "./services/course/premium-class/premium-class.services.js";
import { PremiumClassAccessServices } from "./services/course/premium-class/premium-class-access.services.js";
import { QnaServices } from "./services/course/qna/qna.services.js";
import { DiagnosisServices } from "./services/diagnosis/diagnosis.services.js";
import { DiagnosisAggregateServices } from "./services/diagnosis/diagnosis-aggregate.services.js";
import { DiagnosisQuestionServices } from "./services/diagnosis/diagnosis-question.services.js";
import { DiseaseServices } from "./services/diagnosis/disease.services.js";
import { FreeMizajAccessServices } from "./services/diagnosis/free-mizaj-access.services.js";
import { IndicationCategoryServices } from "./services/diagnosis/indication-category.services.js";
import { MentorNoteServices } from "./services/diagnosis/mentor-note.services.js";
import { MizajCategoryServices } from "./services/diagnosis/mizaj-category.services.js";
import { TensiServices } from "./services/diagnosis/tensi.services.js";
import { TensiFormulaServices } from "./services/diagnosis/tensi-formula.services.js";
import { TreatmentFormulaServices } from "./services/diagnosis/treatment-formula.services.js";
import { EbookServices } from "./services/ebook/ebook.services.js";
import { EbookPurchaseServices } from "./services/ebook/ebook-purchase.services.js";
import { InstallmentPaymentServices } from "./services/transaction/installmen-payment.services.js";
import { PointTransactionServices } from "./services/transaction/point-transaction.services.js";
import { TransactionPremiumClassServices } from "./services/transaction/transaction-premium-class.services.js";
import { UserServices } from "./services/user/user.services.js";
import { UserRankingServices } from "./services/user/user-ranking.services.js";

const container = new Container();

container.bind(TYPES.prisma).toConstantValue(prisma);

container.bind(TYPES.userRepo).to(UserRepository);
container.bind(TYPES.userRankingRepo).to(UserRankingRepository);
container.bind(TYPES.otpRepo).to(OtpRepository);
container.bind(TYPES.affiliateCodeRepo).to(AffiliateCodeRepository);
container.bind(TYPES.affiliateCommissionRepo).to(AffiliateCommissionRepository);

container.bind(TYPES.premiumClassRepo).to(PremiumClassRepository);
container.bind(TYPES.qnaRepo).to(QnaRepository);
container.bind(TYPES.premiumClassAccessRepo).to(PremiumClassAccessRepository);
container.bind(TYPES.batchRepo).to(BatchRepository);
container.bind(TYPES.batchPremiumClassRepo).to(BatchPremiumClassRepository);
container.bind(TYPES.chapterRepo).to(ChapterRepository);
container.bind(TYPES.lessonRepo).to(LessonRepository);
container.bind(TYPES.lessonProgressRepo).to(LessonProgressRepository);
container.bind(TYPES.examRepo).to(ExamRepository);
container.bind(TYPES.questionRepo).to(QuestionRepository);
container.bind(TYPES.examSubmissionRepo).to(ExamSubmissionRepository);
container.bind(TYPES.choiceRepo).to(ChoiceRepository);
container
	.bind(TYPES.transactionPremiumClassRepo)
	.to(TransactionPremiumClassRepository);
container.bind(TYPES.installmentPaymentRepo).to(InstallmentPaymentRepository);
container.bind(TYPES.diagnosisQuestionRepo).to(DiagnosisQuestionRepository);
container.bind(TYPES.diagnosisChoiceRepo).to(DiagnosisChoiceRepository);
container.bind(TYPES.diagnosisFormRepo).to(DiagnosisFormRepository);
container
	.bind(TYPES.mizajDiagnosisResultRepo)
	.to(MizajDiagnosisResultRepository);
container.bind(TYPES.mizajCategoryRepo).to(MizajCategoryRepository);
container.bind(TYPES.indicationCategoryRepo).to(IndicationCategoryRepository);
container.bind(TYPES.diseaseRepo).to(DiseaseRepository);
container.bind(TYPES.tensiFormulaRepo).to(TensiFormulaRepository);
container.bind(TYPES.treatmentFormulaRepo).to(TreatmentFormulaRepository);
container.bind(TYPES.tensiResultRepo).to(TensiResultRepository);
// Bind Free Mizaj Access repository
container.bind(TYPES.freeMizajAccessRepo).to(FreeMizajAccessRepository);
container.bind(TYPES.pointTransactionRepo).to(PointTransactionRepository);
container.bind(TYPES.mentorNoteRepo).to(MentorNoteRepository);
container.bind(TYPES.ebookRepo).to(EbookRepository);
container.bind(TYPES.ebookPurchaseRepo).to(EbookPurchaseRepository);
container.bind(TYPES.certificateRepo).to(CertificateRepository);
container.bind(TYPES.contentLinkRepo).to(ContentLinkRepository);

container.bind(TYPES.emailServices).to(EmailServices);
container.bind(StorageServices).toSelf();
container.bind(TYPES.jwt).to(JWTProvider);
container.bind(TYPES.tokenBlacklist).to(TokenBlacklistRepository);

container.bind(AuthServices).toSelf();
container.bind(TransactionPremiumClassServices).toSelf();
container.bind(InstallmentPaymentServices).toSelf();
container.bind(PremiumClassServices).toSelf();
container.bind(QnaServices).toSelf();
container.bind(TensiFormulaServices).toSelf();
container.bind(TreatmentFormulaServices).toSelf();
container.bind(PremiumClassAccessServices).toSelf();
container.bind(BatchServices).toSelf();
container.bind(BatchPremiumClassServices).toSelf();
container.bind(ChapterServices).toSelf();
container.bind(LessonServices).toSelf();
container.bind(LessonProgressServices).toSelf();
container.bind(QuestionServices).toSelf();
container.bind(ExamServices).toSelf();
container.bind(ExamSubmissionServices).toSelf();
container.bind(UserRankingServices).toSelf();
container.bind(UserServices).toSelf();
container.bind(DiagnosisQuestionServices).toSelf();
container.bind(DiagnosisServices).toSelf();
container.bind(MizajCategoryServices).toSelf();
container.bind(IndicationCategoryServices).toSelf();
container.bind(DiseaseServices).toSelf();
// Bind Free Mizaj Access services
container.bind(FreeMizajAccessServices).toSelf();
container.bind(TensiServices).toSelf();
container.bind(DiagnosisAggregateServices).toSelf();
container.bind(AffiliateServices).toSelf();
container.bind(PointTransactionServices).toSelf();
container.bind(MentorNoteServices).toSelf();
container.bind(EbookServices).toSelf();
container.bind(EbookPurchaseServices).toSelf();
container.bind(CertificateServices).toSelf();
container.bind(ContentLinkServices).toSelf();

export const authServices = container.get<AuthServices>(AuthServices);
export const premiumClassServices =
	container.get<PremiumClassServices>(PremiumClassServices);
export const qnaServices = container.get<QnaServices>(QnaServices);
export const premiumClassAccessServices =
	container.get<PremiumClassAccessServices>(PremiumClassAccessServices);
export const batchServices = container.get<BatchServices>(BatchServices);
export const chapterServices = container.get<ChapterServices>(ChapterServices);
export const lessonServices = container.get<LessonServices>(LessonServices);
export const lessonProgressServices = container.get<LessonProgressServices>(
	LessonProgressServices,
);
export const questionServices =
	container.get<QuestionServices>(QuestionServices);
export const examServices = container.get<ExamServices>(ExamServices);
export const examSubmissionServices = container.get<ExamSubmissionServices>(
	ExamSubmissionServices,
);
export const transactionPremiumClassServices =
	container.get<TransactionPremiumClassServices>(
		TransactionPremiumClassServices,
	);
export const installmentPaymentServices =
	container.get<InstallmentPaymentServices>(InstallmentPaymentServices);
export const batchPremiumClassServices =
	container.get<BatchPremiumClassServices>(BatchPremiumClassServices);
export const userRankingServices =
	container.get<UserRankingServices>(UserRankingServices);
export const userServices = container.get<UserServices>(UserServices);
export const diagnosisQuestionServices =
	container.get<DiagnosisQuestionServices>(DiagnosisQuestionServices);
export const diagnosisServices =
	container.get<DiagnosisServices>(DiagnosisServices);
export const tensiServices = container.get<TensiServices>(TensiServices);
export const tensiFormulaServices =
	container.get<TensiFormulaServices>(TensiFormulaServices);
export const treatmentFormulaServices = container.get<TreatmentFormulaServices>(
	TreatmentFormulaServices,
);
export const mizajCategoryServices = container.get<MizajCategoryServices>(
	MizajCategoryServices,
);
export const indicationCategoryServices =
	container.get<IndicationCategoryServices>(IndicationCategoryServices);
export const diseaseServices = container.get<DiseaseServices>(DiseaseServices);
export const diagnosisAggregateServices =
	container.get<DiagnosisAggregateServices>(DiagnosisAggregateServices);

// Export Free Mizaj Access services
export const freeMizajAccessServices = container.get<FreeMizajAccessServices>(
	FreeMizajAccessServices,
);
export const affiliateServices =
	container.get<AffiliateServices>(AffiliateServices);
export const pointTransactionServices = container.get<PointTransactionServices>(
	PointTransactionServices,
);
export const storageServices = container.get<StorageServices>(StorageServices);
export const mentorNoteServices =
	container.get<MentorNoteServices>(MentorNoteServices);
export const ebookServices = container.get<EbookServices>(EbookServices);
export const ebookPurchaseServices = container.get<EbookPurchaseServices>(
	EbookPurchaseServices,
);
export const certificateServices =
	container.get<CertificateServices>(CertificateServices);
export const contentLinkServices =
	container.get<ContentLinkServices>(ContentLinkServices);
