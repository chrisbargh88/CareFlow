# CareFlow – Mobile Triage System

CareFlow is a full‑stack mobile triage management system built using **React Native (Expo)** for the client and **Node.js + Express + MySQL** for the backend.  
It allows nursing staff to manage incoming patients, update triage status, record clinical notes, and maintain accurate treatment flow inside a hospital environment.

This project is built as part of **QUT IFQ666 – Web & Mobile App Development (Assignment 2 Capstone Project)**.

---

## 📱 Features

### **Mobile App (React Native / Expo)**
- Secure JWT login
- View all patients in the triage queue
- Colour‑coded triage priority badges (Cat 1–5)
- Create new patients
- Edit patient details (status, priority, name, room)
- Add clinical notes to patient files
- Delete patient records (“Danger Zone”)
- Settings screen with persistent storage
- About screen with project + student info
- Clean dark‑mode UI with responsive layout

---

## 🧠 Backend Features (Node + Express + MySQL)

### **Authentication**
- `/api/auth/login`  
  Accepts username + password  
  Returns JWT for all protected routes.

### **Patients**
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/patients` | List all patients |
| POST | `/api/patients` | Create patient |
| GET | `/api/patients/:id` | Fetch a single patient |
| PUT | `/api/patients/:id` | Update patient |
| DELETE | `/api/patients/:id` | Remove patient |

### **Clinical Notes**
| Method | Route |
|--------|--------|
| GET | `/api/patients/:id/notes` |
| POST | `/api/patients/:id/notes` |

---

## 🗄️ Database Schema (MySQL)

Database name: **careflow_db**

### **patients**
| Field | Type |
|-------|-------|
| id | int (PK, auto) |
| name | varchar(100) |
| room | varchar(20) |
| status | enum('stable','observation','urgent','Waiting') |
| priority | varchar(20) |
| created_at | timestamp |

### **users**
Contains:
- username  
- password_hash (bcrypt)  
- role  

### **patient_notes** *(optional table — app handles missing table safely)*  
Stores:
- patient_id  
- content  
- created_at  

---

## 👥 Adding New Staff (Nurses / Users)

To add another user who can log in:

```sql
USE careflow_db;

INSERT INTO users (username, password_hash, role)
SELECT 'nurse2', password_hash, role
FROM users
WHERE username = 'nurse1';
```

The new user logs in with:

```text
username: nurse2
password: Password123
```

---

## 🚀 Running the Project

### **1. Start Backend**
```bash
cd server
npm install
npm run dev
```

API runs at:
```
http://localhost:4000
```

### **2. Start Mobile App**
```bash
cd client
npm install
npx expo start
```

Scan QR code in **Expo Go** to run on your phone.

---

## 🔧 Environment Variables

Create `.env` inside **server/**:

```
PORT=4000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=careflow_db
JWT_SECRET=someSecretKeyHere
```

---

## 🧪 API Testing (Thunder Client/Postman)

### Login Body
```json
{
  "username": "nurse1",
  "password": "Password123"
}
```

Use returned token for all protected routes:

```
Authorization: Bearer <token>
```

---

## 📚 Tech Stack

### **Frontend**
- React Native (Expo)
- Expo Router
- AsyncStorage
- Dark UI styling

### **Backend**
- Node.js
- Express
- MySQL2 (pool)
- JWT Auth
- bcrypt password hashing

---

## 👨‍🎓 Author
**Student:** Chris Bargh  
**Unit:** IFQ666 Web & Mobile App Development  
**University:** Queensland University of Technology  
**Year:** 2025  

---

# 📄 MIT License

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