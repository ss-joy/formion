-- File questions are gone, and so are their answers
DELETE FROM "form_fields" WHERE "type" = 'file';

-- AlterEnum
BEGIN;
CREATE TYPE "field_type_new" AS ENUM ('none', 'text', 'textarea', 'number', 'email', 'radio', 'checkbox', 'date', 'time');
ALTER TABLE "form_fields" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "form_fields" ALTER COLUMN "type" TYPE "field_type_new" USING ("type"::text::"field_type_new");
ALTER TYPE "field_type" RENAME TO "field_type_old";
ALTER TYPE "field_type_new" RENAME TO "field_type";
DROP TYPE "field_type_old";
ALTER TABLE "form_fields" ALTER COLUMN "type" SET DEFAULT 'none';
COMMIT;

-- DropForeignKey
ALTER TABLE "file_uploads" DROP CONSTRAINT "file_uploads_field_id_fkey";

-- DropTable
DROP TABLE "file_uploads";

