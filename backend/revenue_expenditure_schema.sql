-- ============================================================
-- REVENUE MODULE — CSRC EXPENDITURE (generic register engine)
-- category: non_consumables | consumables | service_register | logistics | amc
-- ============================================================
CREATE TABLE "revenue_logistics_vehicles" (
  "id" SERIAL PRIMARY KEY,
  "vehicle_number" TEXT NOT NULL,
  "make_model" TEXT,
  "type" TEXT,
  "fuel_type" TEXT,
  "registered_owner" TEXT,
  "remarks" TEXT,
  "added_by" TEXT,
  "created_at" TIMESTAMP DEFAULT now()
);

CREATE TABLE "revenue_expenditure_entries" (
  "id" SERIAL PRIMARY KEY,
  "category" TEXT NOT NULL,
  "vehicle_id" INTEGER,              -- only set when category = 'logistics'
  "sl_no" INTEGER NOT NULL,
  "data" JSONB NOT NULL DEFAULT '{}',        -- all category-specific fields (items[], invoice no, etc.)
  "documents" JSONB NOT NULL DEFAULT '[]',   -- [{ name, size, type, path }]
  "status" TEXT NOT NULL DEFAULT 'approved', -- always 'approved' — applied immediately by assistant
  "item_status" TEXT DEFAULT 'working',      -- working | defective — meaningful for non_consumables only
  "buyback" JSONB,                            -- { newEntryId, date, by } once replaced
  "created_by" TEXT,
  "created_at" TIMESTAMP DEFAULT now()
);

CREATE TABLE "revenue_expenditure_history" (
  "id" SERIAL PRIMARY KEY,
  "entry_id" INTEGER NOT NULL,
  "role" TEXT,
  "name" TEXT,
  "action" TEXT,       -- submitted | change_applied | buyback_replaced
  "remarks" TEXT,
  "created_at" TIMESTAMP DEFAULT now()
);

ALTER TABLE "revenue_expenditure_entries" ADD CONSTRAINT fk_ree_vehicle FOREIGN KEY ("vehicle_id") REFERENCES "revenue_logistics_vehicles" ("id") ON DELETE CASCADE;
ALTER TABLE "revenue_expenditure_history" ADD CONSTRAINT fk_reh_entry FOREIGN KEY ("entry_id") REFERENCES "revenue_expenditure_entries" ("id") ON DELETE CASCADE;