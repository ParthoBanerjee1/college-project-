# College Student Dashboard - Setup Guide

## Project Structure

This is a full-stack student management system with a **Node.js Express** backend and **MongoDB** database.

## Prerequisites

### 1. Install MongoDB

#### Option A: Local MongoDB

- **Windows:** Download and install MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
- **Start MongoDB:** Run `mongod` in a terminal

#### Option B: MongoDB Atlas (Cloud)

- Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster and get your connection string
- Format: `mongodb+srv://<username>:<password>@cluster.mongodb.net/college`

### 2. Install Dependencies

```bash
npm install
```

This installs Express, CORS, and Mongoose (MongoDB ODM).

### 3. Configure MongoDB Connection

The default connection string in `models.js` is:

```javascript
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/college';
```

To use MongoDB Atlas, set the environment variable:

```bash
export MONGO_URI="mongodb+srv://your-connection-string"
```

Or edit `models.js` directly to replace the connection string.

### 4. Start the Backend Server

```bash
npm start
```

The API server will start on `http://localhost:5000`

You should see:

```
MongoDB Connected successfully!
Server running on http://localhost:5000
Database: MongoDB
```

### 5. Start the Frontend Server

Open a new terminal and run:

```bash
npx http-server -p 8000
```

The frontend will be available at `http://localhost:8000`

## Available Demo Credentials

### Student Login

- **Student ID:** 2024-001
- **Password:** pallotti

### Faculty Login

- **Faculty ID:** FAC-118
- **Password:** campus

## Database

The application uses **MongoDB** database. On first run, sample data is automatically seeded including:

- Student profiles (3 demo accounts)
- Attendance records
- Timetable (7 classes per week)
- Exam results
- Internal notices

## API Endpoints

### Authentication

- `POST /api/login` - Student/Faculty login
- `POST /api/signup` - Register new student

### Student Data

- `GET /api/student/<student_id>` - Get student profile
- `GET /api/attendance/<student_id>` - Get attendance records
- `GET /api/attendance-summary/<student_id>` - Get attendance summary by subject
- `GET /api/results/<student_id>` - Get exam results

### Academic

- `GET /api/timetable/<semester>/<section>` - Get class timetable
- `GET /api/notices` - Get all notices
- `GET /api/notices/<category>` - Get notices by category

### Health

- `GET /api/health` - API health check

## Features

- ✅ User Authentication (Login/Signup) with MongoDB storage
- ✅ Student Dashboard with user profile
- ✅ Attendance tracking with subject-wise summary
- ✅ Exam results display
- ✅ Timetable management
- ✅ Notice board
- ✅ Responsive design
- ✅ Logout functionality
- ✅ CORS enabled for frontend-backend communication

## How to Use

1. Open `welcome.html` and navigate to Sign In
2. Login with your credentials (Student ID: 2024-001, Password: pallotti)
3. You'll be redirected to the dashboard with your student information
4. View your timetable, attendance, results, and notices
5. Click "Logout" in the sidebar to return to login page

## Testing the API

Visit `http://localhost:8000/test-api.html` to test if the API is connected and responding.

## Troubleshooting

**MongoDB Connection Error?**

- Make sure MongoDB is running locally or check your Atlas connection string
- Verify the database name in the connection URI
- Check that port 27017 is accessible (for local MongoDB)

**Port Already in Use?**

- If port 5000 is busy, modify the PORT in server.js
- If port 8000 is busy, use a different port: `npx http-server -p 3000`

**Data Issues?**

- Delete the database or drop collections to re-seed data
- The server will automatically seed data on first run when collections are empty

## Project Files

- `server.js` - Express.js backend with API endpoints
- `models.js` - Mongoose models and MongoDB connection
- `auth.js` - Frontend authentication handler (uses API)
- `script.js` - Dashboard functionality and login verification
- `package.json` - Node.js dependencies
- `index.html` - Main dashboard page
- `welcome.html` - Landing page
- `signin.html` - Sign in/up page

