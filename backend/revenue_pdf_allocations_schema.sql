-- ============================================================
-- REVENUE MODULE — PDF ALLOCATIONS (per-faculty PDF sanctioned amount)
-- ============================================================
CREATE TABLE "revenue_pdf_allocations" (
  "id" SERIAL PRIMARY KEY,
  "user_id" INTEGER NOT NULL,
  "file_no" TEXT,
  "project_title" TEXT,
  "pdf_amount" NUMERIC NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP DEFAULT now()
);

ALTER TABLE "revenue_pdf_allocations" ADD CONSTRAINT fk_rpa_user FOREIGN KEY ("user_id") REFERENCES "faculty_users" ("id");