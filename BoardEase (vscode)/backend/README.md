# BoardEase Java Backend (Spring Boot + PostgreSQL)

## Architecture Overview (4 Layers)
1. **Model (`model/`)** — JPA `@Entity` classes mapped directly to your PostgreSQL tables (`users`, `tenants`, `rooms`, `bedspaces`, `rentals`, `payments`).
2. **Repository (`repository/`)** — Spring Data JPA interfaces that handle SQL queries automatically.
3. **Service (`service/`)** — Business rules (e.g., only `AVAILABLE` bed spaces can be assigned, move-out date >= start date, BCrypt password verification).
4. **Controller (`controller/`)** — REST API endpoints (`/api/...`) that accept and return JSON for the front-end.

## Setup & Run
1. Make sure PostgreSQL is running and you have executed `rental_system.sql` in pgAdmin inside a database named `boardease_db`.
2. Open `src/main/resources/application.properties` and set your PostgreSQL password:
   ```properties
   spring.datasource.password=YOUR_POSTGRES_PASSWORD
   ```
3. Open the `backend/` folder in **IntelliJ IDEA** or **VS Code (Extension Pack for Java)** and run `BoardEaseApplication.java` (or run `mvn spring-boot:run` if Maven is installed).
4. The API will start at `http://localhost:8080`.

## Main API Endpoints
- `POST /api/auth/login` — Authenticate user (`LANDLORD` or `TENANT`)
- `GET /api/dashboard/summary` — Live counts & payment totals
- `GET/POST/PUT /api/tenants` — Manage tenants
- `GET/POST/PUT /api/rooms` — Manage rooms
- `GET/POST/PUT /api/bedspaces` — Manage bed spaces (`GET /api/bedspaces/available`)
- `GET /api/rentals`, `POST /api/rentals/assign`, `PUT /api/rentals/{id}/move-out` — Rental lifecycle
- `GET/POST /api/payments`, `GET /api/payments/rental/{rentalId}/balance` — Payments & balance
- `GET/POST /api/users`, `PATCH /api/users/{id}/toggle-status` — User accounts
