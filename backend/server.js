import './env.js';
import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import apiRouter from './routes/api.js';
import { envValue } from './env.js';

const app = express();
const PORT = Number(envValue('PORT', '5000')) || 5000;
const HOST = envValue('HOST', '0.0.0.0');

app.set('trust proxy', true);

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.use('/api', apiRouter);

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'UrSPI Smart Camera System API server is running',
    timestamp: new Date().toISOString()
  });
});

initDb()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`====================================================`);
      console.log(`  UrSPI Camera System Backend Server is running!`);
      console.log(`  URL: http://${HOST}:${PORT}`);
      console.log(`  API Endpoint: http://${HOST}:${PORT}/api`);
      console.log(`====================================================`);
    });
  })
  .catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
