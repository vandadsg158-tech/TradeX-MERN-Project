import mongoose from 'mongoose';
import User from '../models/User.js';
import Stock from '../models/Stock.js';
import Holding from '../models/Holding.js';
import Transaction from '../models/Transaction.js';

export async function trade(req, res) {
  try {
    const { stockId, type, quantity } = req.body;
    const qty = Number(quantity);
    if (!mongoose.isValidObjectId(stockId) || !['BUY', 'SELL'].includes(type) || !Number.isInteger(qty) || qty < 1 || qty > 100000) return res.status(400).json({ message: 'Enter a valid stock, trade type and whole-number quantity.' });
    const [user, stock] = await Promise.all([User.findById(req.user._id), Stock.findById(stockId)]);
    if (!stock) return res.status(404).json({ message: 'Stock not found.' });
    const total = Number((stock.price * qty).toFixed(2));
    let holding = await Holding.findOne({ user: user._id, stock: stock._id });
    if (type === 'BUY') {
      if (user.cashBalance < total) return res.status(400).json({ message: 'Insufficient virtual cash balance.' });
      user.cashBalance = Number((user.cashBalance - total).toFixed(2));
      if (!holding) holding = await Holding.create({ user: user._id, stock: stock._id, quantity: qty, averagePrice: stock.price });
      else {
        const newQty = holding.quantity + qty;
        holding.averagePrice = ((holding.quantity * holding.averagePrice) + total) / newQty;
        holding.quantity = newQty;
        await holding.save();
      }
    } else {
      if (!holding || holding.quantity < qty) return res.status(400).json({ message: 'You do not own enough shares to sell.' });
      user.cashBalance = Number((user.cashBalance + total).toFixed(2));
      holding.quantity -= qty;
      if (holding.quantity === 0) await holding.deleteOne(); else await holding.save();
    }
    await user.save();
    const transaction = await Transaction.create({ user: user._id, stock: stock._id, type, quantity: qty, price: stock.price, total });
    res.status(201).json({ message: `${type === 'BUY' ? 'Bought' : 'Sold'} ${qty} share(s) of ${stock.symbol}.`, transaction, cashBalance: user.cashBalance });
  } catch (error) { res.status(500).json({ message: 'Trade could not be completed.', error: error.message }); }
}
export async function portfolio(req, res) {
  const [user, holdings] = await Promise.all([User.findById(req.user._id).select('cashBalance'), Holding.find({ user: req.user._id }).populate('stock')]);
  const positions = holdings.map(h => ({ id: h._id, stock: h.stock, quantity: h.quantity, averagePrice: h.averagePrice, currentValue: h.quantity * h.stock.price, investedValue: h.quantity * h.averagePrice, profitLoss: h.quantity * (h.stock.price - h.averagePrice) }));
  const investedValue = positions.reduce((s, p) => s + p.investedValue, 0);
  const currentValue = positions.reduce((s, p) => s + p.currentValue, 0);
  res.json({ cashBalance: user.cashBalance, holdings: positions, investedValue, currentValue, totalValue: user.cashBalance + currentValue, profitLoss: currentValue - investedValue });
}
export async function transactions(req, res) {
  const items = await Transaction.find({ user: req.user._id }).populate('stock', 'symbol name').sort({ createdAt: -1 }).limit(100);
  res.json({ transactions: items });
}
export async function toggleWatchlist(req, res) {
  const stock = await Stock.findById(req.params.stockId);
  if (!stock) return res.status(404).json({ message: 'Stock not found.' });
  const user = await User.findById(req.user._id);
  const exists = user.watchlist.some(id => id.equals(stock._id));
  if (exists) user.watchlist = user.watchlist.filter(id => !id.equals(stock._id)); else user.watchlist.push(stock._id);
  await user.save();
  res.json({ watchlist: user.watchlist, added: !exists });
}
export async function getWatchlist(req, res) {
  const user = await User.findById(req.user._id).populate('watchlist');
  res.json({ stocks: user.watchlist });
}
