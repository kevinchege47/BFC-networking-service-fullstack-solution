# NetMonitor — Network Device Monitoring Service

A full-stack service for registering network infrastructure assets and tracking their operational status in real time.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
    - [Backend](#backend)
    - [Frontend](#frontend)
- [API Reference](#api-reference)
- [Database Migrations](#database-migrations)
- [Running Tests](#running-tests)
- [Design Decisions & Assumptions](#design-decisions--assumptions)
- [Project Structure](#project-structure)

---

## Overview

NetMonitor provides:

1. **Device Registration** — Register CPEs, Routers, Switches, Access Points, Firewalls, ONTs and other network assets.
2. **Status Reporting** — Devices submit periodic reports with status (`ONLINE`, `OFFLINE`, `DEGRADED`) and an optional diagnostic message.
3. **Device List View** — All devices with current status, last report timestamp, and a **stale indicator** (no report in the last 15 minutes).
4. **Device Detail View** — Individual device info with the 20 most recent status reports in a timeline.

---

## Architecture

```
┌─────────────────────────────────┐
│        React + TypeScript       │  ← Vite dev server :5173
│    Tailwind CSS  /  Lucide      │
└───────────────┬─────────────────┘
                │  HTTP (proxied in dev)
                ▼
┌─────────────────────────────────┐
│      Spring Boot 3 REST API     │  ← :8080
│  /api/devices  ·  /api/docs     │
└───────────────┬─────────────────┘
                │  JPA
                ▼
┌─────────────────────────────────┐
│     H2 In-Memory Database       │  ← Flyway migrations
│  devices  ·  status_reports     │
└─────────────────────────────────┘
```

---

## Technology Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Java 21, Spring Boot 3.2, Spring Data JPA |
| Database  | H2 (in-memory), Flyway migrations   |
| Validation| Jakarta Bean Validation             |
| Docs      | SpringDoc OpenAPI / Swagger UI      |
| Frontend  | React 18, TypeScript, Vite          |
| Styling   | Tailwind CSS 3                      |
| Icons     | Lucide React                        |
| Testing (BE) | JUnit 5, Mockito, Spring MockMvc |
| Testing (FE) | Vitest, Testing Library          |

---

## Prerequisites

- **Java 21+** — `java --version`
- **Maven 3.8+** — `mvn --version`
- **Node.js 20+** — `node --version`
- **npm 9+** — `npm --version`

---

## Getting Started

### Backend

```bash
cd backend

# Run with Maven (starts on port 8080)
mvn spring-boot:run

# Or build a jar first
mvn clean package -DskipTests
java -jar target/network-monitor-0.0.1-SNAPSHOT.jar
```

**Useful URLs (once running):**

| URL | Description |
|-----|-------------|
| `http://localhost:8080/swagger-ui.html` | Interactive API docs |
| `http://localhost:8080/api-docs` | OpenAPI JSON spec |
| `http://localhost:8080/h2-console` | H2 database browser (dev only) |

> H2 Console settings: JDBC URL `jdbc:h2:mem:networkmonitor`, Username `sa`, Password *(blank)*

---

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server (proxies /api → localhost:8080)
npm run dev
```

Open **http://localhost:5173** in your browser.

```bash
# Production build
npm run build
npm run preview
```

---

## API Reference

All endpoints are under `/api/devices`.

### Register a device

```
POST /api/devices
Content-Type: application/json

{
  "name": "Edge Router A",
  "deviceType": "ROUTER",        // CPE | ROUTER | SWITCH | ACCESS_POINT | FIREWALL | ONT | OTHER
  "hostname": "192.168.1.1",
  "location": "Data Centre 1, Rack 4"
}
```

**201 Created** → returns the registered device summary.  
**400 Bad Request** → validation errors.  
**409 Conflict** → hostname already registered.

---

### Submit a status report

```
POST /api/devices/{deviceId}/status
Content-Type: application/json

{
  "status": "ONLINE",            // ONLINE | OFFLINE | DEGRADED
  "message": "CPU load normal"   // optional
}
```

**201 Created** → returns the created report.  
**404 Not Found** → device does not exist.

---

### List all devices

```
GET /api/devices
```

**200 OK** → array of device summaries including `currentStatus`, `lastReportAt`, and `stale`.

---

### Get device detail

```
GET /api/devices/{deviceId}
```

**200 OK** → device info with `recentReports` (up to 20, ordered newest first).  
**404 Not Found** → device does not exist.

---

## Database Migrations

Flyway manages schema versioning. Migration scripts live in:

```
backend/src/main/resources/db/migration/
├── V1__create_devices_table.sql
└── V2__create_status_reports_table.sql
```

Migrations run automatically on startup. To add a new migration, create `V3__description.sql` following the same naming convention.

**Schema overview:**

```sql
devices (
  id            VARCHAR(36) PK,
  name          VARCHAR(255),
  device_type   VARCHAR(50),   -- enum: CPE, ROUTER, SWITCH, ...
  hostname      VARCHAR(255) UNIQUE,
  location      VARCHAR(255),
  registered_at TIMESTAMP
)

status_reports (
  id          VARCHAR(36) PK,
  device_id   VARCHAR(36) FK → devices.id,
  status      VARCHAR(20),    -- enum: ONLINE, OFFLINE, DEGRADED
  message     VARCHAR(1000),
  reported_at TIMESTAMP
)
```

---

## Running Tests

### Backend

```bash
cd backend

# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=DeviceServiceTest

# Run with coverage report
mvn test jacoco:report
# Report: target/site/jacoco/index.html
```

**Test coverage:**

| Test class | What it tests |
|---|---|
| `DeviceServiceTest` | Unit tests for all service methods, stale logic, exception paths |
| `DeviceControllerTest` | MockMvc slice tests for all REST endpoints, validation, error responses |
| `RepositoryIntegrationTest` | `@DataJpaTest` tests for custom queries, cascade deletes, ordering |
| `DeviceEndToEndTest` | Full Spring context integration tests: lifecycle, stale, conflict, report limit |

### Frontend

```bash
cd frontend

# Run tests once
npm test

# Watch mode
npm run test:ui

# With coverage
npm run test:coverage
```

**Test coverage:**

| Test file | What it tests |
|---|---|
| `StatusBadge.test.tsx` | All status variants, null state, stale indicator |
| `devicesApi.test.ts` | All API methods, error handling, ApiError shape |
| `useDevices.test.ts` | Loading state, error state, refresh, error clearing |
| `RegisterDeviceModal.test.tsx` | Form rendering, submit, success callbacks, error display |

---

## Design Decisions & Assumptions

### Stale detection
A device is **stale** if its most recent report was submitted more than 15 minutes ago, or if it has never reported at all (new devices are immediately considered stale until their first report). The threshold is configurable via `app.stale-threshold-minutes` in `application.properties`.

### Hostname uniqueness
Hostnames/IPs must be unique across the system. Attempting to register a second device with an existing hostname returns `409 Conflict`. This mirrors real network topology where an IP or hostname identifies a single endpoint.

### UUID primary keys
UUIDs are generated application-side (not database-side) to avoid coupling to database sequences and to simplify distributed deployment in future.

### No authentication
Authentication and authorisation are out of scope for this assignment. In production these endpoints would be protected by OAuth2/JWT or mTLS.

### H2 in-memory database
H2 is used for simplicity and zero setup. The schema and Flyway scripts are fully compatible with PostgreSQL and MySQL — switching requires only a dependency swap and updated `spring.datasource.*` properties.

### Frontend auto-refresh
The device list polls the API every 30 seconds to reflect status changes without requiring a manual refresh. The interval is configurable via the `useDevices` hook parameter.

### Error responses
The backend uses RFC 7807 **Problem Details** (`ProblemDetail`) for all error responses, giving clients a consistent structure with `status`, `title`, `detail`, and optional `errors` map for validation failures.

---

## Project Structure

```
network-monitor/
├── backend/
│   ├── pom.xml
│   └── src/
│       ├── main/
│       │   ├── java/com/bcsgroup/networkmonitor/
│       │   │   ├── NetworkMonitorApplication.java
│       │   │   ├── config/WebConfig.java
│       │   │   ├── controller/DeviceController.java
│       │   │   ├── dto/                      # Request & response DTOs
│       │   │   ├── exception/                # Custom exceptions + global handler
│       │   │   ├── model/                    # JPA entities + enums
│       │   │   ├── repository/               # Spring Data repositories
│       │   │   └── service/DeviceService.java
│       │   └── resources/
│       │       ├── application.properties
│       │       └── db/migration/             # Flyway SQL migrations
│       └── test/
│           └── java/com/bcsgroup/networkmonitor/
│               ├── controller/               # MockMvc + E2E tests
│               ├── repository/               # @DataJpaTest
│               └── service/                  # Unit tests
└── frontend/
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.ts
    └── src/
        ├── api/devices.ts                    # API client + ApiError
        ├── components/                       # Reusable UI components
        ├── hooks/                            # useDevices, useDeviceDetail
        ├── pages/                            # DeviceListPage, DeviceDetailPage
        ├── test/                             # Vitest test files
        └── types/index.ts                    # Shared TypeScript types
```