# TradeX — Smart Stock Trading & Portfolio Management

A MERN-stack educational stock-market simulator. Users can register, browse sample NSE stocks, create a watchlist, buy/sell shares with virtual cash, review holdings and inspect trade history.

> **Important:** TradeX is a learning/demo application. It does not connect to a broker, place real orders, or provide live market data. The included stock prices are seeded sample values.

## Features
- JWT-based registration and login; passwords are hashed with bcrypt.
- Starting virtual balance of ₹1,00,000 per user.
- Stock search and sector filtering.
- Buy and sell simulated shares with balance/ownership validation.
- Portfolio holdings, average purchase price and unrealised P&L.
- Watchlist and transaction history.
- Responsive React dashboard with charts.

## Requirements
- Node.js 18 or newer (20 LTS recommended)
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- VS Code (recommended)

## 1. Start MongoDB
Install and start MongoDB locally, or create a free MongoDB Atlas database. The local default URI is `mongodb://127.0.0.1:27017/tradex`.

## 2. Configure and start the backend
Open a terminal in the project root:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and update `MONGO_URI` and `JWT_SECRET`. Example:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/tradex
JWT_SECRET=use_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
```

Seed the sample stock list, then start the API:

```bash
npm run seed
npm run dev
```

API health check: http://localhost:5000/api/health

## 3. Start the frontend
Open a **second terminal** in the project root:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` (the default API URL works locally), then run:

```bash
npm run dev
```

Open http://localhost:5173, create an account, and start trading with virtual cash.

## Project structure
```text
tradex/
├── backend/
│   └── src/
│       ├── config/       # MongoDB connection
│       ├── controllers/  # Request/business logic
│       ├── middleware/   # JWT authentication
│       ├── models/       # Mongoose schemas
│       ├── routes/       # REST API routes
│       ├── utils/        # Token helper
│       ├── seed.js       # Sample NSE stocks
│       └── server.js     # Express entry point
└── frontend/
    └── src/
        ├── components/   # Layout, table, trade modal, route guard
        ├── context/      # Authentication state
        ├── pages/        # Dashboard, markets, portfolio, watchlist, history
        ├── services/     # Axios API client
        ├── main.jsx
        └── styles.css
```

## Main API endpoints
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/stocks` | No | List/search stocks (`q`, `sector`) |
| GET | `/api/stocks/:id` | No | Stock detail |
| POST | `/api/trade` | Yes | Buy or sell (`stockId`, `type`, `quantity`) |
| GET | `/api/portfolio` | Yes | Holdings and account totals |
| GET | `/api/transactions` | Yes | Trade history |
| GET | `/api/watchlist` | Yes | Saved stocks |
| POST | `/api/watchlist/:stockId` | Yes | Toggle a stock in watchlist |

Authenticated endpoints require `Authorization: Bearer <token>`.

## How the trading calculation works
- **Buy:** `order total = current sample price × quantity`. The total is deducted from the user's virtual cash. The holding quantity and weighted average buy price are updated.
- **Sell:** the user must own at least the requested quantity. The order total is credited to virtual cash and the holding quantity is reduced.
- **Unrealised P&L:** `(current sample price − average buy price) × quantity`.
- Every completed trade creates a transaction record.

## Step-by-step explanation for your project viva
1. React renders the pages and sends HTTP requests through Axios.
2. Express receives requests and routes them to controller functions.
3. Mongoose reads/writes users, stocks, holdings and transactions in MongoDB.
4. During login, bcrypt verifies the password and JWT creates a signed session token.
5. Protected API routes verify the token before reading user-specific data.
6. The trade controller checks available cash or share quantity before recording a simulated trade.
7. The portfolio endpoint combines holdings with seeded stock prices to calculate market value and P&L.

## Notes / limitations
- Prices are static sample values created by `npm run seed`; no live feed is configured.
- This is not a production brokerage platform. A production trading system needs broker integration, stronger transaction/concurrency handling, audit controls, rate limiting, validation, monitoring and security review.
- The demo uses simple stock history points for chart-ready data; it is not historical exchange data.
