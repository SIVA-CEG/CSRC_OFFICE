CREATE TABLE IF NOT EXISTS training.training_proceedings (
  id               SERIAL PRIMARY KEY,
  serial_no        VARCHAR(20)   NOT NULL,
  proceeding_year  INT           NOT NULL,
  proceeding_date  DATE          NOT NULL,
  training_id      INT REFERENCES training.trainings(id) ON DELETE SET NULL,
  title            TEXT          NOT NULL,
  sanction_amount  NUMERIC(12,2) NOT NULL,
  payload          JSONB         NOT NULL,   -- what the assistant typed
  computed         JSONB         NOT NULL,   -- calculated figures, frozen at save time
  created_by       INT,
  created_by_name  VARCHAR(150),
  updated_by_name  VARCHAR(150),
  created_at       TIMESTAMPTZ DEFAULT now(),
  updated_at       TIMESTAMPTZ DEFAULT now(),
  UNIQUE (serial_no, proceeding_year)
);

CREATE INDEX IF NOT EXISTS idx_training_proceedings_date
  ON training.training_proceedings (proceeding_date DESC);