import './env.js';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import fs from 'fs';
import path from 'path';
import { envValue, getDbPath, requireEnv } from './env.js';

const dbPath = getDbPath();

let dbInstance = null;

export async function getDb() {
  if (!dbInstance) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    dbInstance = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });
  }
  return dbInstance;
}

async function seedUser(db, { id, fullName, username, password, role, allowedCameras, createdAt }) {
  await db.run(
    'INSERT INTO users (id, fullName, username, password, role, allowedCameras, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, fullName, username, password, role, JSON.stringify(allowedCameras), createdAt]
  );
}

async function seedDefaultUsers(db) {
  const userCount = await db.get('SELECT COUNT(*) as count FROM users');
  if (userCount.count > 0) return;

  const createdAt = new Date().toISOString().split('T')[0];
  const adminUsername = requireEnv('DEFAULT_ADMIN_USERNAME');
  const adminPassword = requireEnv('DEFAULT_ADMIN_PASSWORD');
  const adminFullName = envValue('DEFAULT_ADMIN_FULLNAME', 'Bosh Administrator');

  console.log('Seeding default users from environment...');

  await seedUser(db, {
    id: '1',
    fullName: adminFullName,
    username: adminUsername,
    password: adminPassword,
    role: 'admin',
    allowedCameras: ['all'],
    createdAt
  });

  const operatorUsername = envValue('DEFAULT_OPERATOR_USERNAME');
  const operatorPassword = envValue('DEFAULT_OPERATOR_PASSWORD');

  if (operatorUsername && operatorPassword) {
    if (operatorUsername.toLowerCase() === adminUsername.toLowerCase()) {
      throw new Error('DEFAULT_OPERATOR_USERNAME admin loginidan farq qilishi kerak');
    }

    await seedUser(db, {
      id: '2',
      fullName: envValue('DEFAULT_OPERATOR_FULLNAME', operatorUsername),
      username: operatorUsername,
      password: operatorPassword,
      role: 'operator',
      allowedCameras: ['all'],
      createdAt
    });
  }

  console.log('Default users seeded successfully.');
}

export async function initDb() {
  const db = await getDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      fullName TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'operator',
      allowedCameras TEXT NOT NULL DEFAULT '[]',
      createdAt TEXT NOT NULL
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      createdAt TEXT NOT NULL
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS cameras (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      ip TEXT NOT NULL,
      port TEXT DEFAULT '554',
      protocol TEXT DEFAULT 'RTSP',
      rtspUrl TEXT DEFAULT '',
      roomId TEXT DEFAULT '',
      status TEXT DEFAULT 'online',
      ping INTEGER DEFAULT 10,
      createdAt TEXT NOT NULL
    );
  `);

  try {
    await db.exec(`ALTER TABLE cameras ADD COLUMN rtspUrl TEXT DEFAULT ''`);
  } catch (e) {
    // Column already exists
  }

  await db.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      user TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
  `);

  await seedDefaultUsers(db);

  return db;
}
