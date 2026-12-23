ALTER TABLE "User"
ADD COLUMN "discordId" TEXT,
ADD COLUMN "discordUsername" TEXT;

CREATE UNIQUE INDEX "User_discordId_key" ON "User"("discordId");
