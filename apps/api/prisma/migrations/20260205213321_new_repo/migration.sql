-- CreateEnum
CREATE TYPE "AffiliateCommissionType" AS ENUM ('PERCENTAGE', 'FIXED', 'TIERED');

-- CreateEnum
CREATE TYPE "AffiliateCommissionStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AffiliateStatus" AS ENUM ('NONE', 'PENDING', 'ACTIVE', 'BANNED');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN', 'STUDENT');

-- CreateEnum
CREATE TYPE "RoleDiagnosis" AS ENUM ('PASIEN', 'KONSULTAN');

-- CreateEnum
CREATE TYPE "Level" AS ENUM ('Basic', 'Medium', 'Advance');

-- CreateEnum
CREATE TYPE "TypeClass" AS ENUM ('INTENSIF', 'PRAKTIKUM', 'TAMBAHAN');

-- CreateEnum
CREATE TYPE "EbookPurchaseStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "PaymentPlan" AS ENUM ('FULL', 'INSTALLMENT');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PAID', 'UNPAID');

-- CreateEnum
CREATE TYPE "PointTransactionType" AS ENUM ('ADD', 'USE');

-- CreateEnum
CREATE TYPE "AgeCategory" AS ENUM ('CHILD', 'ADULT');

-- CreateEnum
CREATE TYPE "GenderCategory" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "DiagnosisMethod" AS ENUM ('SOAL', 'TENSI');

-- CreateEnum
CREATE TYPE "MizajType" AS ENUM ('PANAS_KERING', 'PANAS_LEMBAB', 'DINGIN_KERING', 'DINGIN_LEMBAB');

-- CreateEnum
CREATE TYPE "QuestionCategory" AS ENUM ('JASAD', 'JIWA');

-- CreateEnum
CREATE TYPE "JiwaDominantType" AS ENUM ('PANAS', 'DINGIN', 'SEIMBANG');

-- CreateEnum
CREATE TYPE "NonMedicalIndicationType" AS ENUM ('INTERNAL', 'EXTERNAL', 'NETRAL');

