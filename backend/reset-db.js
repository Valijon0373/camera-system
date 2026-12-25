import './env.js';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import fs from 'fs';
import path from 'path';
import { envValue, getDbPath, requireEnv } from './env.js';

async function reset() {
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.exec('DELETE FROM rooms;');
  await db.exec('DELETE FROM cameras;');
  await db.exec('DELETE FROM logs;');
  await db.exec('DELETE FROM users;');

  const createdAt = new Date().toISOString().split('T')[0];
  const adminUsername = requireEnv('DEFAULT_ADMIN_USERNAME');
  const adminPassword = requireEnv('DEFAULT_ADMIN_PASSWORD');

  await db.run(
    'INSERT INTO users (id, fullName, username, password, role, allowedCameras, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ['1', envValue('DEFAULT_ADMIN_FULLNAME', 'Bosh Administrator'), adminUsername, adminPassword, 'admin', JSON.stringify(['all']), createdAt]
  );

  const operatorUsername = envValue('DEFAULT_OPERATOR_USERNAME');
  const operatorPassword = envValue('DEFAULT_OPERATOR_PASSWORD');
  if (operatorUsername && operatorPassword) {
    await db.run(
      'INSERT INTO users (id, fullName, username, password, role, allowedCameras, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ['2', envValue('DEFAULT_OPERATOR_FULLNAME', operatorUsername), operatorUsername, operatorPassword, 'operator', JSON.stringify(['all']), createdAt]
    );
  }

  console.log('Database cleaned successfully!');
  const users = await db.all('SELECT id, fullName, username, role FROM users');
  const rooms = await db.all('SELECT * FROM rooms');
  const cameras = await db.all('SELECT * FROM cameras');
  const logs = await db.all('SELECT * FROM logs');

  console.log('Users count:', users.length, users);
  console.log('Rooms count:', rooms.length);
  console.log('Cameras count:', cameras.length);
  console.log('Logs count:', logs.length);
}

reset();
