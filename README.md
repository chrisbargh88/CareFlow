# CareFlow – Mobile Triage System

CareFlow is a full‑stack mobile triage management system built using **React Native (Expo)** for the client and **Node.js + Express + MySQL** for the backend.  
It allows nursing staff to manage incoming patients, update triage status, record clinical notes, and maintain accurate treatment flow inside a hospital environment.

This project is built as part of **QUT IFQ666 – Web & Mobile App Development (Assignment 2 Capstone Project)**.

---

## 📱 Features (Mobile App – React Native / Expo)

- Secure JWT login for nursing staff
- View all patients in the triage queue
- **Colour‑coded triage priority badges** (Cat 1–5)
- **Sort triage queue** by:
  - Arrival time
  - Triage category (default)
  - Clinical status (Urgent → Stable)
- Create new patients (name, room/ward, triage category, status)
- Edit patient details and triage category
- Add and view clinical notes per patient
- Delete patients (Danger Zone action)
- Settings screen (API base URL, reset to defaults)
- About screen with project and student information
- Clean dark‑mode UI suitable for mobile devices

---

## 🧠 Backend Features (Node + Express + MySQL)

### Health & Auth

- `GET /api/health` – Simple health check for the API.
- `POST /api/auth/login`
  - Accepts `username` and `password`
  - Returns a **JWT** token used to authenticate all protected routes.

### Patients API

All routes below require `Authorization: Bearer <token>`.

| Method | Route                 | Description                     |
|--------|-----------------------|---------------------------------|
| GET    | `/api/patients`       | List all patients               |
| POST   | `/api/patients`       | Create a new patient            |
| GET    | `/api/patients/:id`   | Get a single patient by ID      |
| PUT    | `/api/patients/:id`   | Update patient details          |
| DELETE | `/api/patients/:id`   | Delete a patient                |

### Clinical Notes API

| Method | Route                          | Description                    |
|--------|--------------------------------|--------------------------------|
| GET    | `/api/patients/:id/notes`      | List clinical notes for a patient |
| POST   | `/api/patients/:id/notes`      | Add a new clinical note for a patient |

---

## 🗄️ Database Setup (MySQL)

The backend expects a MySQL database called **`careflow_db`** with three tables:

- `patients`
- `users`
- `patient_notes`

Below is a **complete SQL setup script**

### 1. Create database and use it

```sql
CREATE DATABASE IF NOT EXISTS careflow_db;
USE careflow_db;
```

### 2. Create `patients` table

```sql
CREATE TABLE IF NOT EXISTS patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  room VARCHAR(20) NULL,
  status ENUM('stable','observation','urgent','Waiting') NOT NULL DEFAULT 'Waiting',
  priority VARCHAR(20) NOT NULL DEFAULT 'Cat 3',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

- `status` is used for clinical state (e.g. Waiting, Observation, Stable, Urgent).
- `priority` stores triage category (e.g. Cat 1, Cat 2…).

### 3. Create `users` table

```sql
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'nurse',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4. Seed default user `nurse1`

The app expects at least one user.  
This inserts a **nurse** user with login:

- **username:** `nurse1`  
- **password:** `Password123`

```sql
INSERT INTO users (username, password_hash, role)
VALUES (
  'nurse1',
  '$2b$12$eeNwighIM5EqCoK1QGh15ucuqFgxRCXdClTMEXpWrrQkOtmTYHMum',
  'nurse'
);
```

> The `password_hash` value is a bcrypt hash for `Password123`.

### 5. Create `patient_notes` table

```sql
CREATE TABLE IF NOT EXISTS patient_notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_patient_notes_patient
    FOREIGN KEY (patient_id) REFERENCES patients(id)
    ON DELETE CASCADE
);
```

This table stores all clinical notes for each patient.

---

## 👥 Adding Additional Staff Users

To quickly clone the same permissions as `nurse1`, you can create another user like this:

```sql
USE careflow_db;

INSERT INTO users (username, password_hash, role)
SELECT 'nurse2', password_hash, role
FROM users
WHERE username = 'nurse1';
```

The new user **nurse2** will also log in with:

```text
username: nurse2
password: Password123
```

---

## ⚙️ Environment Variables (Backend)

Create a `.env` file in the **`server/`** folder:

```env
PORT=4000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=careflow_db

JWT_SECRET=someSuperSecretKeyHere
```

- `DB_PASSWORD` should match your local MySQL root (or other) user password.
- `JWT_SECRET` can be any random string for signing tokens.

---

## 🚀 Running the Project

### 1. Backend – Node + Express

From the `server` folder:

```bash
cd server
npm install
npm run dev
```

You should see something like:

```text
🔄 Initialising database connection...
✅ [DB] MySQL pool initialised
🚀 CareFlow API listening on port 4000
```

The API will be available at:

```text
http://localhost:4000
```

### 2. Mobile App – React Native / Expo

From the `client` folder:

```bash
cd client
npm install
npx expo start
```

- Use **Expo Go** on your phone (same Wi‑Fi network).
- Or press `w` to open the web version in your browser.

> The app reads the API base URL from a constant (and/or Settings screen), e.g. `http://192.168.1.111:4000` for local Wi‑Fi testing.

---

## 🔐 Testing Authentication (Thunder Client / Postman)

1. **Login** – POST request:

```http
POST http://localhost:4000/api/auth/login
Content-Type: application/json
```

Body:

```json
{
  "username": "nurse1",
  "password": "Password123"
}
```

2. Copy the `token` value from the response:

```json
{
  "message": "Login successful.",
  "token": "<JWT_TOKEN_HERE>"
}
```

3. Use this token for all protected routes:

```http
Authorization: Bearer <JWT_TOKEN_HERE>
```

Example:

```http
GET http://localhost:4000/api/patients
Authorization: Bearer <JWT_TOKEN_HERE>
```

---

## 📱 Key Screens in the Mobile App

- **Home / Status Screen**
  - Shows API health status.
  - Navigation buttons to Login, Triage Queue, Settings, About.

- **Login Screen**
  - Username + password.
  - Stores JWT token in `AsyncStorage`.

- **Triage Queue**
  - Lists all patients.
  - Colour‑coded triage priority.
  - Status badges (Urgent, Observation, Waiting, Stable).
  - Sorting chips: Arrival, Triage (default), Status.
  - Tap a patient to open the detail screen.
  - “+ New” button to create a new patient.

- **Patient Detail Screen**
  - Edit name, room/ward, status, triage category.
  - View arrival timestamp.
  - Clinical notes section:
    - View previous notes.
    - Add a new note (stored via `/api/patients/:id/notes`).
  - Delete patient (Danger Zone) with confirmation.

- **Settings Screen**
  - Manage app‑level settings (e.g. API URL, reset state).
  - Clear saved auth token (logout behaviour).

- **About Screen**
  - Displays project context (IFQ666).
  - Student name and summary of technologies used.

---

## 🧰 Tech Stack Summary

### Frontend (client)

- **React Native (Expo)**
- **Expo Router** for navigation
- `@react-native-async-storage/async-storage` for token storage
- Dark‑mode themed styling with `StyleSheet`

### Backend (server)

- **Node.js + Express**
- **MySQL2** with connection pooling
- **JWT** for stateless auth
- **bcrypt** for password hashing
- Structured controller + routes + middleware layout

---

## 👨‍🎓 Author

**Student:** Chris Bargh  
**Unit:** IFQ666 Web & Mobile App Development  
**University:** Queensland University of Technology  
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