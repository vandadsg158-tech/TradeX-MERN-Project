import Stock from '../models/Stock.js';
export async function listStocks(req, res) {
  const filter = {};
  if (req.query.q) filter.$or = [{ symbol: { $regex: req.query.q, $options: 'i' } }, { name: { $regex: req.query.q, $options: 'i' } }];
  if (req.query.sector && req.query.sector !== 'All') filter.sector = req.query.sector;
  res.json({ stocks: await Stock.find(filter).sort({ symbol: 1 }) });
}
export async function getStock(req, res) {
  const stock = await Stock.findById(req.params.id);
  if (!stock) return res.status(404).json({ message: 'Stock not found.' });
  res.json({ stock });
}
