# BoardEase: Boarding House and Bed-Space Rental Management System

A responsive front-end web application for boarding house owners/administrators and tenants, built with HTML5, CSS3, Bootstrap 5, Chart.js, and vanilla ES6+ JavaScript. All data is persisted in `localStorage` through a single data-access layer (`js/data-service.js`) so a backend API can be swapped in later without rewriting the UI.

## Folder Structure

```text
/
├── index.html                  # Login page
├── README.md
├── css/
│   └── style.css               # Shared theme, layout, and print styles
├── js/
│   ├── data-service.js         # Seed data, localStorage persistence, business rules
│   ├── auth.js                 # Session management & role-based route guard
│   ├── ui-helpers.js           # Escaping, formatting, toasts, modals, shared layout
│   ├── login.js                # Login controller
│   ├── admin-dashboard.js      # Dashboard stats, Chart.js donut, recent payments
│   ├── admin-tenants.js        # Tenant CRUD, search, pagination, profile view
│   ├── admin-rooms.js          # Room CRUD, occupancy counts, status toggle
│   ├── admin-bedspaces.js      # Bed-space CRUD, room filter, visual tile layout
│   ├── admin-rentals.js        # Rental assignments & move-out processing
│   ├── admin-payments.js       # Record payments, balance computation, filters
│   ├── admin-reports.js        # Occupancy & financial reports, print & CSV export
│   ├── admin-users.js          # User account creation & activation/deactivation
│   └── tenant-portal.js        # Tenant self-service portal (view records & update profile)
├── admin/
│   ├── dashboard.html
│   ├── tenants.html
│   ├── rooms.html
│   ├── bedspaces.html
│   ├── rentals.html
│   ├── payments.html
│   ├── reports.html
│   └── users.html
└── tenant/
    └── portal.html
```

## Demo Accounts

| Role | Username | Email | Password | Status |
| --- | --- | --- | --- | --- |
| Administrator | `admin` | `admin@boardease.ph` | `admin123` | Active |
| Tenant (Juan Dela Cruz) | `juan` | `juan.delacruz@boardease.ph` | `tenant123` | Active |
| Tenant (Maria Santos) | `maria` | `maria.santos@boardease.ph` | `tenant123` | Active |
| Tenant (Bea Mendoza) | `bea` | `bea.mendoza@boardease.ph` | `tenant123` | Active |
| Tenant (Carlo Reyes) | `carlo` | `carlo.reyes@boardease.ph` | `tenant123` | Inactive (tests deactivated login block) |

## How to Run

1. **Direct Browser**: Open `index.html` directly in Chrome, Edge, or Firefox.
2. **VS Code Live Server (Recommended)**: Open the project folder in VS Code, right-click `index.html`, and choose **Open with Live Server**.

## Resetting Demo Data

All changes are saved to `localStorage` under `boardease_data_v1`. To restore the original seed data, run `DataService.resetToSeed()` in the browser console or clear site storage.
