import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool, initializeDatabase, seedNewUser } from './db';

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'estateos_ultra_secure_secret_key_1337';

// Middleware
app.use(cors());
app.use(express.json());

// Extend express requests to include user details
interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    fullName: string;
  };
}

// Convert camelCase object key to snake_case for PostgreSQL
function camelToSnake(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(camelToSnake);
  }
  if (obj !== null && typeof obj === 'object') {
    const n: any = {};
    for (const key of Object.keys(obj)) {
      const snakeKey = key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
      n[snakeKey] = camelToSnake(obj[key]);
    }
    return n;
  }
  return obj;
}

// Convert snake_case object key to camelCase for React frontend
function snakeToCamel(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(snakeToCamel);
  }
  if (obj !== null && typeof obj === 'object') {
    const n: any = {};
    for (const key of Object.keys(obj)) {
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      n[camelKey] = snakeToCamel(obj[key]);
    }
    return n;
  }
  return obj;
}

// Valid columns mapping for dynamic query builder
const tableColumns: Record<string, string[]> = {
  properties: ['id', 'title', 'address', 'city', 'state', 'price', 'type', 'status', 'bedrooms', 'bathrooms', 'sqft', 'image', 'brokerage', 'owner_id'],
  tenants: ['id', 'name', 'email', 'phone', 'leased_property', 'rent_amount', 'start_date', 'status', 'owner_id'],
  leads: ['id', 'name', 'email', 'phone', 'budget', 'quality', 'preferred_type', 'notes', 'owner_id'],
  deals: ['id', 'title', 'property', 'amount', 'agent', 'stage', 'close_date', 'owner_id'],
  tasks: ['id', 'title', 'category', 'due_date', 'completed', 'owner_id'],
  iot_states: ['id', 'lock_state', 'temperature', 'thermostat_mode', 'light_brightness', 'light_warmth', 'current_usage', 'battery_level', 'owner_id'],
  iot_logs: ['id', 'msg', 'time', 'level', 'owner_id']
};

// JWT Verification Middleware
function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication token missing.' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token.' });
    }
    req.user = decoded;
    next();
  });
}

// =========================================================================
// Authentication Endpoints
// =========================================================================

// User Sign Up
app.post('/api/auth/signup', async (req: Request, res: Response) => {
  const { email, password, fullName } = req.body;

  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'Please provide email, password, and full name.' });
  }

  try {
    // Check if user already exists
    const userCheck = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = `usr_${Date.now()}`;

    // Create User
    await pool.query(
      'INSERT INTO users (id, email, password_hash, full_name) VALUES ($1, $2, $3, $4)',
      [userId, email.toLowerCase(), passwordHash, fullName]
    );

    // Auto-seed user sandbox records in PostgreSQL
    await seedNewUser(userId);

    // Generate JWT
    const token = jwt.sign({ userId, email: email.toLowerCase(), fullName }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: { userId, email, fullName }
    });
  } catch (err: any) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Server error during sign up.' });
  }
});

