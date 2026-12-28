import dotenv from 'dotenv';
import  express from "express";
import cors from 'cors';
import routes from './routes';
import { connectToDB, createPool } from 'scheduler-services';

dotenv.config();
connectToDB();
createPool();

const app = express();

const origins = (process.env.CORS_ORIGIN as string).split(', ');

app.use(cors({ 
  origin: origins, 
  credentials: true,
  exposedHeaders: ['Content-Type', 'Authorization', 'refreshToken', 'X-Custom-Header']
}));
app.use(express.json({limit: '16kb'}));
app.use(express.urlencoded({extended: true, limit: '16kb'}));
app.use(express.static('public'));

app.use('/api/authentication', routes);

export default app;