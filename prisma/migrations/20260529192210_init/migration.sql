-- CreateTable
CREATE TABLE "Credential" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "studentName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "courseName" TEXT NOT NULL DEFAULT 'Oregon Blockchain Group: Education 101',
    "issueDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "claimToken" TEXT NOT NULL,
    "tokenId" TEXT,
    "walletAddress" TEXT,
    "claimedAt" DATETIME,
    "emailSentAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Credential_claimToken_key" ON "Credential"("claimToken");
