import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { notFound, errorHandler } from "./middleware/index.middleware";
import { connectToDB, createPool } from 'scheduler-services';
import indexRoutes from './routes/index.routes';

dotenv.config();
connectToDB();
createPool();

const app = express();

const origins = (process.env.CORS_ORIGIN as string).split(', ');

app.use(cors({ 
  origin: origins, 
  credentials: true,
  exposedHeaders: ['Content-Type', 'Authorization', 
    'refreshToken', 'Content-Disposition', 'X-Custom-Header']
}));
app.use(express.json({limit: '16kb'}));
app.use(express.urlencoded({extended: true, limit: '16kb'}));
app.use(express.static('public'));

// add routes to the application interface
app.use('/api/general', indexRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;