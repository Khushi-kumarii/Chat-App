import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { createClient } from 'redis';

dotenv.config();

import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import backupRoutes from './routes/backup.js';

const app = express();
app.use(cors({
  origin: "http://localhost:3000", // frontend origin
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization", "x-device-secret"]
}));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

export const redis = createClient({ url: process.env.REDIS_URI });
await redis.connect();

app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/backup', backupRoutes);

app.get('/', (req, res) => {
  res.send('API running');
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on ${process.env.PORT}`);
});
