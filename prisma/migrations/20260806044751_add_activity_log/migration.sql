-- CreateTable
CREATE TABLE "ActivityLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobDescriptorId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ActivityLog_jobDescriptorId_fkey" FOREIGN KEY ("jobDescriptorId") REFERENCES "JobDescriptor" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
