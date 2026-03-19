export const TYPES = {
	userRepo: Symbol.for("UserRepository"),
	otpRepo: Symbol.for("OtpRepository"),
	affiliateCodeRepo: Symbol.for("AffiliateCodeRepository"),
	affiliateCommissionRepo: Symbol.for("AffiliateCommissionRepository"),

	premiumClassRepo: Symbol.for("PremiumClassRepository"),
	premiumClassAccessRepo: Symbol.for("PremiumClassAccessRepository"),
	batchRepo: Symbol.for("BatchRepository"),
	batchPremiumClassRepo: Symbol.for("BatchPremiumClassRepository"),
	chapterRepo: Symbol.for("ChapterRepository"),
	lessonRepo: Symbol.for("LessonRepository"),
	lessonProgressRepo: Symbol.for("LessonProgressRepository"),
	transactionPremiumClassRepo: Symbol.for("TransactionPremiumClassRepository"),
	installmentPaymentRepo: Symbol.for("InstallmentPaymentRepository"),
	pointTransactionRepo: Symbol.for("PointTransactionRepository"),

	examRepo: Symbol.for("ExamRepository"),
	questionRepo: Symbol.for("QuestionRepository"),
	choiceRepo: Symbol.for("ChoiceRepository"),
	examSubmissionRepo: Symbol.for("ExamSubmissionRepository"),
	userRankingRepo: Symbol.for("UserRankingRepository"),

	diagnosisQuestionRepo: Symbol.for("DiagnosisQuestionRepository"),
	diagnosisChoiceRepo: Symbol.for("DiagnosisChoiceRepository"),
	mizajDiagnosisResultRepo: Symbol.for("MizajDiagnosisResultRepository"),
	diagnosisFormRepo: Symbol.for("DiagnosisFormRepository"),
	mizajCategoryRepo: Symbol.for("MizajCategoryRepository"),
	// Add Free Mizaj Access repository token
	freeMizajAccessRepo: Symbol.for("FreeMizajAccessRepository"),
	indicationCategoryRepo: Symbol.for("IndicationCategoryRepository"),
	tensiFormulaRepo: Symbol.for("TensiFormulaRepository"),
	tensiResultRepo: Symbol.for("TensiResultRepository"),
	// Treatment formula repository token
	treatmentFormulaRepo: Symbol.for("TreatmentFormulaRepository"),
	valueBasedDiagnosisResultRepo: Symbol.for(
		"ValueBasedDiagnosisResultRepository",
	),

	// Disease repository token
	diseaseRepo: Symbol.for("DiseaseRepository"),

	// QnA repository token
	qnaRepo: Symbol.for("QnaRepository"),
	mentorNoteRepo: Symbol.for("MentorNoteRepository"),
	ebookRepo: Symbol.for("EbookRepository"),
	ebookPurchaseRepo: Symbol.for("EbookPurchaseRepository"),
	certificateRepo: Symbol.for("CertificateRepository"),
	contentLinkRepo: Symbol.for("ContentLinkRepository"),

	emailServices: Symbol.for("emailServices"),
	prisma: Symbol.for("PrismaClient"),
	jwt: Symbol.for("JWT"),
	tokenBlacklist: Symbol.for("TokenBlacklistRepository"),
};
