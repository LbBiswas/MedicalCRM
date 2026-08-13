ALTER TABLE "radiology_order_items"
  ADD COLUMN IF NOT EXISTS "radiology_service_id" UUID,
  ADD COLUMN IF NOT EXISTS "service_number_snapshot" VARCHAR(60),
  ADD COLUMN IF NOT EXISTS "service_name_snapshot" VARCHAR(200),
  ADD COLUMN IF NOT EXISTS "service_category_snapshot" VARCHAR(160),
  ADD COLUMN IF NOT EXISTS "clinical_description_snapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "preparation_instructions_snapshot" TEXT,
  ADD COLUMN IF NOT EXISTS "estimated_duration_minutes_snapshot" INTEGER;

ALTER TABLE "radiology_order_items"
  ALTER COLUMN "radiology_test_id" DROP NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'radiology_order_items_radiology_service_id_fkey'
  ) THEN
    ALTER TABLE "radiology_order_items"
      ADD CONSTRAINT "radiology_order_items_radiology_service_id_fkey"
      FOREIGN KEY ("radiology_service_id") REFERENCES "radiology_services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "radiology_order_items_radiology_order_id_radiology_service_id_key"
  ON "radiology_order_items"("radiology_order_id", "radiology_service_id")
  WHERE "radiology_service_id" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "radiology_order_items_radiology_service_id_idx"
  ON "radiology_order_items"("radiology_service_id");
