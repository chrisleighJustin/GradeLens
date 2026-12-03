# GradeLens

**A Full-Stack Academic Grading, Rubric Management, and Assessment Platform**

GradeLens is a web-based academic grading and assessment platform designed to make grading more transparent, organized, and efficient. It allows teachers to manage rubrics, assignments, and student assessments while giving students a clear view of their grades and feedback.

Built using **Spring Boot, React, and MySQL / TiDB Cloud**.

---

## Key Features

### 1. Authentication & Profile Management
- JWT-based user authentication (Login and Registration).
- Role-based access control and protected routes.
- User profile editing.
- Password updates with confirmation modal.

### 2. Student Portal
- View assigned activities and assignments.
- Submit academic work.
- View released grades.
- Inspect detailed per-criterion grade breakdowns.
- Read teacher feedback.
- Receive and view notifications.

### 3. Teacher Workspace
- Create and manage reusable grading rubrics.
- Add, edit, and manage dynamic rubric criteria.
- Create and manage assignments.
- Grade student submissions criterion by criterion.
- Save grades as drafts or release them to students.
- Monitor student performance.
- Export student grades.

### 4. Admin Console
- View a live system overview and dashboard.
- Manage user accounts.
- Change user roles.
- Activate or deactivate accounts.
- Manage classes and student enrollments.
- Generate system reports.
- Configure application settings.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Backend | Java, Spring Boot |
| Security | Spring Security, JWT |
| ORM / Data Access | Spring Data JPA, Hibernate |
| Frontend | React, Vite |
| Routing | React Router |
| Database | MySQL / TiDB Cloud |
| Database Compatibility | MySQL-compatible |

---

## Project Structure

```text
GradeLens/
│
├── backend/
│   └── src/
│       └── main/
│           ├── java/com/gradelens/
│           │   ├── config/          # Security, password encoder, DataSeeder
│           │   ├── controller/      # REST API controllers
│           │   ├── dto/             # Request and response records
│           │   ├── entity/          # JPA entities and enums
│           │   ├── repository/      # Spring Data JPA repositories
│           │   └── service/         # Business logic services
│           │
│           └── resources/
│               └── application-mysql.properties
│
└── frontend/
    └── src/
        ├── api/                     # Frontend API helpers
        ├── components/              # Layout, route guards, shared UI
        ├── context/                 # Authentication context and hooks
        └── pages/
            ├── Auth/                # Login and registration
            ├── Admin/               # Admin pages
            ├── Teacher/             # Teacher pages
            ├── Student/             # Student pages
            └── Profile/             # User profile pages
```

---

## Installation and Setup

Follow the instructions below to run GradeLens locally.

### Prerequisites

Make sure you have the following installed:

- Java JDK
- Apache Maven (or use the included Maven Wrapper)
- Node.js and npm
- MySQL or access to the shared TiDB Cloud database
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd GradeLens
```

### 2. Configure the Database Connection

Create or copy the following configuration file:

```text
backend/src/main/resources/application-mysql.properties
```

Add your shared TiDB Cloud connection details.

Example configuration settings:

```properties
spring.datasource.url=jdbc:mysql://<HOST>:4000/<DATABASE>?sslMode=REQUIRED
spring.datasource.username=<USERNAME>
spring.datasource.password=<PASSWORD>

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
```

**Important:**
- Replace the placeholders with your actual database credentials.
- Use the shared TiDB Cloud configuration provided by your team.
- The example uses the `ap-southeast-1` region.
- Keep database credentials private.
- Do not commit files containing live credentials to Git.

### 3. Run the Backend

Open a terminal and navigate to the backend directory:

```bash
cd backend
```

Run the Spring Boot application:

**Windows:**
```bash
mvnw.cmd spring-boot:run
```

**Linux / macOS:**
```bash
./mvnw spring-boot:run
```

On the first startup with an empty database, the `DataSeeder` automatically initializes the following:

- STUDENT role
- TEACHER role
- ADMIN role
- Default administrator account configured in `application.properties`

### 4. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the required dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

### 5. Access the Application

Once both the backend and frontend are running, open your browser and visit:

**http://localhost:5173**

You can now log in using an existing account or register a new one.

---

## Sample Test Accounts

Use the following accounts for testing the application:

| Role | Email | Password |
|---|---|---|
| Teacher | teacher.test@gmail.com | 12345678 |
| Student | student.test@gmail.com | 12345678 |

**Note:** These are sample development accounts. Do not use these credentials in a production environment.

---

## User Roles

GradeLens supports three main user roles:

| Role | Description |
|---|---|
| Admin | Manages users, roles, classes, enrollments, reports, and system settings. |
| Teacher | Creates rubrics and assignments, evaluates submissions, and releases grades. |
| Student | Views assignments, submits work, checks grades, and receives feedback. |

---

## Development Notes

- The backend follows a layered architecture using Controllers, Services, Repositories, DTOs, and Entities.
- The frontend is built with React and Vite.
- Authentication and authorization are handled through Spring Security and JWT.
- The application uses MySQL-compatible database infrastructure through TiDB Cloud.
- The shared database allows team members to work with the same database schema and data.

---

## Project Information

**Project Name:** GradeLens

**Project Type:** Full-Stack Web Application

**Purpose:** To provide a transparent and organized academic grading and assessment system through rubric-based evaluation.

**Core Technologies:** Spring Boot, React, MySQL / TiDB Cloud

---

*GradeLens — Grade by criterion, not just by score.*