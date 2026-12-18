import mongoose from 'mongoose';
const stockSchema = new mongoose.Schema({
  symbol: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true },
  exchange: { type: String, default: 'NSE' },
  sector: { type: String, default: 'Other' },
  price: { type: Number, required: true, min: 0 },
  change: { type: Number, default: 0 },
  changePercent: { type: Number, default: 0 },
  history: [{ time: String, price: Number }]
}, { timestamps: true });
export default mongoose.model('Stock', stockSchema);
