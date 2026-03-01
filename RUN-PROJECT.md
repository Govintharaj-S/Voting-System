# How to Run the Online Voting System

Follow these steps in order.

---

## What You Need Installed

1. **Java 17 or higher** – for the backend  
   - Check: open a terminal and run `java -version`
2. **Node.js 18+** – for the frontend  
   - Check: run `node -v` and `npm -v`
3. **MySQL 8** – database  
   - Install and make sure the MySQL service is running.
4. **Maven** (optional) – to run the backend  
   - If you use an IDE (e.g. IntelliJ), it can run Maven for you.

---

## Which IDE / Editor to Use

- **Backend (Spring Boot):**  
  - **IntelliJ IDEA** or **Eclipse** – open the `backend` folder as a Maven/Java project.  
  - Or **VS Code / Cursor** – open the project root and run the backend from the terminal.
- **Frontend (React):**  
  - **VS Code** or **Cursor** – good for both React and opening the whole project.
- **Easiest:** Open the **whole project folder** (`online-voting-system`) in **VS Code** or **Cursor** so you have both backend and frontend in one place. Use the terminal inside the IDE to run commands.

**Recommended:** Open the folder `online-voting-system` in **Cursor** or **VS Code**, then use the integrated terminal for all commands below.

---

## Step 1: Open the Project

1. Open your IDE (e.g. Cursor or VS Code).
2. **File → Open Folder** (or **Open…**).
3. Select the project folder: `online-voting-system` (the one that contains `backend`, `frontend`, `database`, `README.md`).
4. Confirm you see:
   - `backend/` (Spring Boot)
   - `frontend/` (React)
   - `database/`
   - `README.md`

---

## Step 2: Set Up the Database (MySQL)

1. Start **MySQL** (from Services on Windows or from MySQL Workbench / command line).
2. Create the database:
   - Open MySQL (command line or Workbench) and run:
     ```sql
     CREATE DATABASE IF NOT EXISTS voting_db;
     ```
   - Or run the full schema (optional): open `database/schema.sql` and execute it in MySQL.
3. Note your MySQL **username** and **password** (e.g. `root` and your password). You will use them in the next step.

---

## Step 3: Configure the Backend

1. In the project, go to: `backend/src/main/resources/`.
2. Open `application.yml`.
3. Set the database password (and username if not `root`):
   - Find the `spring.datasource` section.
   - Set `username` and `password` to your MySQL values.  
   - Example (if your MySQL password is `mypass`):
     ```yaml
     spring:
       datasource:
         url: jdbc:mysql://localhost:3306/voting_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC&createDatabaseIfNotExist=true
         username: root
         password: mypass
     ```
4. Save the file.

*(Optional)* If you prefer environment variables instead of editing the file, you can set:
- `DB_USERNAME=root`
- `DB_PASSWORD=your_mysql_password`
before running the backend (see Step 5).

---

## Step 4: Configure the Frontend

1. In the project, go to the `frontend` folder.
2. If there is no `.env` file, create one (copy from `.env.example` if it exists).
3. Make sure `.env` contains:
   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```
   This tells the React app to call your backend at `http://localhost:8080`.  
4. Save the file.

---

## Step 5: Run the Backend (Spring Boot)

**Option A – Using the IDE (IntelliJ / Eclipse)**  
1. In the IDE, open the **`backend`** folder as a Maven/Java project.  
2. Find the main class: `com.voting.OnlineVotingApplication`.  
3. **Right‑click → Run** (or use the Run button).  
4. Wait until you see something like “Started OnlineVotingApplication” in the console.  
5. The backend is now running at **http://localhost:8080**.

**Option B – Using the terminal (any IDE or Command Prompt)**  
1. Open a terminal and go to the `backend` folder.  
2. If **Maven is installed** on your system, run:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   If you **don’t have Maven**, use **Option A** (run the main class from your IDE).  
   *(This project doesn’t include the Maven wrapper; install Maven or use the IDE to run the backend.)*
3. Wait until the log says the application has started.  
4. Leave this terminal running; do not close it.

---

## Step 6: Run the Frontend (React)

1. Open a **new** terminal (second tab or window) in your IDE.  
2. Go to the frontend folder and start the dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. When it finishes starting, you should see a line like:
   ```text
   Local:   http://localhost:5173/
   ```
4. Leave this terminal running.

---

## Step 7: Open the App in the Browser

1. Open your browser (Chrome, Edge, etc.).
2. Go to: **http://localhost:5173**
3. You should see the **VoteSecure** landing page.

**Default admin login (created automatically on first backend start):**  
- Email: `admin@voting.com`  
- Password: `Admin@123`  

Use this to log in as admin, create elections, approve users/candidates, and start/stop elections.

---

## Quick Reference

| What              | Where to open in IDE      | Run command / action                    | URL                    |
|-------------------|---------------------------|-----------------------------------------|------------------------|
| Whole project     | Folder `online-voting-system` | —                                    | —                      |
| Backend           | Folder `backend`          | Run `OnlineVotingApplication` or Maven  | http://localhost:8080  |
| Frontend          | Folder `frontend`         | `npm run dev`                           | http://localhost:5173  |

---

## If Something Fails

- **Backend won’t start:**  
  - Check MySQL is running and `voting_db` exists.  
  - Check `application.yml` (or env) has the correct DB username and password.  
  - Check port **8080** is not used by another program.

- **Frontend can’t reach backend:**  
  - Make sure the backend is running first.  
  - Confirm `frontend/.env` has `VITE_API_BASE_URL=http://localhost:8080`.  
  - After changing `.env`, restart the frontend (`Ctrl+C`, then `npm run dev` again).

- **“Cannot find Maven”:**  
  - Use the IDE to run the Spring Boot main class, or install Maven and add it to your PATH, or use the project’s `mvnw`/`mvnw.cmd` from the `backend` folder.

Once both backend and frontend are running and you’ve opened http://localhost:5173, the project is running end-to-end.
