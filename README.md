# SettleSmart 💸

> An intelligent, real-time expense splitting application that minimizes transactions and uses machine learning to detect anomalies.

[![Render Deploy](https://img.shields.io/badge/Render-Deployed-success?style=flat&logo=render)](https://settlesmart-ws0y.onrender.com)
[![Vercel Deploy](https://img.shields.io/badge/Vercel-Deployed-black?style=flat&logo=vercel)](https://settle-smart-three.vercel.app)

SettleSmart takes the pain out of group expenses. Whether you're going on a trip, sharing a flat, or just splitting a dinner, SettleSmart instantly calculates the absolute minimum number of transactions needed for everyone to get paid back.

## ✨ Features

* **🧠 Debt Simplification**: Uses a greedy MaxHeap algorithm to guarantee the minimum number of transactions (N-1) needed to settle all debts.
* **⚡ Real-Time Updates**: Powered by Socket.io. When someone adds an expense or settles a debt, everyone's screen updates instantly.
* **👯 Multi-Payer Expenses**: Did multiple people chip in for the Airbnb? SettleSmart handles multi-payer splits flawlessly.
* **🔒 Two-Stage Settlement**: "Mark Paid" creates a pending request. The balance only updates when the receiver clicks "Confirm". Say goodbye to fraudulent settlements.
* **🤖 Anomaly Detection**: A Python ML microservice using Isolation Forests watches your group's spending patterns and warns you if someone accidentally types ₹1,00,000 instead of ₹1,000 for a burger.
* **📊 Visual Analytics**: Beautiful Recharts dashboards showing spending patterns.
* **🛡️ Secure**: JWT authentication, bcrypt password hashing, and protected API routes.

## 🏗️ Architecture

```ascii
                      +-------------------+
                      |   React Client    |
                      |   (Vite, Vercel)  |
                      +---------+---------+
                                | REST / Socket.io
                                v
                      +-------------------+
                      |   Node.js API     |
                      |   (Express, Render)|
                      +----+---------+----+
                           |         |
                  Mongoose |         | HTTP POST
                           v         v
+-------------------+      +---------+---------+
|  MongoDB Atlas    |      | Python ML Service |
|  (Database)       |      | (Flask, Scikit)   |
+-------------------+      +-------------------+
```

## 🚀 Local Development Setup

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB Atlas account (free tier)

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/SettleSmart.git
cd SettleSmart
```

### 2. Backend (Node.js) Setup
```bash
cd server
cp .env.example .env
# Fill in your MongoDB URI, a random JWT secret, and your Gmail app password in .env
npm install
npm start
```

### 3. Frontend (React) Setup
```bash
cd client
cp .env.example .env
# The defaults (localhost:5000) are fine for local development
npm install
npm run dev
```

### 4. Machine Learning Service (Python) Setup
```bash
cd ml_service
# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\activate   # Windows
# source venv/bin/activate # Mac/Linux

pip install -r requirements.txt
python app.py
```

## 📂 Project Structure

```
SettleSmart/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable UI elements
│   │   ├── pages/          # Full page views
│   │   ├── context/        # React Context (Auth)
│   │   ├── hooks/          # Custom hooks (useSocket)
│   │   └── services/       # Axios API calls
├── server/                 # Node.js API
│   ├── algorithms/         # Debt simplification (MaxHeap)
│   ├── controllers/        # Request handlers
│   ├── models/             # Mongoose schemas
│   ├── services/           # Core business logic
│   └── socket/             # Real-time event handling
└── ml_service/             # Python Microservice
    ├── services/           # Isolation Forest model
    └── app.py              # Flask server
```

## 🔑 Environment Variables Reference

### `server/.env`
| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | API port (default 5000) | No |
| `MONGODB_URI` | Your MongoDB connection string | **Yes** |
| `JWT_SECRET` | Secret key for signing tokens | **Yes** |
| `JWT_EXPIRE` | Token expiry (e.g., '7d') | **Yes** |
| `EMAIL_USER` | Gmail address for notifications | **Yes** |
| `EMAIL_APP_PASSWORD`| Gmail App Password | **Yes** |
| `ML_SERVICE_URL` | URL of the Python service | **Yes** |
| `CLIENT_URL` | Frontend URL for CORS | **Yes** |

### `client/.env`
| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_API_URL` | URL of the Node API | **Yes** |
| `VITE_SOCKET_URL` | URL of the Node Socket.io | **Yes** |

---
**Built by Prajjwal Joshi**  
B.Tech CSE, NSUT Delhi (2023-2027)
