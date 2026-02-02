import express, {Request, Response} from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';

// Load env vars
dotenv.config();

// Database connection will be established on server start

const app = express();
const PORT = process.env.PORT || 5000;

// Global Middleware
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
    credentials: true,
  }),
);
app.use(express.json());

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({status: 'ok', uptime: process.uptime()});
});

// Basic Route
app.get('/', (req: Request, res: Response) => {
  res.send('Sindri Resume Builder API is running');
});

// Start Server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(
      `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`,
    );
  });
};

void startServer();
