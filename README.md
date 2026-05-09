# 🌱 AgriTech Platform

A fullstack agricultural management system built with React, Flask, PostgreSQL, and AI yield prediction. Designed for farmers, agronomists, and administrators to manage farms, track crops, monitor weather, record yields, and analyse profitability.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start with Docker](#quick-start-with-docker)
- [Local Development](#local-development)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Models](#database-models)
- [Frontend Pages](#frontend-pages)
- [AI Yield Prediction](#ai-yield-prediction)
- [User Roles](#user-roles)
- [Deployment](#deployment)
- [Packaging](#packaging)

---

## Features

| # | Feature | Description |
|---|---------|-------------|
| 1 | Authentication | JWT login and registration with role-based access |
| 2 | Farm Management | Create and manage farms with location tracking |
| 3 | Crop Tracking | Full lifecycle: planted → growing → harvested |
| 4 | Yield Recording | Log yield per crop in kg with history chart |
| 5 | Expense & Sales Tracking | Record costs by category and sales revenue |
| 6 | Profitability Dashboard | Net profit/loss with expense breakdown per crop |
| 7 | CSV Export | Download farm crop reports as CSV |
| 8 | Live Analytics | Real-time yield trends and revenue charts from database |
| 9 | Weather Widget | Live temperature, humidity and conditions via OpenWeatherMap |
| 10 | Harvest Notifications | Overdue harvest alerts on dashboard |
| 11 | AI Yield Predictor | Predict expected yield from rainfall, temperature and fertilizer |
| 12 | User Management | Admin panel to manage users and assign roles |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TailwindCSS, Recharts, React Router v6 |
| Backend | Flask, Flask-JWT-Extended, Flask-SQLAlchemy, Flask-CORS |
| Database | PostgreSQL 15 |
| Auth | JWT tokens, bcrypt password hashing |
| AI | scikit-learn LinearRegression, joblib, pandas |
| Weather | OpenWeatherMap API |
| Infra | Docker, Docker Compose |
| Deployment | Render, Fly.io |

---

## Project Structure

```
Agricultural-fullstackProject/
├── backend/
│   ├── app.py                  # Flask app, blueprint registration, db init
│   ├── auth.py                 # bcrypt password hashing helpers
│   ├── models.py               # SQLAlchemy models
│   ├── requirements.txt        # Python dependencies
│   ├── Dockerfile
│   ├── ai/
│   │   ├── train_model.py      # Train and save yield prediction model
│   │   └── yield_model.pkl     # Saved model (generated after training)
│   └── routes/
│       ├── auth_routes.py      # /auth/register, /auth/login
│       ├── farm_routes.py      # /api/farms/
│       ├── crop_routes.py      # /api/crops/ + yields, expenses, sales, analytics
│       ├── weather_routes.py   # /api/weather/:city
│       ├── ai_routes.py        # /api/ai/predict
│       └── admin_routes.py     # /api/admin/users
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── Dockerfile
│   └── src/
│       ├── main.jsx
│       ├── App.jsx             # Router with PrivateRoute guard
│       ├── api.js              # Axios instance with JWT interceptor
│       ├── components/
│       │   ├── Navbar.jsx      # Shared navigation bar
│       │   ├── WeatherWidget.jsx
│       │   └── YieldChart.jsx
│       └── pages/
│           ├── Login.jsx
│           ├── Dashboard.jsx   # Farms, stats, weather, notifications
│           ├── FarmDetail.jsx  # Crops, yields, expenses, profit, CSV export
│           ├── Analytics.jsx   # Live yield trends and revenue charts
│           ├── Predict.jsx     # AI yield prediction form
│           └── Admin.jsx       # User management (admin only)
├── docker-compose.yml
├── render.yaml
├── fly.toml
├── package_repo.py
├── .env.example
├── .gitignore
└── README.md
```

---

## Quick Start with Docker

**Prerequisites:** Docker and Docker Compose installed.

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd Agricultural-fullstackProject

# 2. Set up environment variables
cp .env.example .env
# Edit .env and add your OPENWEATHER_API_KEY

# 3. Start all services
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| PostgreSQL | localhost:5432 |

**First time setup — run in a second terminal:**

```bash
# Create your first admin user
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@agri.com","password":"admin123","role":"admin"}'

# Train the AI model
docker compose exec backend python ai/train_model.py
```

Then open http://localhost:3000/login and log in.

---

## Local Development

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

export DATABASE_URL=postgresql+psycopg2://agri:agri123@localhost:5432/agritech
export JWT_SECRET_KEY=devkey
export OPENWEATHER_API_KEY=your_key_here

python app.py
```

### Train AI Model (first time only)

```bash
cd backend
python ai/train_model.py
# Output: Model trained and saved to /app/ai/yield_model.pkl
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET_KEY` | Yes | Secret key for signing JWT tokens |
| `OPENWEATHER_API_KEY` | No | OpenWeatherMap API key for weather widget |

`.env.example`:
```
OPENWEATHER_API_KEY=your_key_here
```

Get a free OpenWeatherMap key at https://openweathermap.org/api

---

## API Reference

### Auth

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Login and receive JWT token | No |

**Register body:**
```json
{ "email": "user@example.com", "password": "password123", "role": "farmer" }
```

**Login response:**
```json
{ "access_token": "<jwt_token>" }
```

---

### Farms

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/farms/` | List all farms for current user | JWT |
| POST | `/api/farms/` | Create a new farm | JWT |
| DELETE | `/api/farms/:id` | Delete a farm | JWT |

**Create farm body:**
```json
{ "name": "Sunrise Farm", "location": "Nairobi" }
```

---

### Crops

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/crops/?farm_id=` | List crops for a farm | JWT |
| POST | `/api/crops/` | Create a crop | JWT |
| PATCH | `/api/crops/:id` | Update crop status or harvest date | JWT |
| POST | `/api/crops/yields` | Record a yield entry | JWT |
| GET | `/api/crops/yields/:crop_id` | Get yield history for a crop | JWT |
| POST | `/api/crops/expenses` | Add an expense | JWT |
| POST | `/api/crops/sales` | Record a sale | JWT |
| GET | `/api/crops/profit/:crop_id` | Get profitability for a crop | JWT |
| GET | `/api/crops/analytics` | Get yield trends and revenue data | JWT |
| GET | `/api/crops/notifications` | Get overdue harvest alerts | JWT |

**Create crop body:**
```json
{ "name": "Maize", "farm_id": 1, "planted_on": "2026-01-15", "status": "planted" }
```

**Crop statuses:** `planted` | `growing` | `harvested`

**Profit response:**
```json
{
  "profit": 4500.0,
  "sales": 7000.0,
  "expenses": 2500.0,
  "expense_breakdown": [
    { "category": "seeds", "amount": 500.0 },
    { "category": "fertilizer", "amount": 2000.0 }
  ]
}
```

---

### Weather

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/weather/:city` | Get current weather for a city | No |

**Response:**
```json
{ "temperature": 24.5, "humidity": 68, "weather": "light rain" }
```

---

### AI Prediction

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/ai/predict` | Predict crop yield | JWT |

**Request body:**
```json
{ "rainfall": 110, "temperature": 26, "fertilizer": 45 }
```

**Response:**
```json
{ "predicted_yield_kg": 3142.50 }
```

---

### Admin

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/admin/users` | List all users | JWT + admin |
| PATCH | `/api/admin/users/:id/role` | Update user role | JWT + admin |
| DELETE | `/api/admin/users/:id` | Delete a user | JWT + admin |

---

## Database Models

```
User
├── id, email, password, role

Farm
├── id, name, location
└── owner_id → User.id

Crop
├── id, name, planted_on, harvested_on, status
└── farm_id → Farm.id

Yield
├── id, quantity_kg, recorded_at
└── crop_id → Crop.id

Expense
├── id, amount, category
└── crop_id → Crop.id

Sale
├── id, revenue
└── crop_id → Crop.id
```

---

## Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/login` | Login | Email/password login form |
| `/` | Dashboard | Farm list, stats cards, weather widget, notifications, add farm |
| `/farms/:id` | FarmDetail | Crop management, yield recording, expenses, sales, profit, CSV export |
| `/analytics` | Analytics | Live yield trend chart and revenue by crop bar chart |
| `/predict` | Predict | AI yield prediction form with result display |
| `/admin` | Admin | User table with role editor and delete (admin only) |

---

## AI Yield Prediction

The model uses **Linear Regression** trained on rainfall, temperature, and fertilizer data to predict crop yield in kg.

**Training:**
```bash
docker compose exec backend python ai/train_model.py
```

**Input features:**
- `rainfall` — mm of rainfall
- `temperature` — average temperature in °C
- `fertilizer` — fertilizer applied in kg/ha

**Output:** Predicted yield in kg

The trained model is saved as `backend/ai/yield_model.pkl` and loaded automatically when the backend starts. If the model file is missing, the `/api/ai/predict` endpoint returns a `503` with instructions to train first.

---

## User Roles

| Role | Permissions |
|------|-------------|
| `farmer` | Default role. Manages own farms and crops |
| `agronomist` | Advisory role. Can view farm data |
| `admin` | Full access including user management panel |

Roles are embedded in the JWT token and enforced on protected routes.

---

## Deployment

### Render

`render.yaml` is pre-configured with backend, frontend and a managed PostgreSQL database.

```bash
# Push to GitHub, then connect repo on https://render.com
# render.yaml handles the rest automatically
```

### Fly.io

```bash
fly auth login
fly launch --config fly.toml
fly secrets set JWT_SECRET_KEY=your_secret OPENWEATHER_API_KEY=your_key
fly deploy
```

`fly.toml` targets the `nbo` (Nairobi) region by default.

---

## Packaging

Generate a ZIP of the entire project (excludes `node_modules`, `__pycache__`, `.git`, `venv`):

```bash
python package_repo.py
# Output: agritech-platform.zip
```

---

## Troubleshooting

**Backend shows `127.0.0.1:5000` instead of `0.0.0.0:5000`**
Ensure `app.run(host='0.0.0.0', ...)` is set in `backend/app.py` and rebuild with `docker compose up --build`.

**Port already in use**
```bash
sudo fuser -k 5000/tcp 5173/tcp
docker compose up
```

**AI predict returns 503**
The model has not been trained yet. Run:
```bash
docker compose exec backend python ai/train_model.py
```

**Login returns 401**
No user exists yet. Register one first:
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@agri.com","password":"admin123","role":"admin"}'
```

---

## License

MIT