-- CreateTable
CREATE TABLE "VerificationCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TokenBlacklist" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiredAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TokenBlacklist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AffiliateCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "commissionType" "AffiliateCommissionType" NOT NULL DEFAULT 'PERCENTAGE',
    "commissionValue" INTEGER NOT NULL,
    "commissionInstallmentValue" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "totalClicks" INTEGER NOT NULL DEFAULT 0,
    "totalConversions" INTEGER NOT NULL DEFAULT 0,
    "totalEarnings" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AffiliateCommission" (
    "id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "status" "AffiliateCommissionStatus" NOT NULL DEFAULT 'PENDING',
    "affiliateCodeId" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateCommission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phoneNumber" TEXT,
    "password" TEXT,
    "avatarUrl" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "onBanned" BOOLEAN NOT NULL DEFAULT false,
    "points" INTEGER NOT NULL DEFAULT 0,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "roleDiagnosis" "RoleDiagnosis" NOT NULL DEFAULT 'PASIEN',
    "referredByAffiliateId" TEXT,
    "affiliateStatus" "AffiliateStatus" NOT NULL DEFAULT 'NONE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PremiumClass" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "level" "Level",
    "type" "TypeClass" NOT NULL DEFAULT 'INTENSIF',
    "price" INTEGER NOT NULL,
    "slug" TEXT NOT NULL,
    "isInstallmentAvailable" BOOLEAN NOT NULL DEFAULT false,
    "installmentTotal" INTEGER,
    "installmentPerMonth" INTEGER,
    "installmentMonths" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PremiumClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chapter" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "index" INTEGER NOT NULL DEFAULT 0,
    "premiumClassId" TEXT NOT NULL,

    CONSTRAINT "Chapter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lesson" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "time" INTEGER NOT NULL,
    "videoUrl" TEXT NOT NULL,
    "index" INTEGER NOT NULL DEFAULT 0,
    "filePdf" TEXT,
    "chapterId" TEXT NOT NULL,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "isWatched" BOOLEAN NOT NULL DEFAULT false,
    "watchedAt" TIMESTAMP(3),

    CONSTRAINT "LessonProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Exam" (
    "id" TEXT NOT NULL,
    "chapterId" TEXT NOT NULL,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "showResult" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Exam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Question" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "index" INTEGER NOT NULL DEFAULT 0,
    "examId" TEXT NOT NULL,

    CONSTRAINT "Question_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Choice" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "questionId" TEXT NOT NULL,

    CONSTRAINT "Choice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamAccess" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "isUnlocked" BOOLEAN NOT NULL DEFAULT false,
    "unlockedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamSubmission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "examId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "correctAnswers" INTEGER NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamAnswer" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "choiceId" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL,

    CONSTRAINT "ExamAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Batch" (
    "id" TEXT NOT NULL,
    "batchName" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Batch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PremiumClassAccess" (
    "id" TEXT NOT NULL,
    "onBanned" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "batchPremiumClassId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PremiumClassAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BatchPremiumClass" (
    "id" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "premiumClassId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BatchPremiumClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QnaThread" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "askerId" TEXT NOT NULL,
    "premiumClassId" TEXT NOT NULL,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "attachments" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QnaThread_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QnaAnswer" (
    "id" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "responderId" TEXT NOT NULL,
    "attachments" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QnaAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ebook" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "price" INTEGER NOT NULL,
    "code" TEXT,
    "author" TEXT,
    "pages" INTEGER,
    "publishYear" INTEGER,
    "filePath" TEXT NOT NULL,
    "coverPath" TEXT,
    "samplePdf" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ebook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EbookPurchase" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ebookId" TEXT NOT NULL,
    "status" "EbookPurchaseStatus" NOT NULL DEFAULT 'PENDING',
    "amount" INTEGER NOT NULL,
    "paymentProofPath" TEXT NOT NULL,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EbookPurchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TransactionPremiumClass" (
    "id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "installmentPerMonth" INTEGER,
    "installmentMonths" INTEGER,
    "installmentPaidCount" INTEGER DEFAULT 0,
    "paymentPlan" "PaymentPlan" NOT NULL DEFAULT 'FULL',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "isFullyPaid" BOOLEAN NOT NULL DEFAULT false,
    "installmentDueDate" TIMESTAMP(3),
    "paymentLink" TEXT,
    "mayarTransactionId" TEXT,
    "userId" TEXT NOT NULL,
    "batchPremiumClassId" TEXT NOT NULL,
    "affiliateCodeId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TransactionPremiumClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstallmentPayment" (
    "id" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "paymentLink" TEXT NOT NULL,
    "mayarTransactionId" TEXT NOT NULL,
    "transactionPremiumClassId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InstallmentPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freeMizajAccess" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "points" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freeMizajAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PointTransaction" (
    "id" TEXT NOT NULL,
    "type" "PointTransactionType" NOT NULL,
    "amount" INTEGER NOT NULL,
    "note" TEXT,
    "code" TEXT,
    "paymentStatus" "PaymentStatus",
    "paymentLink" TEXT,
    "mayarTransactionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PointTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiagnosisForm" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "ageCategory" "AgeCategory" NOT NULL,
    "gender" "GenderCategory" NOT NULL,
    "mentor" TEXT,
    "mentorWhatsapp" TEXT,
    "whatsapp" TEXT,
    "complaint" TEXT,
    "treatment" TEXT,
    "season" TEXT,
    "province" TEXT,
    "maritalStatus" TEXT,
    "childrenCount" INTEGER,
    "tonguePhotoPath" TEXT,
    "attachmentPaths" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiagnosisForm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Disease" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Disease_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MizajDiagnosisResult" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "method" "DiagnosisMethod" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "formId" TEXT NOT NULL,
    "diseaseFormulas" TEXT,
    "diseaseDetails" TEXT,
    "mizajCategoryId" TEXT NOT NULL,
    "mizajCategoryDetails" TEXT,
    "jiwaDominantType" "JiwaDominantType" NOT NULL,
    "indicationCategoryId" TEXT NOT NULL,
    "indicationCategoryDetails" TEXT,

    CONSTRAINT "MizajDiagnosisResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MentorNote" (
    "id" TEXT NOT NULL,
    "mizajDiagnosisResultId" TEXT NOT NULL,
    "progressNumber" INTEGER,
    "durationText" TEXT,
    "medicines" TEXT,
    "therapies" TEXT,
    "patientResponse" TEXT,
    "waScreenshotPath" TEXT,
    "audioPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MentorNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MizajCategory" (
    "id" TEXT NOT NULL,
    "type" "MizajType" NOT NULL,
    "details" TEXT NOT NULL,

    CONSTRAINT "MizajCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IndicationCategory" (
    "id" TEXT NOT NULL,
    "type" "NonMedicalIndicationType" NOT NULL,
    "details" TEXT NOT NULL,

    CONSTRAINT "IndicationCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiagnosisQuestion" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "category" "QuestionCategory" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "DiagnosisQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiagnosisChoice" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "mizajCategoryId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "DiagnosisChoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TensiFormula" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sistolikMin" INTEGER,
    "sistolikMax" INTEGER,
    "diastolikMin" INTEGER,
    "diastolikMax" INTEGER,
    "heartRateMin" INTEGER,
    "heartRateMax" INTEGER,
    "oxygenSaturationMin" INTEGER,
    "oxygenSaturationMax" INTEGER,
    "ageCategory" "AgeCategory" NOT NULL,

    CONSTRAINT "TensiFormula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TensiResult" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sistolik" INTEGER,
    "diastolik" INTEGER,
    "heartRate" INTEGER,
    "oxygenSaturation" INTEGER,
    "formulaId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TensiResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TreatmentFormula" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TreatmentFormula_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_DiagnosisDiseases" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_DiagnosisDiseases_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_DiseaseFormulas" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_DiseaseFormulas_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "VerificationCode_userId_key" ON "VerificationCode"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TokenBlacklist_token_key" ON "TokenBlacklist"("token");

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateCode_code_key" ON "AffiliateCode"("code");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "PremiumClass_slug_key" ON "PremiumClass"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "LessonProgress_userId_lessonId_key" ON "LessonProgress"("userId", "lessonId");

-- CreateIndex
CREATE UNIQUE INDEX "Exam_chapterId_key" ON "Exam"("chapterId");

-- CreateIndex
CREATE UNIQUE INDEX "ExamAccess_userId_examId_key" ON "ExamAccess"("userId", "examId");

-- CreateIndex
CREATE UNIQUE INDEX "ExamSubmission_userId_examId_key" ON "ExamSubmission"("userId", "examId");

-- CreateIndex
CREATE UNIQUE INDEX "BatchPremiumClass_batchId_premiumClassId_key" ON "BatchPremiumClass"("batchId", "premiumClassId");

-- CreateIndex
CREATE INDEX "QnaThread_premiumClassId_idx" ON "QnaThread"("premiumClassId");

-- CreateIndex
CREATE INDEX "QnaThread_askerId_idx" ON "QnaThread"("askerId");

-- CreateIndex
CREATE INDEX "QnaAnswer_threadId_idx" ON "QnaAnswer"("threadId");

-- CreateIndex
CREATE INDEX "QnaAnswer_responderId_idx" ON "QnaAnswer"("responderId");

-- CreateIndex
CREATE UNIQUE INDEX "Ebook_slug_key" ON "Ebook"("slug");

-- CreateIndex
CREATE INDEX "EbookPurchase_userId_idx" ON "EbookPurchase"("userId");

-- CreateIndex
CREATE INDEX "EbookPurchase_ebookId_idx" ON "EbookPurchase"("ebookId");

-- CreateIndex
CREATE INDEX "EbookPurchase_status_idx" ON "EbookPurchase"("status");

-- CreateIndex
CREATE INDEX "EbookPurchase_userId_ebookId_idx" ON "EbookPurchase"("userId", "ebookId");

-- CreateIndex
CREATE UNIQUE INDEX "TransactionPremiumClass_mayarTransactionId_key" ON "TransactionPremiumClass"("mayarTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "InstallmentPayment_mayarTransactionId_key" ON "InstallmentPayment"("mayarTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "freeMizajAccess_code_key" ON "freeMizajAccess"("code");

-- CreateIndex
CREATE UNIQUE INDEX "PointTransaction_mayarTransactionId_key" ON "PointTransaction"("mayarTransactionId");

-- CreateIndex
CREATE UNIQUE INDEX "Disease_name_key" ON "Disease"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MizajDiagnosisResult_slug_key" ON "MizajDiagnosisResult"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "MizajDiagnosisResult_formId_key" ON "MizajDiagnosisResult"("formId");

-- CreateIndex
CREATE UNIQUE INDEX "TensiResult_slug_key" ON "TensiResult"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "TensiResult_formId_key" ON "TensiResult"("formId");

-- CreateIndex
CREATE INDEX "_DiagnosisDiseases_B_index" ON "_DiagnosisDiseases"("B");

-- CreateIndex
CREATE INDEX "_DiseaseFormulas_B_index" ON "_DiseaseFormulas"("B");

-- AddForeignKey
ALTER TABLE "VerificationCode" ADD CONSTRAINT "VerificationCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateCode" ADD CONSTRAINT "AffiliateCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateCommission" ADD CONSTRAINT "AffiliateCommission_affiliateCodeId_fkey" FOREIGN KEY ("affiliateCodeId") REFERENCES "AffiliateCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AffiliateCommission" ADD CONSTRAINT "AffiliateCommission_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "TransactionPremiumClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_referredByAffiliateId_fkey" FOREIGN KEY ("referredByAffiliateId") REFERENCES "AffiliateCode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chapter" ADD CONSTRAINT "Chapter_premiumClassId_fkey" FOREIGN KEY ("premiumClassId") REFERENCES "PremiumClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exam" ADD CONSTRAINT "Exam_chapterId_fkey" FOREIGN KEY ("chapterId") REFERENCES "Chapter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Choice" ADD CONSTRAINT "Choice_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamAccess" ADD CONSTRAINT "ExamAccess_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamAccess" ADD CONSTRAINT "ExamAccess_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamSubmission" ADD CONSTRAINT "ExamSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamSubmission" ADD CONSTRAINT "ExamSubmission_examId_fkey" FOREIGN KEY ("examId") REFERENCES "Exam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamAnswer" ADD CONSTRAINT "ExamAnswer_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "ExamSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamAnswer" ADD CONSTRAINT "ExamAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamAnswer" ADD CONSTRAINT "ExamAnswer_choiceId_fkey" FOREIGN KEY ("choiceId") REFERENCES "Choice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PremiumClassAccess" ADD CONSTRAINT "PremiumClassAccess_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PremiumClassAccess" ADD CONSTRAINT "PremiumClassAccess_batchPremiumClassId_fkey" FOREIGN KEY ("batchPremiumClassId") REFERENCES "BatchPremiumClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BatchPremiumClass" ADD CONSTRAINT "BatchPremiumClass_premiumClassId_fkey" FOREIGN KEY ("premiumClassId") REFERENCES "PremiumClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BatchPremiumClass" ADD CONSTRAINT "BatchPremiumClass_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "Batch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QnaThread" ADD CONSTRAINT "QnaThread_askerId_fkey" FOREIGN KEY ("askerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QnaThread" ADD CONSTRAINT "QnaThread_premiumClassId_fkey" FOREIGN KEY ("premiumClassId") REFERENCES "PremiumClass"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QnaAnswer" ADD CONSTRAINT "QnaAnswer_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "QnaThread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QnaAnswer" ADD CONSTRAINT "QnaAnswer_responderId_fkey" FOREIGN KEY ("responderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EbookPurchase" ADD CONSTRAINT "EbookPurchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EbookPurchase" ADD CONSTRAINT "EbookPurchase_ebookId_fkey" FOREIGN KEY ("ebookId") REFERENCES "Ebook"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EbookPurchase" ADD CONSTRAINT "EbookPurchase_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransactionPremiumClass" ADD CONSTRAINT "TransactionPremiumClass_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransactionPremiumClass" ADD CONSTRAINT "TransactionPremiumClass_batchPremiumClassId_fkey" FOREIGN KEY ("batchPremiumClassId") REFERENCES "BatchPremiumClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransactionPremiumClass" ADD CONSTRAINT "TransactionPremiumClass_affiliateCodeId_fkey" FOREIGN KEY ("affiliateCodeId") REFERENCES "AffiliateCode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstallmentPayment" ADD CONSTRAINT "InstallmentPayment_transactionPremiumClassId_fkey" FOREIGN KEY ("transactionPremiumClassId") REFERENCES "TransactionPremiumClass"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freeMizajAccess" ADD CONSTRAINT "freeMizajAccess_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PointTransaction" ADD CONSTRAINT "PointTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosisForm" ADD CONSTRAINT "DiagnosisForm_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MizajDiagnosisResult" ADD CONSTRAINT "MizajDiagnosisResult_formId_fkey" FOREIGN KEY ("formId") REFERENCES "DiagnosisForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MizajDiagnosisResult" ADD CONSTRAINT "MizajDiagnosisResult_mizajCategoryId_fkey" FOREIGN KEY ("mizajCategoryId") REFERENCES "MizajCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MizajDiagnosisResult" ADD CONSTRAINT "MizajDiagnosisResult_indicationCategoryId_fkey" FOREIGN KEY ("indicationCategoryId") REFERENCES "IndicationCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorNote" ADD CONSTRAINT "MentorNote_mizajDiagnosisResultId_fkey" FOREIGN KEY ("mizajDiagnosisResultId") REFERENCES "MizajDiagnosisResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosisChoice" ADD CONSTRAINT "DiagnosisChoice_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "DiagnosisQuestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiagnosisChoice" ADD CONSTRAINT "DiagnosisChoice_mizajCategoryId_fkey" FOREIGN KEY ("mizajCategoryId") REFERENCES "MizajCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TensiResult" ADD CONSTRAINT "TensiResult_formulaId_fkey" FOREIGN KEY ("formulaId") REFERENCES "TensiFormula"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TensiResult" ADD CONSTRAINT "TensiResult_formId_fkey" FOREIGN KEY ("formId") REFERENCES "DiagnosisForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DiagnosisDiseases" ADD CONSTRAINT "_DiagnosisDiseases_A_fkey" FOREIGN KEY ("A") REFERENCES "DiagnosisForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DiagnosisDiseases" ADD CONSTRAINT "_DiagnosisDiseases_B_fkey" FOREIGN KEY ("B") REFERENCES "Disease"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DiseaseFormulas" ADD CONSTRAINT "_DiseaseFormulas_A_fkey" FOREIGN KEY ("A") REFERENCES "Disease"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_DiseaseFormulas" ADD CONSTRAINT "_DiseaseFormulas_B_fkey" FOREIGN KEY ("B") REFERENCES "TreatmentFormula"("id") ON DELETE CASCADE ON UPDATE CASCADE;
