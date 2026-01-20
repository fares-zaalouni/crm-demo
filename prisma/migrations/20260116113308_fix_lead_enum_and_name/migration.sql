/*
  Fixed migration to safely add `name` and convert `status` to enum
*/

-- 1️⃣ Create the enum type (if not exists)
DO $$ BEGIN
    CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'QUALIFIED', 'LOST', 'WON');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2️⃣ Add the name column with a temporary default
ALTER TABLE "Lead"
ADD COLUMN "name" TEXT DEFAULT 'Unknown';

-- 3️⃣ Ensure all existing status values are valid enum values
-- (Adjust this if your current status values are different)
UPDATE "Lead"
SET "status" = 'NEW'
WHERE "status" IS NULL OR "status" NOT IN ('NEW', 'CONTACTED', 'QUALIFIED', 'LOST', 'WON');

-- 4️⃣ Alter the status column to use the enum type
ALTER TABLE "Lead"
ALTER COLUMN "status" TYPE "LeadStatus" USING "status"::text::"LeadStatus";

-- 5️⃣ Make the name column NOT NULL and remove the default
ALTER TABLE "Lead"
ALTER COLUMN "name" SET NOT NULL,
ALTER COLUMN "name" DROP DEFAULT;
