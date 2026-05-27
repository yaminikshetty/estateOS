import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';

// Load environmental configuration
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const connectionString = process.env.DATABASE_URL;

export const pool = new pg.Pool({
  connectionString: connectionString || 'postgresql://postgres:postgres@localhost:5432/estateos',
  // In production, we might want ssl: { rejectUnauthorized: false }
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined
});

// Test connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ EstateOS PostgreSQL connection failure:', err.message);
  } else {
    console.log('✅ EstateOS PostgreSQL connected successfully at:', res.rows[0].now);
  }
});

// Schema definition SQL
const MIGRATION_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(255) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS properties (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    price NUMERIC NOT NULL,
    type VARCHAR(255) NOT NULL,
    status VARCHAR(255) NOT NULL,
    bedrooms NUMERIC,
    bathrooms NUMERIC,
    sqft INTEGER,
    image TEXT,
    brokerage VARCHAR(255),
    owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(255),
    leased_property VARCHAR(255),
    rent_amount NUMERIC,
    start_date VARCHAR(255),
    status VARCHAR(255),
    owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS leads (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(255),
    budget NUMERIC,
    quality VARCHAR(255),
    preferred_type VARCHAR(255),
    notes TEXT,
    owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS deals (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    property VARCHAR(255),
    amount NUMERIC,
    agent VARCHAR(255),
    stage VARCHAR(255),
    close_date VARCHAR(255),
    owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id VARCHAR(255) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(255),
    due_date VARCHAR(255),
    completed BOOLEAN DEFAULT FALSE,
    owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS iot_states (
    id VARCHAR(255) PRIMARY KEY,
    lock_state VARCHAR(255),
    temperature INTEGER,
    thermostat_mode VARCHAR(255),
    light_brightness INTEGER,
    light_warmth VARCHAR(255),
    current_usage NUMERIC,
    battery_level INTEGER,
    owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS iot_logs (
    id VARCHAR(255) PRIMARY KEY,
    msg TEXT,
    time VARCHAR(255),
    level VARCHAR(255),
    owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
  );
`;

// Initialize Tables
export async function initializeDatabase() {
  try {
    await pool.query(MIGRATION_SQL);
    console.log('⚡ EstateOS: PostgreSQL schema verified and migration applied successfully.');
  } catch (err: any) {
    console.error('❌ EstateOS Schema initialization error:', err.message);
  }
}

// Seed templates matching front-end defaults
const seedTemplates: Record<string, any[]> = {
  properties: [
    { id: "p1", title: "Palo Alto Modern Villa", address: "248 Sheridan Ave", city: "Palo Alto", state: "CA", price: 4850000, type: "residential", status: "active", bedrooms: 5, bathrooms: 4.5, sqft: 4200, image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80", brokerage: "Apex Brokerage" },
    { id: "p2", title: "San Francisco Penthouse", address: "555 Mission St Suite 40B", city: "San Francisco", state: "CA", price: 2450000, type: "residential", status: "pending", bedrooms: 2, bathrooms: 2, sqft: 1800, image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80", brokerage: "Summit Partners" },
    { id: "p3", title: "Silicon Valley Tech HQ", address: "3000 Sand Hill Rd", city: "Menlo Park", state: "CA", price: 18500000, type: "commercial", status: "active", sqft: 22000, image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80", brokerage: "Sand Hill Realty" },
    { id: "p4", title: "Sunnyvale Luxury Rental", address: "812 W Remington Dr", city: "Sunnyvale", state: "CA", price: 4500, type: "rental", status: "active", bedrooms: 3, bathrooms: 2, sqft: 1450, image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80", brokerage: "Valley Rentals" }
  ],
  tenants: [
    { id: "t1", name: "Alex Rivera", email: "alex.rivera@example.com", phone: "(650) 555-0192", leasedProperty: "Palo Alto Modern Villa", rentAmount: 8500, startDate: "2024-01-15", status: "active" },
    { id: "t2", name: "Clara Vance", email: "clara.v@example.com", phone: "(415) 555-0143", leasedProperty: "San Francisco Penthouse Suite 4B", rentAmount: 5200, startDate: "2024-03-01", status: "active" },
    { id: "t3", name: "Jordan Brooks", email: "j.brooks@example.com", phone: "(408) 555-0188", leasedProperty: "Sunnyvale Luxury Rental", rentAmount: 4500, startDate: "2025-02-10", status: "pending" },
    { id: "t4", name: "Eleanor Vance", email: "evance@company.com", phone: "(650) 555-0111", leasedProperty: "Silicon Valley Tech HQ", rentAmount: 48000, startDate: "2022-09-01", status: "active" }
  ],
  leads: [
    { id: "l1", name: "Marcus Aurelius", email: "marcus@rome.org", phone: "(650) 555-4422", budget: 5200000, quality: "hot", preferredType: "residential", notes: "Requires high-tech smart locks and solar integrations" },
    { id: "l2", name: "Helena Rostova", email: "helena.r@example.com", phone: "(415) 555-9011", budget: 3100000, quality: "warm", preferredType: "residential", notes: "Looking for property in Palo Alto or Sunnyvale" },
    { id: "l3", name: "Cyrus Tech Ventures", email: "investment@cyrustech.io", phone: "(650) 555-8833", budget: 20000000, quality: "hot", preferredType: "commercial", notes: "Wants full building automation with energy footprints monitoring" },
    { id: "l4", name: "Darius Sterling", email: "dsterling@gmail.com", phone: "(408) 555-1212", budget: 1200000, quality: "cold", preferredType: "residential", notes: "Standard starter home, smart features not required" }
  ],
  deals: [
    { id: "d1", title: "Palo Alto Villa Lease Purchase", property: "Palo Alto Modern Villa", amount: 4850000, agent: "Sarah Jenkins", stage: "escrow", closeDate: "2026-06-12" },
    { id: "d2", title: "SF Mission Office Space Lease", property: "San Francisco Penthouse Suite 4B", amount: 180000, agent: "Michael Chen", stage: "closed", closeDate: "2026-05-18" },
    { id: "d3", title: "Sunnyvale Rental Agreement", property: "Sunnyvale Luxury Rental", amount: 54000, agent: "Amara Okoro", stage: "under_contract", closeDate: "2026-06-01" },
    { id: "d4", title: "Sand Hill Rd HQ Commercial Sale", property: "Silicon Valley Tech HQ", amount: 18500000, agent: "Sarah Jenkins", stage: "offer_sent", closeDate: "2026-07-20" }
  ],
  tasks: [
    { id: "tk1", title: "Verify battery backup integration in Palo Alto Villa", category: "iot", dueDate: "2026-05-28", completed: false },
    { id: "tk2", title: "Draft commercial lease contract for Silicon Valley HQ", category: "acquisitions", dueDate: "2026-06-02", completed: false },
    { id: "tk3", title: "Schedule physical inspection of SF Penthouse water sensors", category: "maintenance", dueDate: "2026-05-30", completed: true },
    { id: "tk4", title: "Install firmware update on Smart Locks in Sunnyvale rental", category: "iot", dueDate: "2026-05-27", completed: false }
  ],
  iot_states: [
    { id: "p1", lockState: 'LOCKED', temperature: 72, thermostatMode: 'COOL', lightBrightness: 75, lightWarmth: 'WARM', currentUsage: 1.84, batteryLevel: 98 },
    { id: "p2", lockState: 'UNLOCKED', temperature: 68, thermostatMode: 'HEAT', lightBrightness: 40, lightWarmth: 'DAYLIGHT', currentUsage: 0.95, batteryLevel: 100 },
    { id: "p3", lockState: 'LOCKED', temperature: 70, thermostatMode: 'ECO', lightBrightness: 90, lightWarmth: 'COOL', currentUsage: 14.2, batteryLevel: 92 }
  ],
  iot_logs: [
    { id: "l_1", msg: "Smart Property gateway connected successfully", time: "11:20:05 PM", level: "success" },
    { id: "l_2", msg: "Environment checks: Normal (Temp 72°F, Humidity 45%)", time: "11:20:06 PM", level: "info" }
  ]
};

// Seed function for a newly registered user (ensures premium experience upon signup)
export async function seedNewUser(userId: string) {
  console.log(`🌱 Seeding default real estate data for new user: ${userId}`);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Properties
    for (const p of seedTemplates.properties) {
      await client.query(
        `INSERT INTO properties (id, title, address, city, state, price, type, status, bedrooms, bathrooms, sqft, image, brokerage, owner_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         ON CONFLICT (id) DO NOTHING`,
        [`${p.id}_${userId}`, p.title, p.address, p.city, p.state, p.price, p.type, p.status, p.bedrooms, p.bathrooms, p.sqft, p.image, p.brokerage, userId]
      );
    }

    // 2. Tenants
    for (const t of seedTemplates.tenants) {
      await client.query(
        `INSERT INTO tenants (id, name, email, phone, leased_property, rent_amount, start_date, status, owner_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [`${t.id}_${userId}`, t.name, t.email, t.phone, t.leasedProperty, t.rentAmount, t.startDate, t.status, userId]
      );
    }

    // 3. Leads
    for (const l of seedTemplates.leads) {
      await client.query(
        `INSERT INTO leads (id, name, email, phone, budget, quality, preferred_type, notes, owner_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [`${l.id}_${userId}`, l.name, l.email, l.phone, l.budget, l.quality, l.preferredType, l.notes, userId]
      );
    }

    // 4. Deals
    for (const d of seedTemplates.deals) {
      await client.query(
        `INSERT INTO deals (id, title, property, amount, agent, stage, close_date, owner_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [`${d.id}_${userId}`, d.title, d.property, d.amount, d.agent, d.stage, d.closeDate, userId]
      );
    }

    // 5. Tasks
    for (const tk of seedTemplates.tasks) {
      await client.query(
        `INSERT INTO tasks (id, title, category, due_date, completed, owner_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [`${tk.id}_${userId}`, tk.title, tk.category, tk.dueDate, tk.completed, userId]
      );
    }

    // 6. IoT States
    for (const iot of seedTemplates.iot_states) {
      await client.query(
        `INSERT INTO iot_states (id, lock_state, temperature, thermostat_mode, light_brightness, light_warmth, current_usage, battery_level, owner_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [`${iot.id}_${userId}`, iot.lockState, iot.temperature, iot.thermostatMode, iot.lightBrightness, iot.lightWarmth, iot.currentUsage, iot.batteryLevel, userId]
      );
    }

    // 7. IoT Logs
    for (const log of seedTemplates.iot_logs) {
      await client.query(
        `INSERT INTO iot_logs (id, msg, time, level, owner_id)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [`${log.id}_${userId}`, log.msg, log.time, log.level, userId]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ Seeding completed for user: ${userId}`);
  } catch (err: any) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed for user:', userId, err.message);
  } finally {
    client.release();
  }
}
