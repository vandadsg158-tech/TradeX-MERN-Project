import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import stockRoutes from './routes/stockRoutes.js';
import tradingRoutes from './routes/tradingRoutes.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.get('/api/health', (_req,res) => res.json({ status:'ok', app:'TradeX API' }));
app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);
app.use('/api', tradingRoutes);
app.use((err,_req,res,_next) => { console.error(err); res.status(500).json({message:'Unexpected server error.'}); });
const port = process.env.PORT || 5000;
connectDB().then(() => app.listen(port, () => console.log(`TradeX API running on http://localhost:${port}`))).catch(err => { console.error(err); process.exit(1); });
