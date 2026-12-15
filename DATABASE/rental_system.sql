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


-------------------------------------------SAMPLE DATA-------------------------------------------
---------------------------------------DELETE IF NOT NEEDED--------------------------------------

INSERT INTO users (username, email, password_hash, role) VALUES
('landlord1', 'maria@example.com', 'HASH_PLACEHOLDER', 'LANDLORD'),
('tenant1',   'juan@example.com',  'HASH_PLACEHOLDER', 'TENANT');

INSERT INTO tenants (user_id, first_name, last_name, contact_number, address)
VALUES (2, 'Juan', 'Dela Cruz', '09181234567', 'Cagayan de Oro City');

INSERT INTO rooms (room_number, room_description, room_capacity)
VALUES ('101', 'Shared room, 4 beds', 4);

INSERT INTO bedspaces (room_id, bedspace_label, rental_rate) VALUES
(1, 'A', 1500.00), (1, 'B', 1500.00), (1, 'C', 1500.00), (1, 'D', 1500.00);

INSERT INTO rentals (tenant_id, bedspace_id, rental_start_date, rental_end_date, rental_rate)
VALUES (1, 1, '2026-12-01', '2027-05-31', 1500.00);

UPDATE bedspaces SET availability_status = 'OCCUPIED' WHERE bedspace_id = 1;

INSERT INTO payments (rental_id, amount_paid, payment_date, rental_period, payment_remarks)
VALUES (1, 1500.00, '2026-12-01', 'December 2026', 'Paid via GCash');

-- Check:
-- SELECT * FROM payments;