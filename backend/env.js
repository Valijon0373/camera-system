import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ path: path.resolve(__dirname, '.env') });

export function envValue(name, fallback = '') {
  const value = process.env[name];
  if (value === undefined || value === null) return fallback;
  return String(value).trim();
}

export function requireEnv(name) {
  const value = envValue(name);
  if (!value) {
    throw new Error(`${name} .env faylida ko'rsatilishi shart`);
  }
  return value;
}

export function getDbPath() {
  const configured = envValue('DB_PATH');
  if (configured) {
    return path.isAbsolute(configured)
      ? configured
      : path.resolve(__dirname, configured);
  }
  return path.join(__dirname, 'database.sqlite');
}
