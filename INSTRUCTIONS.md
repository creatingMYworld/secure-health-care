# How to Run the MedSecure Project

This project consists of two parts: the **Backend** (Node.js/Express) and the **Frontend** (React/Vite). You need to run both for the application to work.

## Prerequisites
- Node.js installed.
- MongoDB installed and running locally on port 27017.

## 1. Setup Environment Variables

### Backend
1. Go to `server/` directory.
2. Open `.env` file.
3. Update your email credentials for the Forgot Password feature to work:
   ```env
   EMAIL_SERVICE=gmail
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password  # Generate from Google Account -> Security -> App Passwords
   ```

## 2. Start the Backend Server
The backend handles the database, authentication, and API requests.

1. Open a **new terminal**.
2. Navigate to the server directory:
   ```bash
   cd server
   ```
3. Install dependencies (if not done):
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   *Success Output:* `Server running on port 5001` and `MongoDB Connected Successfully`.

## 3. Start the Frontend Application
The frontend is the React user interface.

1. Open a **second terminal**.
2. Navigate to the project root:
   ```bash
   cd /path/to/project
   ```
3. Install dependencies (if not done):
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   *Success Output:* `Local: http://localhost:8080/`

## 4. Access the Application
Open your browser and go to: **[http://localhost:8080](http://localhost:8080)**

## Troubleshooting
- **Port In Use Error**: If you see `EADDRINUSE`, it means the server is already running. Find the terminal running it and close it (Ctrl+C), or kill the process using `lsof -i :5001` (backend) or `lsof -i :8080` (frontend).
- **Email Failed**: If OTP emails fail to send, ensure you are using an **App Password**, not your regular Gmail password.
