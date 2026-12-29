CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  actor_email varchar(255),
  method varchar(10) NOT NULL,
  path varchar(500) NOT NULL,
  status_code smallint NOT NULL,
  duration_ms integer NOT NULL,
  error varchar(255),
  created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "IDX_audit_logs_created_at"
  ON audit_logs (created_at, id);
