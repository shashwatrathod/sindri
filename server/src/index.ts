import express, {Request, Response} from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import connectDB from './config/db';
import projectRoutes from './routes/projectRoutes';
import {errorHandler} from './middleware/errorHandler';

// Load env vars
dotenv.config();

// Database connection will be established on server start

const app = express();
const PORT = process.env.PORT || 5000;

// Global Middleware
app.use(helmet()); // Security headers
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
    credentials: true,
  }),
);
app.use(express.json({limit: '10mb'})); // JSON body parser with size limit

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({status: 'ok', uptime: process.uptime()});
});

// Basic Route
app.get('/', (req: Request, res: Response) => {
  res.send('Sindri Resume Builder API is running');
});

// API Routes
app.use('/api/projects', projectRoutes);

// Error Handler (must be last)
app.use(errorHandler);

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
