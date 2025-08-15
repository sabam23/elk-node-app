# Express + Postgres + ELK Logging Stack (Docker Compose)

This project is a simple CRUD API built with **Express.js**, which logs all incoming requests to **Postgres**.  
A **Logstash** pipeline reads these logs from Postgres and sends them to **Elasticsearch**, which are then visualized in **Kibana**.

---

## 📦 Features
- **CRUD API** with Express.js
- Logs every request (method, path, status, duration, IP, user-agent, etc.)
- Stores logs in Postgres (`app.request_logs` table)
- Logstash reads logs from Postgres every 10 seconds
- Sends logs to Elasticsearch with daily indices
- View logs in Kibana via data views

---

## 🗂 Project Structure
```
.
├── app/                  # Express API
│   ├── index.js          # Server entry point
│   ├── Dockerfile
│   └── package.json
├── postgres/
│   └── init.sql          # Creates database, user, schema, and logs table
├── logstash/
│   └── logstash.conf     # JDBC input from Postgres → Elasticsearch
├── docker-compose.yml    # Orchestration
└── README.md
```

---

## 🚀 Getting Started

### 1️⃣ Prerequisites
- Docker & Docker Compose installed

---

### 2️⃣ Start the stack
```bash
docker compose up -d --build
```

---

### 3️⃣ Verify Postgres Logs
Check if logs are being stored:
```bash
docker exec -it pg psql -U postgres -d appdb -c "SELECT * FROM app.request_logs ORDER BY id DESC LIMIT 5;"
```

---

### 4️⃣ Verify Elasticsearch Indices
```bash
curl -s http://localhost:9200/_cat/indices?v
```
You should see `app-requests-YYYY.MM.DD`.

---

### 5️⃣ Access Kibana
Open:  
[http://localhost:5601](http://localhost:5601) → **Stack Management → Data Views → Create Data View**
- Index pattern: `app-requests-*`
- Time field: `created_at`

---

## 📡 API Endpoints

### Create Item (POST)
```bash
curl -X POST http://localhost:3000/items   -H "Content-Type: application/json"   -d '{"name": "Test item"}'
```

### Get All Items (GET)
```bash
curl -X GET http://localhost:3000/items
```

### Get Item by ID (GET)
```bash
curl -X GET http://localhost:3000/items/1
```

### Update Item (PUT)
```bash
curl -X PUT http://localhost:3000/items/1   -H "Content-Type: application/json"   -d '{"name": "Updated item"}'
```

### Delete Item (DELETE)
```bash
curl -X DELETE http://localhost:3000/items/1
```

---

## 📝 Logging Fields Stored in Postgres
- `method` – HTTP method (GET, POST, etc.)
- `path` – Request path
- `status` – Response status code
- `duration_ms` – Time taken in ms
- `ip` – Client IP
- `user_agent` – Client user agent
- `referer` – Referer header
- `query_params` – URL query parameters (JSON)
- `body` – Request body (for POST/PUT)
- `created_at` – Timestamp

---

## 🛠 Reset Environment
If you need to start fresh:
```bash
docker compose down -v --remove-orphans
docker compose up -d --build
```

---

## 📊 Viewing Logs in Kibana
1. Go to **Stack Management → Data Views → Create data view**
2. Use pattern `app-requests-*`
3. Select `created_at` as the time field
4. Navigate to **Discover** to see logs

---

## 🧩 Notes
- Postgres user/DB/schema/table creation happens in `postgres/init.sql`
- Logstash JDBC runs every 10 seconds (`schedule => "*/10 * * * * *"`)
- Elasticsearch index naming: `app-requests-YYYY.MM.dd`

---

## 🖼 Architecture Diagram
```
[Express.js API] → [Postgres] → [Logstash] → [Elasticsearch] → [Kibana]
```
