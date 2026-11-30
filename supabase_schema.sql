-- ==============================================================================
-- KLE Technological University - Campus Facility Scheduling & Coordination System
-- Supabase (PostgreSQL) DDL, Relational Schema & Complete Seed Data
-- Enables Realtime Live Sync Across 3–4 Laptops
-- ==============================================================================

-- 1. DROP EXISTING TABLES (Clean Slate)
DROP TABLE IF EXISTS notification CASCADE;
DROP TABLE IF EXISTS approval CASCADE;
DROP TABLE IF EXISTS booking_request CASCADE;
DROP TABLE IF EXISTS facility CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS department CASCADE;
DROP TABLE IF EXISTS role CASCADE;

-- ------------------------------------------------------------------------------
-- 2. ROLE Table
-- ------------------------------------------------------------------------------
CREATE TABLE role (
    role_id VARCHAR(20) PRIMARY KEY,
    role_name VARCHAR(100) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 3. DEPARTMENT Table (11 Academic Departments + Central Admin Units)
-- ------------------------------------------------------------------------------
CREATE TABLE department (
    department_id VARCHAR(20) PRIMARY KEY,
    department_name VARCHAR(150) NOT NULL,
    short_code VARCHAR(20),
    owns_facility BOOLEAN DEFAULT FALSE
);

-- ------------------------------------------------------------------------------
-- 4. USERS Table (Institutional Stakeholders & Coordinators)
-- ------------------------------------------------------------------------------
CREATE TABLE users (
    user_id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    department_id VARCHAR(20) NOT NULL REFERENCES department(department_id),
    role_id VARCHAR(20) NOT NULL REFERENCES role(role_id)
);

-- ------------------------------------------------------------------------------
-- 5. FACILITY Table (Centralised & Departmental Venues)
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 6. BOOKING_REQUEST Table (Transactional Requisitions)
-- ------------------------------------------------------------------------------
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

-- ------------------------------------------------------------------------------
-- 7. APPROVAL Table (Audit Trail)
-- ------------------------------------------------------------------------------
CREATE TABLE approval (
    approval_id VARCHAR(30) PRIMARY KEY,
    request_id VARCHAR(30) NOT NULL REFERENCES booking_request(request_id) ON DELETE CASCADE,
    approver_id VARCHAR(20) NOT NULL REFERENCES users(user_id),
    decision VARCHAR(50) NOT NULL,
    review_date_time VARCHAR(50) NOT NULL,
    approver_name VARCHAR(150),
    remarks TEXT
);

-- ------------------------------------------------------------------------------
-- 8. NOTIFICATION Table (Real-Time Stakeholder Alerts)
-- ------------------------------------------------------------------------------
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

-- ==============================================================================
-- 9. PERMISSIONS & RLS CONFIGURATION FOR ZERO-FRICTION CLIENT ACCESS (VIVA / DEMO MODE)
-- ==============================================================================
ALTER TABLE role DISABLE ROW LEVEL SECURITY;
ALTER TABLE department DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE facility DISABLE ROW LEVEL SECURITY;
ALTER TABLE booking_request DISABLE ROW LEVEL SECURITY;
ALTER TABLE approval DISABLE ROW LEVEL SECURITY;
ALTER TABLE notification DISABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated;

-- ==============================================================================
-- 10. ENABLE SUPABASE REALTIME REPLICATION (INSTANT PUSH TO 3–4 LAPTOPS)
-- ==============================================================================
ALTER PUBLICATION supabase_realtime ADD TABLE booking_request;
ALTER PUBLICATION supabase_realtime ADD TABLE approval;
ALTER PUBLICATION supabase_realtime ADD TABLE notification;

-- ==============================================================================
-- 11. INITIAL SEED DATA
-- ==============================================================================

-- Roles (3 Core Roles)
INSERT INTO role (role_id, role_name) VALUES
('R_USER',    'User (Facility Requester)'),
('R_FM',      'Facility Manager'),
('R_HOD',     'Head / Approver (HOD & C&M Head)');

-- Departments (11 Academic Departments + Operational Units: C&M, InfoCell, Other)
INSERT INTO department (department_id, department_name, short_code, owns_facility) VALUES
('DEPT_CSE',     'Computer Science & Engineering',                'CSE',      FALSE),
('DEPT_CSAI',    'Computer Science & Engineering (AI)',           'CS(AI)',   FALSE),
('DEPT_EC',      'Electronics & Communication Engineering',       'EC',       TRUE),
('DEPT_EEE',     'Electrical & Electronics Engineering',          'EEE',      FALSE),
('DEPT_EC_VLSI', 'Electronics & Communication (VLSI)',            'EC(VLSI)', FALSE),
('DEPT_ME',      'Mechanical Engineering',                        'MECH',     FALSE),
('DEPT_CV',      'Civil Engineering',                             'CIVIL',    TRUE),
('DEPT_AR',      'Automation and Robotics',                       'A&R',      FALSE),
('DEPT_ARCH',    'Architecture',                                  'ARCH',     FALSE),
('DEPT_BT',      'Biotechnology',                                 'BT',       TRUE),
('DEPT_SMSR',    'School of Management Studies & Research (SMSR)','SMSR',     FALSE),
('DEPT_CM',      'C&M Cell',                                      'C&M',      TRUE),
('DEPT_ITCELL',  'InfoCell & Audio-Visual Support',               'INFOCELL', FALSE),
('DEPT_PLACEMENT','Placement Cell',                                'PLACEMENT',FALSE),
('DEPT_OTHER',   'Other',                                         'OTHER',    FALSE);

-- Users (11 Student Coordinators + 11 HODs + Admin Units + Faculty)
INSERT INTO users (user_id, name, email, password, department_id, role_id) VALUES
-- 11 Student Coordinators (Role: R_USER)
('USR_SC_01', 'Anand Meti (SC - CSE)',              'sc@kletech.ac.in',         'SC@kletech2026',  'DEPT_CSE',     'R_USER'),
('USR_SC_02', 'Uday Kulkarni (SC - CS AI)',         'sc.csai@kletech.ac.in',    'SC@kletech2026',  'DEPT_CSAI',    'R_USER'),
('USR_SC_03', 'Gireesh (SC - EC)',                  'sc.ec@kletech.ac.in',      'SC@kletech2026',  'DEPT_EC',      'R_USER'),
('USR_SC_04', 'Shweta Dolli (SC - EEE)',            'sc.eee@kletech.ac.in',     'SC@kletech2026',  'DEPT_EEE',     'R_USER'),
('USR_SC_05', 'Vishwanath (SC - VLSI)',             'sc.vlsi@kletech.ac.in',    'SC@kletech2026',  'DEPT_EC_VLSI', 'R_USER'),
('USR_SC_06', 'Dr. Gururaj Fatehpur (SC - Mech)',   'sc.mech@kletech.ac.in',    'SC@kletech2026',  'DEPT_ME',      'R_USER'),
('USR_SC_07', 'Mr. Girish Karikatti (SC - A&R)',    'sc.ar@kletech.ac.in',      'SC@kletech2026',  'DEPT_AR',      'R_USER'),
('USR_SC_08', 'Vinayak (SC - Civil)',               'sc.civil@kletech.ac.in',   'SC@kletech2026',  'DEPT_CV',      'R_USER'),
('USR_SC_09', 'Ar. Kalpesh Kumar Patil (SC - Arch)','sc.arch@kletech.ac.in',   'SC@kletech2026',  'DEPT_ARCH',    'R_USER'),
('USR_SC_10', 'Dr. Deepak Yarguppi (SC - BT)',      'sc.bt@kletech.ac.in',      'SC@kletech2026',  'DEPT_BT',      'R_USER'),
('USR_SC_11', 'Dr. Manjunath BR (SC - SMSR)',       'sc.smsr@kletech.ac.in',    'SC@kletech2026',  'DEPT_SMSR',    'R_USER'),

-- 11 Heads of Department (Role: R_HOD)
('USR_HOD_01', 'Dr. Vijay Lakshmi M (HOD CSE)',      'hod.cse@kletech.ac.in',    'HOD@kletech2026', 'DEPT_CSE',     'R_HOD'),
('USR_HOD_02', 'Dr. Narayan DG (HOD CSAI)',          'hod.csai@kletech.ac.in',   'HOD@kletech2026', 'DEPT_CSAI',    'R_HOD'),
('USR_HOD_03', 'Dr. Suneeta V Budihal (HOD EC)',     'hod.ec@kletech.ac.in',     'HOD@kletech2026', 'DEPT_EC',      'R_HOD'),
('USR_HOD_04', 'Dr. Saroja Siddamal (HOD EEE)',       'hod.eee@kletech.ac.in',    'HOD@kletech2026', 'DEPT_EEE',     'R_HOD'),
('USR_HOD_05', 'Dr. Sujata Kotbagi (HOD VLSI)',       'hod.vlsi@kletech.ac.in',   'HOD@kletech2026', 'DEPT_EC_VLSI', 'R_HOD'),
('USR_HOD_06', 'Dr. G U Raju (HOD Mechanical)',       'hod.mech@kletech.ac.in',   'HOD@kletech2026', 'DEPT_ME',      'R_HOD'),
('USR_HOD_07', 'Dr. Vinay Kulkarni (HOD A&R)',        'hod.ar@kletech.ac.in',     'HOD@kletech2026', 'DEPT_AR',      'R_HOD'),
('USR_HOD_08', 'Dr. Gurunath Kampli (HOD Civil)',     'hod.civil@kletech.ac.in',  'HOD@kletech2026', 'DEPT_CV',      'R_HOD'),
('USR_HOD_09', 'Dr. Vinaya R. Hiremat (HOD Arch)',    'hod.arch@kletech.ac.in',   'HOD@kletech2026', 'DEPT_ARCH',    'R_HOD'),
('USR_HOD_10', 'Dr. Basavraj Hungund (HOD BT)',       'hod.bt@kletech.ac.in',     'HOD@kletech2026', 'DEPT_BT',      'R_HOD'),
('USR_HOD_11', 'Dr. Malingesh R Sollapur (HOD SMSR)', 'hod.smsr@kletech.ac.in',   'HOD@kletech2026', 'DEPT_SMSR',    'R_HOD'),

-- Central Campus Administrators & Approvers
('USR_FM_01',  'Shashidhar Patil (Facility Manager)', 'facility.manager@kletech.ac.in', 'FM@kletech2026', 'DEPT_CM', 'R_FM'),
('USR_CM_01',  'Er. B. R. Patil (C&M Head)',          'cm.head@kletech.ac.in',          'CM@kletech2026', 'DEPT_CM',      'R_HOD'),
('USR_AV_01',  'Prof. Raghavendra Rao (InfoCell)',    'infocell@kletech.ac.in',         'AV@kletech2026', 'DEPT_ITCELL',  'R_HOD'),
('USR_PLACEMENT_01', 'Prof. C. D. Kerure (Placement Officer)', 'placement@kletech.ac.in', 'PLACE@kletech2026', 'DEPT_PLACEMENT', 'R_USER'),

-- Authorized Faculty & Staff (Role: R_USER)
('USR_FAC_01', 'Prof. Anitha Naragund (Faculty CSE)',  'faculty@kletech.ac.in',          'FAC@kletech2026', 'DEPT_CSE',     'R_USER'),
('USR_FAC_02', 'Dr. Chetan Balaji (Faculty E&C)',      'chetan.b@kletech.ac.in',         'FAC@kletech2026', 'DEPT_EC',      'R_USER'),
('USR_FAC_03', 'Dr. Nalini Iyer (Faculty EEE)',        'nalini.eee@kletech.ac.in',       'FAC@kletech2026', 'DEPT_EEE',     'R_USER'),
('USR_FAC_04', 'Dr. Prakash Shastry (Faculty EC-VLSI)','vlsi.faculty@kletech.ac.in',     'FAC@kletech2026', 'DEPT_EC_VLSI', 'R_USER'),
('USR_FAC_05', 'Mr. Kiran Deshpande (Authorised Staff)','staff@kletech.ac.in',           'FAC@kletech2026', 'DEPT_AR',      'R_USER');

-- Facilities
INSERT INTO facility (facility_id, facility_name, capacity, category, is_centralized, manager_id, department_id, infocell_id) VALUES
('FAC_01', 'KLE Tech Auditorium',         485, 'Auditorium',   TRUE,  'USR_FM_01',  'DEPT_CM',      'USR_AV_01'),
('FAC_03', 'Architecture Seminar Hall',   167, 'Seminar Hall', TRUE,  'USR_FM_01',  'DEPT_ARCH',    'USR_HOD_09'),
('FAC_04', 'SMSR Seminar Hall',           150, 'Seminar Hall', TRUE,  'USR_FM_01',  'DEPT_SMSR',    'USR_HOD_11'),
('FAC_05', 'Mechanical Seminar Hall',     120, 'Seminar Hall', TRUE,  'USR_FM_01',  'DEPT_ME',      'USR_HOD_06'),
('FAC_07', 'Civil Seminar Hall',          80,  'Seminar Hall', FALSE, 'USR_HOD_08', 'DEPT_CV',      'USR_HOD_08'),
('FAC_02', 'New E&C Seminar Hall',        220, 'Seminar Hall', FALSE, 'USR_HOD_03', 'DEPT_EC',      'USR_HOD_03'),
('FAC_06', 'BT Seminar Hall',             100, 'Seminar Hall', FALSE, 'USR_HOD_10', 'DEPT_BT',      'USR_HOD_10');

-- Sample Initial Bookings
INSERT INTO booking_request (
    request_id, user_id, facility_id, booking_date, start_time, end_time,
    purpose, event_name, status, submitted_at, time_display, attendees,
    facility_name, facility_type, requester_name, current_stage, forwarded_to,
    av_support_authority, av_status, remarks
) VALUES
('REQ-101', 'USR_SC_01', 'FAC_01', '2026-12-10', '09:00', '13:00',
 'Annual Alumni Convention & Excellence Awards', 'Alumni Convention 2026', 'Confirmed',
 '2026-11-20 10:30:00', '09:00 AM - 01:00 PM', 400,
 'KLE Tech Auditorium', 'Centralised', 'Anand Meti', 'Completed',
 'Facility Manager (Shashidhar Patil)', 'InfoCell Coordinator', 'Confirmed', 'Sanctioned and AV cleared.'),

('REQ-102', 'USR_SC_03', 'FAC_02', '2026-12-12', '14:00', '17:00',
 'Technical Seminar on Embedded Systems & IoT', 'IoT Hands-on Workshop', 'Under Review',
 '2026-11-25 11:15:00', '02:00 PM - 05:00 PM', 180,
 'New E&C Seminar Hall', 'Departmental', 'Gireesh', 'Pending HOD Approval (E&C)',
 'E&C HOD (Dr. Suneeta V Budihal)', 'E&C Department AV Support', 'Awaiting Approval', 'Submitted for review.');

-- Sample Initial Approval
INSERT INTO approval (approval_id, request_id, approver_id, decision, review_date_time, approver_name, remarks) VALUES
('APP-101', 'REQ-101', 'USR_CM_01', 'Approved', '2026-11-21 14:00:00', 'Er. B. R. Patil (C&M Head)', 'Venue sanctioned and cleared for InfoCell coordination.');
