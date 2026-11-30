-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_JobDescriptor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "department" TEXT,
    "mustHave" TEXT NOT NULL,
    "niceToHave" TEXT NOT NULL,
    "maxCvs" INTEGER NOT NULL DEFAULT 50,
    "minScore" INTEGER NOT NULL DEFAULT 60,
    "status" TEXT NOT NULL DEFAULT 'active',
    "interviewQuestions" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_JobDescriptor" ("createdAt", "department", "id", "maxCvs", "minScore", "mustHave", "niceToHave", "status", "title", "updatedAt") SELECT "createdAt", "department", "id", "maxCvs", "minScore", "mustHave", "niceToHave", "status", "title", "updatedAt" FROM "JobDescriptor";
DROP TABLE "JobDescriptor";
ALTER TABLE "new_JobDescriptor" RENAME TO "JobDescriptor";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
