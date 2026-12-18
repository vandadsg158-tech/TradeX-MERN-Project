import 'dotenv/config';
import { connectDB } from './config/db.js';
import Stock from './models/Stock.js';
const data = [
  ['RELIANCE','Reliance Industries','Energy',1284.5,1.24],['TCS','Tata Consultancy Services','Technology',3421.8,-0.42],['INFY','Infosys','Technology',1588.2,0.86],['HDFCBANK','HDFC Bank','Banking',1762.4,0.31],['ICICIBANK','ICICI Bank','Banking',1298.7,1.12],['ITC','ITC Limited','FMCG',432.6,-0.18],['SBIN','State Bank of India','Banking',812.3,0.74],['BHARTIARTL','Bharti Airtel','Telecom',1645.9,1.56],['WIPRO','Wipro','Technology',298.4,-0.63],['TATAMOTORS','Tata Motors','Automobile',742.1,0.92],['LT','Larsen & Toubro','Infrastructure',3560.0,0.47],['ASIANPAINT','Asian Paints','Consumer',2310.5,-1.05]
];
await connectDB();
for (const [symbol,name,sector,price,changePercent] of data) {
  const change = Number((price * changePercent / 100).toFixed(2));
  const history = Array.from({length: 12}, (_,i) => ({ time: `${i*2}:00`, price: Number((price - change * (11-i) / 11 + Math.sin(i*1.4)*price*.006).toFixed(2)) }));
  await Stock.findOneAndUpdate({symbol}, {symbol,name,sector,price,change,changePercent,history,exchange:'NSE'}, {upsert:true,new:true});
}
console.log('Demo stocks inserted/updated.');
process.exit(0);