// User Login
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide both email and password.' });
  }

  try {
    // Fetch User
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    if (userResult.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const user = userResult.rows[0];

    // Verify Password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    // Generate JWT
    const token = jwt.sign({ userId: user.id, email: user.email, fullName: user.full_name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { userId: user.id, email: user.email, fullName: user.full_name }
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// Get Current User details
app.get('/api/auth/me', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userResult = await pool.query('SELECT id, email, full_name as "fullName" FROM users WHERE id = $1', [req.user?.userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json(userResult.rows[0]);
  } catch (err: any) {
    console.error('Auth check error:', err);
    res.status(500).json({ error: 'Server error.' });
  }
});

// =========================================================================
// SaaS Tenant Data CRUD Endpoints
// =========================================================================

// Fetch items
app.get('/api/data/:collection', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  const { collection } = req.params;
  const userId = req.user?.userId;

  if (!tableColumns[collection]) {
    return res.status(400).json({ error: `Invalid collection: ${collection}` });
  }

  try {
    const queryResult = await pool.query(
      `SELECT * FROM ${collection} WHERE owner_id = $1`,
      [userId]
    );

    // Convert keys back to camelCase for the react frontend
    const camelRows = snakeToCamel(queryResult.rows);
    res.json(camelRows);
  } catch (err: any) {
    console.error(`Fetch error on collection ${collection}:`, err);
    res.status(500).json({ error: `Failed to fetch data for ${collection}.` });
  }
});

// Create item
app.post('/api/data/:collection', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  const { collection } = req.params;
  const userId = req.user?.userId;
  const item = req.body;

  if (!tableColumns[collection]) {
    return res.status(400).json({ error: `Invalid collection: ${collection}` });
  }

  try {
    // Standardize IDs: generate one if missing
    const id = item.id || `${collection.slice(0, 2)}_${Date.now()}`;
    
    // Add owner_id and ID properties
    const completeItem = { ...item, id, ownerId: userId };
    
    // Convert to snake case
    const snakeObj = camelToSnake(completeItem);

    // Keep only valid table columns
    const columns = tableColumns[collection].filter(col => col in snakeObj);
    const values = columns.map(col => snakeObj[col]);
    const placeholders = columns.map((_, idx) => `$${idx + 1}`).join(', ');

    const queryText = `
      INSERT INTO ${collection} (${columns.join(', ')}) 
      VALUES (${placeholders}) 
      RETURNING *
    `;

    const result = await pool.query(queryText, values);
    res.status(201).json(snakeToCamel(result.rows[0]));
  } catch (err: any) {
    console.error(`Insert error on collection ${collection}:`, err);
    res.status(500).json({ error: `Failed to add record to ${collection}.` });
  }
});

// Update item
app.put('/api/data/:collection/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  const { collection, id } = req.params;
  const userId = req.user?.userId;
  const updates = req.body;

  if (!tableColumns[collection]) {
    return res.status(400).json({ error: `Invalid collection: ${collection}` });
  }

  try {
    const snakeObj = camelToSnake(updates);
    
    // Keep valid columns for updates (excluding id and owner_id)
    const columns = tableColumns[collection].filter(col => col !== 'id' && col !== 'owner_id' && col in snakeObj);

    if (columns.length === 0) {
      return res.status(400).json({ error: 'No valid columns provided for update.' });
    }

    const values = columns.map(col => snakeObj[col]);
    const sets = columns.map((col, idx) => `${col} = $${idx + 1}`).join(', ');

    // Push id and userId as final query params
    values.push(id);
    values.push(userId);

    const queryText = `
      UPDATE ${collection} 
      SET ${sets} 
      WHERE id = $${values.length - 1} AND owner_id = $${values.length}
      RETURNING *
    `;

    const result = await pool.query(queryText, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Record not found or access denied.' });
    }

    res.json(snakeToCamel(result.rows[0]));
  } catch (err: any) {
    console.error(`Update error on collection ${collection}:`, err);
    res.status(500).json({ error: `Failed to update record in ${collection}.` });
  }
});

// Delete item
app.delete('/api/data/:collection/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  const { collection, id } = req.params;
  const userId = req.user?.userId;

  if (!tableColumns[collection]) {
    return res.status(400).json({ error: `Invalid collection: ${collection}` });
  }

  try {
    const result = await pool.query(
      `DELETE FROM ${collection} WHERE id = $1 AND owner_id = $2 RETURNING *`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Record not found or access denied.' });
    }

    res.json({ success: true, deleted: snakeToCamel(result.rows[0]) });
  } catch (err: any) {
    console.error(`Delete error on collection ${collection}:`, err);
    res.status(500).json({ error: `Failed to delete record from ${collection}.` });
  }
});

// Initialize database schema and spin up Express Server
async function startServer() {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`🚀 EstateOS Fullstack Backend running on port ${PORT}`);
  });
}

startServer();
