-- Optional manual SQL migration for PostgreSQL (rental_system)
-- Note: Spring Boot with spring.jpa.hibernate.ddl-auto=update will also apply these automatically on startup.

ALTER TABLE rooms
  ADD COLUMN IF NOT EXISTS room_type VARCHAR(20),
  ADD COLUMN IF NOT EXISTS monthly_rate NUMERIC(10,2);

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS payment_method VARCHAR(20) DEFAULT 'Manual',
  ADD COLUMN IF NOT EXISTS reference VARCHAR(100);

CREATE TABLE IF NOT EXISTS notices (
  notice_id     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id     INT NOT NULL REFERENCES tenants(tenant_id) ON DELETE RESTRICT,
  rental_id     INT NOT NULL REFERENCES rentals(rental_id) ON DELETE RESTRICT,
  notice_type   VARCHAR(20) NOT NULL DEFAULT 'Reminder',
  rental_period VARCHAR(30) NOT NULL,
  due_date      DATE NOT NULL,
  amount_due    NUMERIC(10,2) NOT NULL CHECK (amount_due > 0),
  late_fee      NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (late_fee >= 0),
  message       VARCHAR(500),
  notice_status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  created_at    DATE NOT NULL DEFAULT CURRENT_DATE,
  updated_at    DATE NOT NULL DEFAULT CURRENT_DATE
);
