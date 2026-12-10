-- Campus Facility Scheduling System - Supabase Schema

DROP TABLE IF EXISTS notification CASCADE;
DROP TABLE IF EXISTS approval CASCADE;
DROP TABLE IF EXISTS booking_request CASCADE;
DROP TABLE IF EXISTS facility CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS department CASCADE;
DROP TABLE IF EXISTS role CASCADE;

CREATE TABLE role (
    role_id VARCHAR(20) PRIMARY KEY,
    role_name VARCHAR(100) NOT NULL
);

CREATE TABLE department (
    department_id VARCHAR(20) PRIMARY KEY,
    department_name VARCHAR(150) NOT NULL,
    short_code VARCHAR(20),
    owns_facility BOOLEAN DEFAULT FALSE
);

CREATE TABLE users (
    user_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    department_id VARCHAR(20) NOT NULL REFERENCES department(department_id),
    role_id VARCHAR(20) NOT NULL REFERENCES role(role_id)
);

CREATE TABLE facility (
    facility_id VARCHAR(20) PRIMARY KEY,
    facility_name VARCHAR(150) NOT NULL,
    capacity INT NOT NULL CHECK (capacity > 0),
    category VARCHAR(50) NOT NULL,
    is_centralized BOOLEAN NOT NULL DEFAULT FALSE,
    manager_id VARCHAR(20) NOT NULL REFERENCES users(user_id),
    department_id VARCHAR(20) NOT NULL REFERENCES department(department_id),
    infocell_id VARCHAR(20) NOT NULL REFERENCES users(user_id)
);

CREATE TABLE booking_request (
    request_id VARCHAR(30) PRIMARY KEY,
    user_id VARCHAR(20) NOT NULL REFERENCES users(user_id),
    facility_id VARCHAR(20) NOT NULL REFERENCES facility(facility_id),
    booking_date DATE NOT NULL,
    start_time VARCHAR(10) NOT NULL,
    end_time VARCHAR(10) NOT NULL,
    purpose TEXT NOT NULL,
    event_name VARCHAR(200) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Under Review',
    submitted_at VARCHAR(50) NOT NULL,
    time_display VARCHAR(50),
    attendees INT DEFAULT 100,
    facility_name VARCHAR(150),
    facility_type VARCHAR(50),
    requester_name VARCHAR(150),
    current_stage VARCHAR(200),
    forwarded_to VARCHAR(150),
    av_support_authority VARCHAR(150),
    av_status VARCHAR(50) DEFAULT 'Awaiting Approval',
    remarks TEXT
);

CREATE TABLE approval (
    approval_id VARCHAR(30) PRIMARY KEY,
    request_id VARCHAR(30) NOT NULL REFERENCES booking_request(request_id) ON DELETE CASCADE,
    approver_id VARCHAR(20) NOT NULL REFERENCES users(user_id),
    decision VARCHAR(50) NOT NULL,
    review_date_time VARCHAR(50) NOT NULL,
    approver_name VARCHAR(150),
    remarks TEXT
);

CREATE TABLE notification (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    timestamp VARCHAR(50) NOT NULL,
    target_role VARCHAR(50),
    target_email VARCHAR(150),
    request_id VARCHAR(30),
    read BOOLEAN NOT NULL DEFAULT FALSE
);

ALTER TABLE role DISABLE ROW LEVEL SECURITY;
ALTER TABLE department DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE facility DISABLE ROW LEVEL SECURITY;
ALTER TABLE booking_request DISABLE ROW LEVEL SECURITY;
ALTER TABLE approval DISABLE ROW LEVEL SECURITY;
ALTER TABLE notification DISABLE ROW LEVEL SECURITY;

GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;

ALTER PUBLICATION supabase_realtime ADD TABLE booking_request;
ALTER PUBLICATION supabase_realtime ADD TABLE approval;
ALTER PUBLICATION supabase_realtime ADD TABLE notification;
ALTER PUBLICATION supabase_realtime ADD TABLE facility;
ALTER PUBLICATION supabase_realtime ADD TABLE department;
ALTER PUBLICATION supabase_realtime ADD TABLE users;
