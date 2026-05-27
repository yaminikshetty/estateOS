# 🏛️ EstateOS: Full-Stack SaaS Property Management & IoT Automation

EstateOS is a state-of-the-art, premium full-stack SaaS property management platform engineered for real estate brokerages and property managers. It enables users to catalog properties, manage tenant listings, track leads, monitor transactions, and perform live smart property automation through a custom hardware IoT telemetry system.

Built with a modern, high-performance architecture, the platform features a secure multi-user JWT registration/login system and uses a robust **PostgreSQL** database with complete SaaS data isolation.

---

## ✨ Features

- 🔐 **SaaS Tenant Isolation**: Complete role-based data isolation. Every user registered has their own isolated catalog of properties, leads, tenants, deals, and tasks stored securely in PostgreSQL.
- 📊 **Real-Time Analytics Dashboard**: Live metrics tracking (KPI cards, area charts for revenue performance, listing category donut distributions) synced seamlessly with the database.
- 🎛️ **IoT Property Automation**: Active smart control center for connected properties (real-time lock state switching, smart thermostats, lighting control, battery levels, and telemetry events).
- 🏷️ **SaaS Onboarding Auto-Seeding**: When a new user registers, their account is instantly seeded with a high-fidelity catalog of villas, leads, and initial tasks to provide a premium day-one experience.
- 🔮 **Premium Ambient Dark Design**: Glassmorphic panels, glowing neon lights, and smooth animations using standard CSS transitions.

---

## 🛠️ Technology Stack

- **Frontend**: React (v18), TypeScript, TailwindCSS, Wouter (Routing), Recharts, Lucide React (Icons).
- **Backend**: Express.js (HTTP Server), Node.js, JWT (Authentication), BcryptJS (Password Hashing).
- **Database**: PostgreSQL (pg client pool, dynamic schema migrations).
- **Build & Dev Tooling**: Vite, TSX (fast TypeScript execution engine).

---

## 🚀 Setup & Installation Guide

To run EstateOS locally on your computer, follow these steps:

### 1. Prerequisites
- **Node.js** (v18 or higher)
- A **PostgreSQL** database (running locally or a cloud instance on Neon / Supabase)

### 2. Clone the Repository
```bash
git clone https://github.com/yaminikshetty/estateOS.git
cd estateOS
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory (or edit the existing `.env` template) and set your PostgreSQL connection string:
```env
# PostgreSQL Database Connection String
DATABASE_URL=postgresql://your_user:your_password@your_host:6543/postgres?sslmode=require
```

### 5. Start the Application

You can start the full-stack suite concurrently by running both the backend and frontend:

#### Step A: Spin up the Backend Server
```bash
npm run server
```
*The backend will automatically connect to PostgreSQL, run schema migrations to create all required tables, and start listening on port `5000`.*

#### Step B: Start the Vite Frontend
In a separate terminal:
```bash
npm run dev
```
*The Vite dev server will start at `http://localhost:5173`. Any API calls to `/api` are automatically proxied to the Express backend.*

---

## 🗄️ Database Schema Design

EstateOS automatically provisions the following relational schema inside your PostgreSQL database:

- `users`: Core account details (id, email, password_hash, full_name, created_at).
- `properties`: Listed property catalog (id, title, address, city, state, price, type, status, bedrooms, bathrooms, sqft, image, brokerage, owner_id).
- `tenants`: Renters and active leases (id, name, email, phone, leased_property, rent_amount, start_date, status, owner_id).
- `leads`: Client pipeline (id, name, email, phone, budget, quality, preferred_type, notes, owner_id).
- `deals`: Sales trackers (id, title, property, amount, agent, stage, close_date, owner_id).
- `tasks`: Daily operations (id, title, category, due_date, completed, owner_id).
- `iot_states`: Connected telemetry states (id, lock_state, temperature, thermostat_mode, light_brightness, light_warmth, current_usage, battery_level, owner_id).
- `iot_logs`: Dynamic events log (id, msg, time, level, owner_id).

---

## 🔒 Security & Performance
- Hashed password verification using standard **Blowfish Bcrypt** with 10-round salting.
- State-preserving JWT authorizations issued on login with a 7-day expiration.
- Dynamic key sanitizers for query builders, mitigating SQL injection vectors.
- Background short-polling coupled with immediate local dispatch triggers to emulate real-time socket performance on CRUD modifications.
