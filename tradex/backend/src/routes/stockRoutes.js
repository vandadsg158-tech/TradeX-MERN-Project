import { Router } from 'express';
import { listStocks, getStock } from '../controllers/stockController.js';
const router = Router();
router.get('/', listStocks);
router.get('/:id', getStock);
export default router;
