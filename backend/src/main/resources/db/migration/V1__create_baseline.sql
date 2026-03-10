-- V1: Baseline schema for users, departments, employees

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    force_password_change BOOLEAN NOT NULL DEFAULT TRUE,
    refresh_token TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS departments (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    description TEXT,
    manager_id BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS positions (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS employees (
    id BIGSERIAL PRIMARY KEY,
    employee_code VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(30),
    position VARCHAR(150),
    hire_date DATE,
    salary NUMERIC(10,2),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',

    -- Extended profile fields
    date_of_birth DATE,
    nationality VARCHAR(100),
    gender VARCHAR(10),
    marital_status VARCHAR(20),
    national_id_number VARCHAR(100),
    personal_email VARCHAR(255),
    emergency_contact_name VARCHAR(150),
    emergency_contact_relation VARCHAR(100),
    emergency_contact_phone VARCHAR(30),
    contract_type VARCHAR(20),
    start_date DATE,
    profile_photo_url TEXT,

    department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
    director_id BIGINT REFERENCES employees(id) ON DELETE SET NULL,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Add FK from departments.manager_id to employees
ALTER TABLE departments
    ADD CONSTRAINT fk_department_manager
    FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL;
