
-- DATABASE: attendance_system


-- CREATE DATABASE IF NOT EXISTS attendance_system;
-- USE attendance_system;

-- ROLES TABLE
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- DEPARTMENTS TABLE
CREATE TABLE departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name ENUM('ICU', 'ER', 'OPD') UNIQUE NOT NULL,
    description TEXT
);

-- USERS TABLE
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(15) UNIQUE,
    password VARCHAR(255) NOT NULL,

    -- GLOBAL (NEW)
    role ENUM('admin','user') NOT NULL,
    platform VARCHAR(50),          -- healthcare / education
    sub_platform VARCHAR(50),      -- hospital / school

    -- SYSTEM SPECIFIC (existing)
    role_id INT NULL,
    department_id INT NULL,
    organization_id INT NULL,

    custom_id VARCHAR(50) UNIQUE,

    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (role_id) REFERENCES roles(id),
    FOREIGN KEY (department_id) REFERENCES departments(id),
    FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

ALTER TABLE users
ADD COLUMN image VARCHAR(255),
ADD COLUMN designation VARCHAR(100),
ADD COLUMN address TEXT;

-- OTP VERIFICATION TABLE
CREATE TABLE otp_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    password VARCHAR(255),
    otp VARCHAR(10),
    expires_at DATETIME
);

-- SHIFTS TABLE
CREATE TABLE shifts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50),
    start_time TIME,
    end_time TIME,
    is_night BOOLEAN DEFAULT FALSE
);

-- SHIFT ASSIGNMENTS TABLE
CREATE TABLE shift_assignments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    shift_id INT,
    date DATE,
    status ENUM('assigned', 'completed', 'missed') DEFAULT 'assigned',

    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (shift_id) REFERENCES shifts(id)
);

-- ATTENDANCE TABLE
CREATE TABLE attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    shift_id INT,
    date DATE,

    check_in DATETIME,
    check_out DATETIME,

    status ENUM('present', 'absent', 'late', 'half-day'),
    overtime_minutes INT DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (shift_id) REFERENCES shifts(id),

    UNIQUE KEY unique_attendance (user_id, date)
);

ALTER TABLE attendance 
ADD COLUMN check_in_photo VARCHAR(255);

-- BREAKS TABLE
CREATE TABLE breaks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    attendance_id INT,
    break_start DATETIME,
    break_end DATETIME,

    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (attendance_id) REFERENCES attendance(id)
);

-- LEAVES TABLE
CREATE TABLE leaves (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    start_date DATE,
    end_date DATE,
    reason TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',

    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- SHIFT SWAPS TABLE
CREATE TABLE shift_swaps (
    id INT PRIMARY KEY AUTO_INCREMENT,
    requester_id INT,
    target_user_id INT,
    shift_id INT,
    date DATE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',

    FOREIGN KEY (requester_id) REFERENCES users(id),
    FOREIGN KEY (target_user_id) REFERENCES users(id),
    FOREIGN KEY (shift_id) REFERENCES shifts(id)
);

-- EMERGENCIES TABLE
CREATE TABLE emergencies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type VARCHAR(100),
    description TEXT,
    triggered_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (triggered_by) REFERENCES users(id)
);

-- EMERGENCY STAFF TABLE
CREATE TABLE emergency_staff (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emergency_id INT,
    user_id INT,
    status ENUM('called', 'responded', 'on-duty'),

    FOREIGN KEY (emergency_id) REFERENCES emergencies(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- NOTIFICATIONS TABLE
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    message TEXT,
    type VARCHAR(50),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- AUDIT LOGS TABLE
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(255),
    table_name VARCHAR(100),
    old_value TEXT,
    new_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- INDEXES
CREATE INDEX idx_user_date ON attendance(user_id, date);
CREATE INDEX idx_shift_date ON shift_assignments(shift_id, date);
CREATE INDEX idx_department ON users(department_id);

-- SEED DATA
INSERT INTO roles (name) VALUES
('admin'),
('doctor'),
('nurse'),
('staff');

INSERT INTO departments (name, description) VALUES
('ICU', 'Critical Care Unit'),
('ER', 'Emergency Room'),
('OPD', 'Outpatient Department');

INSERT INTO shifts (name, start_time, end_time, is_night) VALUES
('Morning Shift', '08:00:00', '14:00:00', 0),
('Evening Shift', '14:00:00', '20:00:00', 0),
('Night Shift', '20:00:00', '08:00:00', 1);

-- ORGANIZATIONS TABLE
CREATE TABLE organizations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(150),
  platform VARCHAR(50),
  sub_platform VARCHAR(50),
  unique_code VARCHAR(50) UNIQUE,
  admin_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE organizations
ADD COLUMN email VARCHAR(100),
ADD COLUMN phone VARCHAR(20),
ADD COLUMN address TEXT,
ADD COLUMN logo VARCHAR(255);