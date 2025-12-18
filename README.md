# CareFlow – Mobile Triage System

CareFlow is a full‑stack mobile triage management system built using **React Native (Expo)** for the client and **Node.js + Express + MySQL** for the backend.  
It allows nursing staff to manage incoming patients, update triage status, record clinical notes, and maintain accurate treatment flow inside a hospital environment.

This project is built as part of **QUT IFQ666 – Web & Mobile App Development (Assignment 2 Capstone Project)**.

---

## 📱 Features (Mobile App – React Native / Expo)

- Secure JWT login for nursing staff  
- View all patients in the triage queue  
- Colour‑coded triage badges (Cat 1–5)  
- Sort by arrival, triage category, or clinical status  
- Create new patients  
- Edit patient details  
- Add/view clinical notes  
- Delete patients  
- Settings screen (API base URL, reset state)  
- About screen  
- Clean dark‑mode UI

---

## 🧠 Backend Features (Node + Express + MySQL)

### Health & Authentication

- `GET /api/health` – API health  
- `POST /api/auth/login` – returns JWT token  

### Patients API

| Method | Route               | Description      |
|--------|---------------------|------------------|
| GET    | `/api/patients`     | List patients    |
| POST   | `/api/patients`     | Create patient   |
| GET    | `/api/patients/:id` | Get by ID        |
| PUT    | `/api/patients/:id` | Update           |
| DELETE | `/api/patients/:id` | Delete           |

### Clinical Notes

| Method | Route                         | Description    |
|--------|--------------------------------|----------------|
| GET    | `/api/patients/:id/notes`     | List notes     |
| POST   | `/api/patients/:id/notes`     | Add a note     |

---

# 📚 API Documentation (Swagger UI)

The backend includes **full Swagger/OpenAPI documentation**.

Once the backend is running:

👉 Visit:

```
http://localhost:4000/api-docs
```

Provides:

- Endpoints  
- Models  
- JWT auth  
- Example responses  
- Try‑it‑out functionality  

---

## 🗄️ Database Setup (MySQL)

### 1. Create DB

```sql
CREATE DATABASE IF NOT EXISTS careflow_db;
USE careflow_db;
```

### 2. Patients table

```sql
CREATE TABLE IF NOT EXISTS patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  room VARCHAR(20),
  status ENUM('stable','observation','urgent','Waiting') NOT NULL DEFAULT 'Waiting',
  priority VARCHAR(20) NOT NULL DEFAULT 'Cat 3',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Users table

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'nurse',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

Default login:

```
username: nurse1
password: Password123
```

### 4. Notes table

```sql
CREATE TABLE IF NOT EXISTS patient_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
);
```

---

## ⚙️ Backend `.env` File

Create in `server/.env`:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_PASSWORD
DB_NAME=careflow_db
JWT_SECRET=supersecret_careflow_key
JWT_EXPIRES_IN=1d
```

---

# ⚠️ IMPORTANT – API Base URL (Required for Markers)

Expo requires the correct local IP.  
Your IP **changes** depending on your network.

If the app shows **“Failed to fetch”**, update the API URL.

### ✔ Step 1 — Find your IP

```
ipconfig
```

Look for:

```
IPv4 Address: 192.168.1.xxx
```

### ✔ Step 2 — Update API URL in client

Update the constant in:

- `client/app/index.tsx`  
- `client/app/login.tsx`  
- `client/app/patients/index.tsx`  
- `client/app/new.tsx`
- `client/app/[id].tsx`
- `client/app.js`

```ts
const API_URL = "http://YOUR_IP:4000";
```

Example:

```ts
const API_URL = "http://192.168.1.110:4000";
```

### ✔ Step 3 — Restart Expo

```
npx expo start
```

---

# 🚀 Running the Project

## 1. Backend:

```bash
cd server
npm install
npm run dev
```

Open Swagger:

```
http://localhost:4000/api-docs
```

## 2. Mobile App:

```bash
cd client
npm install
npx expo start

```

---

## 🔐 Testing Authentication

```
POST http://localhost:4000/api/auth/login
```

Body:

```json
{
  "username": "nurse1",
  "password": "Password123"
}
```

Use returned token:

```
Authorization: Bearer <token>
```

---

## 👨‍🎓 Author

**Student:** Chris Bargh  
**Unit:** IFQ666 – Web & Mobile App Development  
**Year:** 2025  

---

## 📄 License

This project is released under the **MIT License**.  
See the separate `LICENSE` file in this repository for full terms.

MIT License

Copyright (c) 2025 Chris Bargh

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights    
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell      
copies of the Software, and to permit persons to whom the Software is          
furnished to do so, subject to the following conditions:                       

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.                                

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR     
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,       
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE    
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER         
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,  
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE  
SOFTWARE.

---

## ✅ Status
Fully functional, production‑feel demo suitable for assessment and GitHub release.