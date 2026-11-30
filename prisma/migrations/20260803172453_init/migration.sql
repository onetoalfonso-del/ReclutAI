-- CreateTable
CREATE TABLE "JobDescriptor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "department" TEXT,
    "mustHave" TEXT NOT NULL,
    "niceToHave" TEXT NOT NULL,
    "maxCvs" INTEGER NOT NULL DEFAULT 50,
    "minScore" INTEGER NOT NULL DEFAULT 60,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobDescriptorId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "rawText" TEXT NOT NULL,
    "fullName" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "yearsExperience" REAL,
    "extracted" TEXT NOT NULL,
    "score" INTEGER,
    "verdict" TEXT NOT NULL DEFAULT 'processing',
    "reasoning" TEXT,
    "matchedMustHave" TEXT,
    "missingMustHave" TEXT,
    "status" TEXT NOT NULL DEFAULT 'processing',
    "errorMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Candidate_jobDescriptorId_fkey" FOREIGN KEY ("jobDescriptorId") REFERENCES "JobDescriptor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
