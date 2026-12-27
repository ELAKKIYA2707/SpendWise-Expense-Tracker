# SpendWise – Personal Finance Management System

SpendWise is a full-stack personal finance management application that helps users manage their income, track daily expenses, set monthly budgets, and understand their spending habits through interactive financial reports and visualizations.

The application provides a secure and responsive interface for managing personal finances in one place.

## Features

- **User Authentication:** Secure registration and login using JWT authentication and password encryption.
- **Dashboard:** View total income, expenses, balance, and financial summaries.
- **Expense Management:** Add, view, edit, and delete expenses.
- **Income Management:** Record and manage different sources of income.
- **Budget Management:** Create monthly budgets and monitor spending.
- **Financial Reports:** Analyze income and expenses using charts and summaries.
- **Data Visualization:** Interactive charts for understanding spending patterns.
- **CSV Export:** Export financial report data.
- **Profile Management:** Update personal profile details and change passwords.
- **Responsive Design:** Access the application on desktop and mobile devices.

## Application Screenshots

### Landing Page
![Landing Page](screenshots/Landing.png)

### Dashboard
![Dashboard](screenshots/Dashboard.png)

### Expenses Management
![Expenses](screenshots/expenses.png)

### Income Management
![Income](screenshots/income.png)

### Budget Management
![Budgets](screenshots/budgets.png)

### Reports & Analysis
![Reports](screenshots/reports%20%26%20analysis.png)

### My Profile
![My Profile](screenshots/My%20profile.png)

### User Registration
![Register](screenshots/register.png)

### LIVE DEMO 

# SpendWise – Expense Tracker
(https://img.shields.io/badge/Live-Demo-success?style=for-the-badge)](https://elakkiya2707.github.io/SpendWise-Expense-Tracker/)

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router
- Recharts
- Lucide React

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate
- JWT Authentication
- Maven

### Database
- MySQL

### Development Tools
- Visual Studio Code
- Git
- GitHub
- MySQL Workbench

## Project Structure

```text
Expense Tracker/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/spendwise/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── exception/
│   │   │   │   ├── repository/
│   │   │   │   ├── security/
│   │   │   │   └── service/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── styles/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Java Development Kit (JDK)
- Node.js and npm
- MySQL Server
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ELAKKIYA2707/SpendWise-Expense-Tracker.git
cd SpendWise-Expense-Tracker
```

### 2. Configure the MySQL Database

Open MySQL Workbench or your MySQL command line and execute:

```sql
CREATE DATABASE spendwise_db;
```

### 3. Configure Backend Environment Variables

The backend uses environment variables for database credentials and JWT configuration.

In PowerShell, configure:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/spendwise_db"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
```

Generate a secure JWT secret:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)
$rng.Dispose()
```

Replace `YOUR_MYSQL_PASSWORD` with your own MySQL password. Never publish your actual passwords or JWT secret.

### 4. Run the Backend

Open a terminal:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend runs at:

`http://localhost:8080`

### 5. Run the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

Open the frontend URL in your browser to use SpendWise.

**Note:** Configure the backend environment variables in the same PowerShell terminal before starting the backend. Keep both backend and frontend terminals running while using the application.

## Security

- JWT-based authentication.
- Password hashing using BCrypt.
- Protected backend endpoints.
- User-specific financial data.
- Environment variables for sensitive configuration.

## Future Enhancements

- Email notifications for budget alerts.
- Advanced financial analytics.
- Recurring expense management.
- Downloadable PDF reports.
- Cloud deployment.

## Author

**Elakkiya Arul**

GitHub: [ELAKKIYA2707](https://github.com/ELAKKIYA2707)

---

If you find this project useful, consider giving the repository a star!