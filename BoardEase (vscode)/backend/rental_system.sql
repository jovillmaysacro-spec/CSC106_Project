-- Rental System 

CREATE TABLE users (
    user_id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username        VARCHAR(50)  NOT NULL UNIQUE,
    email           VARCHAR(100) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    role            VARCHAR(10)  NOT NULL CHECK (role IN ('LANDLORD','TENANT')),
    account_status  VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE'
                    CHECK (account_status IN ('ACTIVE','INACTIVE','LOCKED')),
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE tenants (
    tenant_id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id            INT UNIQUE,
    first_name         VARCHAR(50)  NOT NULL,
    last_name          VARCHAR(50)  NOT NULL,
    contact_number     VARCHAR(20)  NOT NULL,
    address            VARCHAR(255),
    registration_date  DATE NOT NULL DEFAULT CURRENT_DATE,
    tenant_status      VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE'
                       CHECK (tenant_status IN ('PENDING','ACTIVE','INACTIVE')),
    CONSTRAINT fk_tenant_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE SET NULL
);

CREATE TABLE rooms (
    room_id           INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_number       VARCHAR(20) NOT NULL UNIQUE,
    room_description  VARCHAR(255),
    room_capacity     INT NOT NULL CHECK (room_capacity > 0),
    room_status       VARCHAR(12) NOT NULL DEFAULT 'AVAILABLE'
                      CHECK (room_status IN ('AVAILABLE','FULL','MAINTENANCE'))
);

CREATE TABLE bedspaces (
    bedspace_id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room_id              INT NOT NULL,
    bedspace_label       VARCHAR(20) NOT NULL,
    rental_rate          NUMERIC(10,2) NOT NULL CHECK (rental_rate >= 0),
    availability_status  VARCHAR(10) NOT NULL DEFAULT 'AVAILABLE'
                         CHECK (availability_status IN ('AVAILABLE','OCCUPIED','RESERVED')),
    UNIQUE (room_id, bedspace_label),
    CONSTRAINT fk_bed_room FOREIGN KEY (room_id)
        REFERENCES rooms(room_id) ON DELETE RESTRICT
);

CREATE TABLE rentals (
    rental_id          INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tenant_id          INT NOT NULL,
    bedspace_id        INT NOT NULL,
    rental_start_date  DATE NOT NULL,
    rental_end_date    DATE,
    rental_rate        NUMERIC(10,2) NOT NULL CHECK (rental_rate >= 0),
    rental_status      VARCHAR(12) NOT NULL DEFAULT 'ACTIVE'
                       CHECK (rental_status IN ('PENDING','ACTIVE','TERMINATED','EXPIRED')),
    CHECK (rental_end_date IS NULL OR rental_end_date >= rental_start_date),
    CONSTRAINT fk_rental_tenant FOREIGN KEY (tenant_id)
        REFERENCES tenants(tenant_id) ON DELETE RESTRICT,
    CONSTRAINT fk_rental_bed FOREIGN KEY (bedspace_id)
        REFERENCES bedspaces(bedspace_id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX uq_one_active_rental_per_bed
    ON rentals (bedspace_id) WHERE rental_status = 'ACTIVE';

CREATE TABLE payments (
    payment_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    rental_id        INT NOT NULL,
    amount_paid      NUMERIC(10,2) NOT NULL CHECK (amount_paid > 0),
    payment_date     DATE NOT NULL DEFAULT CURRENT_DATE,
    rental_period    VARCHAR(30) NOT NULL,
    payment_remarks  VARCHAR(255),
    CONSTRAINT fk_pay_rental FOREIGN KEY (rental_id)
        REFERENCES rentals(rental_id) ON DELETE RESTRICT
);

CREATE INDEX idx_rentals_tenant  ON rentals(tenant_id);
CREATE INDEX idx_payments_rental ON payments(rental_id);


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



-------------------------------------------SAMPLE DATA-------------------------------------------
---------------------------------------DELETE IF NOT NEEDED--------------------------------------
-- Demo users
INSERT INTO users (username, email, password_hash, role, account_status) VALUES
('admin', 'admin@boardease.ph', 'HASH_PLACEHOLDER', 'LANDLORD', 'ACTIVE'),
('juan', 'juan.delacruz@boardease.ph', 'HASH_PLACEHOLDER', 'TENANT', 'ACTIVE'),
('maria', 'maria.santos@boardease.ph', 'HASH_PLACEHOLDER', 'TENANT', 'ACTIVE'),
('carlo', 'carlo.reyes@boardease.ph', 'HASH_PLACEHOLDER', 'TENANT', 'INACTIVE'),
('bea', 'bea.mendoza@boardease.ph', 'HASH_PLACEHOLDER', 'TENANT', 'ACTIVE');

-- Four tenants have login accounts; Mark's seed record has no associated user.
INSERT INTO tenants (user_id, first_name, last_name, contact_number, address, registration_date, tenant_status)
SELECT u.user_id, seed.first_name, seed.last_name, seed.contact_number, seed.address, seed.registration_date, seed.tenant_status
FROM (VALUES
    ('juan', 'Juan', 'Dela Cruz', '0917-555-0101', '145 Mabini St., Calamba, Laguna', DATE '2026-09-01', 'ACTIVE'),
    ('maria', 'Maria', 'Santos', '0918-555-0102', '28 Rizal Ave., San Pablo, Laguna', DATE '2026-09-15', 'ACTIVE'),
    ('carlo', 'Carlo', 'Reyes', '0919-555-0103', '77 Bonifacio St., Lipa, Batangas', DATE '2026-05-10', 'INACTIVE'),
    ('bea', 'Bea', 'Mendoza', '0920-555-0104', '12 Luna St., Malolos, Bulacan', DATE '2026-10-05', 'ACTIVE')
) AS seed(username, first_name, last_name, contact_number, address, registration_date, tenant_status)
JOIN users u ON u.username = seed.username;

INSERT INTO tenants (user_id, first_name, last_name, contact_number, address, registration_date, tenant_status)
VALUES (NULL, 'Mark', 'Villanueva', '0921-555-0105', '90 Aguinaldo Hwy., Imus, Cavite', DATE '2026-11-01', 'ACTIVE');

-- Rooms
INSERT INTO rooms (room_number, room_description, room_capacity, room_type, monthly_rate, room_status) VALUES
('101', 'First floor room', 6, '1F', 1500.00, 'AVAILABLE'),
('102', 'First floor room', 6, '1F', 1500.00, 'AVAILABLE'),
('103', 'First floor room', 6, '1F', 1500.00, 'AVAILABLE'),
('104', 'First floor room', 6, '1F', 1500.00, 'MAINTENANCE'),
('201', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('202', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('203', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('204', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('205', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('206', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('207', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('208', 'Second floor room', 4, '2F', 1500.00, 'AVAILABLE'),
('EXT-1', 'Extension room', 4, 'EXT', 1200.00, 'AVAILABLE'),
('EXT-2', 'Extension room', 4, 'EXT', 1200.00, 'AVAILABLE'),
('EXT-3', 'Extension room', 4, 'EXT', 1200.00, 'AVAILABLE');

-- One bedspace per room capacity slot, with statuses from the frontend seed.
INSERT INTO bedspaces (room_id, bedspace_label, rental_rate, availability_status)
SELECT r.room_id,
       r.room_number || '-B' || slot.slot_no::text,
       r.monthly_rate,
       CASE
           WHEN r.room_number = '104' THEN 'RESERVED'
           WHEN r.room_number = '101' AND slot.slot_no IN (1, 2, 5) THEN 'OCCUPIED'
           WHEN r.room_number = '102' AND slot.slot_no = 3 THEN 'OCCUPIED'
           ELSE 'AVAILABLE'
       END
FROM rooms r
CROSS JOIN LATERAL generate_series(1, r.room_capacity) AS slot(slot_no);

-- Rentals
INSERT INTO rentals (tenant_id, bedspace_id, rental_start_date, rental_end_date, rental_rate, rental_status)
SELECT t.tenant_id, b.bedspace_id, seed.rental_start_date, seed.rental_end_date, seed.rental_rate, seed.rental_status
FROM (VALUES
    ('Juan', 'Dela Cruz', '101', '101-B1', DATE '2026-10-01', NULL::date, 1500.00, 'ACTIVE'),
    ('Maria', 'Santos', '101', '101-B2', DATE '2026-10-01', NULL::date, 1500.00, 'ACTIVE'),
    ('Bea', 'Mendoza', '101', '101-B5', DATE '2026-11-01', NULL::date, 1500.00, 'ACTIVE'),
    ('Mark', 'Villanueva', '102', '102-B3', DATE '2026-11-01', NULL::date, 1500.00, 'ACTIVE'),
    ('Carlo', 'Reyes', '101', '101-B6', DATE '2026-05-15', DATE '2026-08-31', 1500.00, 'TERMINATED')
) AS seed(first_name, last_name, room_number, bedspace_label, rental_start_date, rental_end_date, rental_rate, rental_status)
JOIN tenants t ON t.first_name = seed.first_name AND t.last_name = seed.last_name
JOIN rooms room ON room.room_number = seed.room_number
JOIN bedspaces b ON b.room_id = room.room_id AND b.bedspace_label = seed.bedspace_label;

-- payment_method defaults to Manual because the seed does not specify it.
INSERT INTO payments (rental_id, amount_paid, payment_date, rental_period, payment_remarks, reference)
SELECT r.rental_id, seed.amount_paid, seed.payment_date, seed.rental_period, seed.payment_remarks, seed.reference
FROM (VALUES
    ('Juan', 'Dela Cruz', '101', '101-B1', DATE '2026-10-01', 1500.00, DATE '2026-10-03', '2026-10', 'GCASH-100231', 'October 2026 rent - full payment'),
    ('Juan', 'Dela Cruz', '101', '101-B1', DATE '2026-10-01', 1500.00, DATE '2026-11-04', '2026-11', 'GCASH-110442', 'November 2026 rent - full payment'),
    ('Juan', 'Dela Cruz', '101', '101-B1', DATE '2026-10-01', 1500.00, DATE '2026-12-01', '2026-12', 'CASH-20261201', 'December 2026 rent - full payment'),
    ('Maria', 'Santos', '101', '101-B2', DATE '2026-10-01', 1500.00, DATE '2026-10-05', '2026-10', 'BPI-882190', 'October 2026 rent'),
    ('Maria', 'Santos', '101', '101-B2', DATE '2026-10-01', 1500.00, DATE '2026-11-10', '2026-11', 'CASH-1110', 'Partial payment for November'),
    ('Mark', 'Villanueva', '102', '102-B3', DATE '2026-11-01', 1500.00, DATE '2026-11-02', '2026-11', 'MAYA-77412', 'November 2026 rent'),
    ('Carlo', 'Reyes', '101', '101-B6', DATE '2026-05-15', 1500.00, DATE '2026-08-30', '2026-08', 'CASH-0830', 'Settled May-August 2026 balance')
) AS seed(first_name, last_name, room_number, bedspace_label, rental_start_date, amount_paid, payment_date, rental_period, reference, payment_remarks)
JOIN tenants t ON t.first_name = seed.first_name AND t.last_name = seed.last_name
JOIN rooms room ON room.room_number = seed.room_number
JOIN bedspaces b ON b.room_id = room.room_id AND b.bedspace_label = seed.bedspace_label
JOIN rentals r ON r.tenant_id = t.tenant_id
             AND r.bedspace_id = b.bedspace_id
             AND r.rental_start_date = seed.rental_start_date;

-- December rent reminder for Maria
INSERT INTO notices (tenant_id, rental_id, notice_type, rental_period, due_date, amount_due, late_fee, message, notice_status, created_at, updated_at)
SELECT t.tenant_id, r.rental_id, 'Reminder', '2026-12', DATE '2026-12-25', 1500.00, 0,
       'Friendly reminder: Please settle your December 2026 rent on or before the due date.',
       'Pending', DATE '2026-12-20', DATE '2026-12-20'
FROM tenants t
JOIN users u ON u.user_id = t.user_id AND u.username = 'maria'
JOIN rooms room ON room.room_number = '101'
JOIN bedspaces b ON b.room_id = room.room_id AND b.bedspace_label = '101-B2'
JOIN rentals r ON r.tenant_id = t.tenant_id AND r.bedspace_id = b.bedspace_id;
-- Check:
-- SELECT * FROM payments;

