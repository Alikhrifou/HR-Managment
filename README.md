# HR Management System

Full-stack HR Management application built with **Spring Boot 3** (backend) and **React 19 + Bun** (frontend).

## Tech Stack

### Backend
- Java 21 + Spring Boot 3.4
- Spring Security + JWT (jjwt 0.12.5)
- Spring Data JPA + PostgreSQL
- Lombok, ModelMapper
- SpringDoc OpenAPI (Swagger UI)

### Frontend
- React 19 + TypeScript
- Vite 6 (bundler)
- **Bun** (package manager — replaces npm/pnpm)
- TailwindCSS v4
- Redux Toolkit + React Redux
- React Router DOM v7
- React Hook Form + Yup
- Axios

## Project Structure

```
HR-Managment/
├── backend/        ← Spring Boot application
└── frontend/       ← React 19 + Bun application
```

## Getting Started

### Prerequisites
- Java 21
- Maven 3.9+
- PostgreSQL 15+
- [Bun](https://bun.sh) (install with `curl -fsSL https://bun.sh/install | bash` on Linux/macOS or `powershell -c "irm bun.sh/install.ps1 | iex"` on Windows)

### Database Setup
```sql
CREATE DATABASE hr_management;
```

### Backend
```bash
cd backend
./mvnw spring-boot:run
```

API runs on `http://localhost:8080`  
Swagger UI: `http://localhost:8080/swagger-ui.html`

### Frontend
```bash
cd frontend
bun install
bun run dev
```

App runs on `http://localhost:5173`

## Roles
| Role     | Permissions                                      |
|----------|--------------------------------------------------|
| EMPLOYEE | View own profile, view employees                 |
| MANAGER  | Manage employees, manage departments             |
| HR       | Full employee + department access                |
| ADMIN    | Full access to all resources                     |

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Login and receive JWT

### Employees
- `GET    /api/employees` — List all employees
- `GET    /api/employees/{id}` — Get employee by ID
- `POST   /api/employees` — Create employee
- `PUT    /api/employees/{id}` — Update employee
- `DELETE /api/employees/{id}` — Delete employee

### Departments
- `GET    /api/departments` — List all departments
- `GET    /api/departments/{id}` — Get department by ID
- `POST   /api/departments` — Create department
- `PUT    /api/departments/{id}` — Update department
- `DELETE /api/departments/{id}` — Delete department
