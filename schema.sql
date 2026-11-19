-- ==============================================================================
-- Transaction-Safe Campus Facility Scheduling and Coordination System
-- KLE Technological University, Hubballi | Department of CSE (Team 8, Theme 1)
-- Guide: Dr. P. G. Sunitha Hiremath
-- 
-- DATABASE RELATIONAL SCHEMA (DDL & DML)
-- Strictly generated according to the Official ER Diagram
-- ==============================================================================

-- Drop tables in reverse order of foreign key dependency
DROP TABLE IF EXISTS APPROVAL;
DROP TABLE IF EXISTS BOOKING_REQUEST;
DROP TABLE IF EXISTS FACILITY;
DROP TABLE IF EXISTS `USER`;
DROP TABLE IF EXISTS `ROLE`;
DROP TABLE IF EXISTS DEPARTMENT;

-- ------------------------------------------------------------------------------
-- 1. DEPARTMENT Table
-- ------------------------------------------------------------------------------
CREATE TABLE DEPARTMENT (
    Department_ID VARCHAR(20) PRIMARY KEY,
    Department_Name VARCHAR(100) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 2. ROLE Table
-- ------------------------------------------------------------------------------
CREATE TABLE `ROLE` (
    Role_ID VARCHAR(20) PRIMARY KEY,
    Role_Name VARCHAR(50) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 3. USER Table
-- ------------------------------------------------------------------------------
CREATE TABLE `USER` (
    User_ID VARCHAR(20) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL,
    Department_ID VARCHAR(20) NOT NULL,
    Role_ID VARCHAR(20) NOT NULL,
    CONSTRAINT fk_user_department FOREIGN KEY (Department_ID) REFERENCES DEPARTMENT(Department_ID) ON DELETE RESTRICT,
    CONSTRAINT fk_user_role FOREIGN KEY (Role_ID) REFERENCES `ROLE`(Role_ID) ON DELETE RESTRICT
);

-- ------------------------------------------------------------------------------
-- 4. FACILITY Table
-- ------------------------------------------------------------------------------
CREATE TABLE FACILITY (
    Facility_ID VARCHAR(20) PRIMARY KEY,
    Facility_Name VARCHAR(100) NOT NULL,
    Category VARCHAR(50) NOT NULL,
    Capacity INT NOT NULL CHECK (Capacity > 0),
    Is_Centralized BOOLEAN NOT NULL DEFAULT FALSE,
    Department_ID VARCHAR(20) NOT NULL,
    CONSTRAINT fk_facility_department FOREIGN KEY (Department_ID) REFERENCES DEPARTMENT(Department_ID) ON DELETE RESTRICT
);

-- ------------------------------------------------------------------------------
-- 5. BOOKING_REQUEST Table
-- ------------------------------------------------------------------------------
CREATE TABLE BOOKING_REQUEST (
    Request_ID VARCHAR(20) PRIMARY KEY,
    User_ID VARCHAR(20) NOT NULL,
    Facility_ID VARCHAR(20) NOT NULL,
    Booking_Date DATE NOT NULL,
    Start_Time TIME NOT NULL,
    End_Time TIME NOT NULL,
    Purpose TEXT NOT NULL,
    Status VARCHAR(30) NOT NULL DEFAULT 'Under Review',
    Submitted_At DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_user FOREIGN KEY (User_ID) REFERENCES `USER`(User_ID) ON DELETE CASCADE,
    CONSTRAINT fk_booking_facility FOREIGN KEY (Facility_ID) REFERENCES FACILITY(Facility_ID) ON DELETE RESTRICT,
    CONSTRAINT chk_time_order CHECK (Start_Time < End_Time)
);

-- ------------------------------------------------------------------------------
-- 6. APPROVAL Table
-- ------------------------------------------------------------------------------
CREATE TABLE APPROVAL (
    Approval_ID VARCHAR(20) PRIMARY KEY,
    Request_ID VARCHAR(20) NOT NULL,
    User_ID VARCHAR(20) NOT NULL,
    Approval_Date_Time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Decision VARCHAR(30) NOT NULL,
    CONSTRAINT fk_approval_request FOREIGN KEY (Request_ID) REFERENCES BOOKING_REQUEST(Request_ID) ON DELETE CASCADE,
    CONSTRAINT fk_approval_user FOREIGN KEY (User_ID) REFERENCES `USER`(User_ID) ON DELETE RESTRICT
);

-- ==============================================================================
-- SAMPLE SEED DATA INSERTION (DML)
-- ==============================================================================

-- 1. Insert Departments
INSERT INTO DEPARTMENT (Department_ID, Department_Name) VALUES
('DEPT_CENTRAL', 'Central Campus Administration'),
('DEPT_CSE',     'Computer Science & Engineering'),
('DEPT_EC',      'Electronics & Communication Engineering'),
('DEPT_ARCH',    'School of Architecture'),
('DEPT_SMSR',    'School of Management Studies & Research'),
('DEPT_ME',      'Mechanical Engineering'),
('DEPT_BT',      'Biotechnology'),
('DEPT_CV',      'Civil Engineering'),
('DEPT_ESTATE',  'Estate Office & Infrastructure'),
('DEPT_ITCELL',  'InfoCell & Audio-Visual Support');

-- 2. Insert Roles
INSERT INTO `ROLE` (Role_ID, Role_Name) VALUES
('R_SC',     'Student Coordinator'),
('R_FM',     'Facility Manager'),
('R_HOD',    'Head of Department'),
('R_AV',     'AV Support / InfoCell'),
('R_ESTATE', 'Estate Officer');

-- 3. Insert Users
INSERT INTO `USER` (User_ID, Name, Email, Password, Department_ID, Role_ID) VALUES
('USR_01', 'Udayshankar Kusagur',                'sc@kletech.ac.in',               'SC@kletech2026',  'DEPT_CSE',    'R_SC'),
('USR_02', 'Rakshita Patil',                     'rakshita@kletech.ac.in',          'SC@kletech2026',  'DEPT_EC',     'R_SC'),
('USR_03', 'Vaishnavika Eresheemi',              'vaishnavika@kletech.ac.in',       'SC@kletech2026',  'DEPT_BT',     'R_SC'),
('USR_04', 'Samarth Bellad',                     'samarth@kletech.ac.in',          'SC@kletech2026',  'DEPT_SMSR',   'R_SC'),
('USR_05', 'Shashidhar Patil (Facility Manager)', 'facility.manager@kletech.ac.in', 'FM@kletech2026',  'DEPT_ESTATE', 'R_FM'),
('USR_06', 'Dr. P. G. Sunitha Hiremath',         'hod.cse@kletech.ac.in',          'HOD@kletech2026', 'DEPT_CSE',    'R_HOD'),
('USR_07', 'Ramesh B (InfoCell AV Lead)',         'infocell@kletech.ac.in',         'AV@kletech2026',  'DEPT_ITCELL', 'R_AV');

-- 4. Insert 7 Official University Facilities
INSERT INTO FACILITY (Facility_ID, Facility_Name, Category, Capacity, Is_Centralized, Department_ID) VALUES
('FAC_01', 'KLE Tech Auditorium',         'Auditorium',   485, TRUE,  'DEPT_CENTRAL'),
('FAC_02', 'New E&C Seminar Hall',        'Seminar Hall', 220, FALSE, 'DEPT_EC'),
('FAC_03', 'Architecture Seminar Hall',   'Seminar Hall', 167, FALSE, 'DEPT_ARCH'),
('FAC_04', 'SMSR Seminar Hall',           'Seminar Hall', 150, FALSE, 'DEPT_SMSR'),
('FAC_05', 'Mechanical Seminar Hall',     'Seminar Hall', 120, FALSE, 'DEPT_ME'),
('FAC_06', 'BT Seminar Hall',             'Seminar Hall', 100, FALSE, 'DEPT_BT'),
('FAC_07', 'Civil Seminar Hall',          'Seminar Hall', 80,  FALSE, 'DEPT_CV');

-- 5. Insert Booking Requests
INSERT INTO BOOKING_REQUEST (Request_ID, User_ID, Facility_ID, Booking_Date, Start_Time, End_Time, Purpose, Status, Submitted_At) VALUES
('REQ-101', 'USR_01', 'FAC_01', '2026-11-15', '09:00:00', '13:00:00', 'Annual Alumni Convention & Excellence Awards',    'Confirmed', '2026-11-01 10:30:00'),
('REQ-102', 'USR_04', 'FAC_01', '2026-11-22', '17:30:00', '20:30:00', 'University Foundation Day Cultural Evening',        'Confirmed', '2026-11-03 14:15:00'),
('REQ-103', 'USR_01', 'FAC_01', '2026-11-20', '09:30:00', '13:00:00', 'National Technical Symposium 2026',               'Confirmed', '2026-11-05 09:20:00'),
('REQ-104', 'USR_03', 'FAC_06', '2026-11-22', '09:00:00', '13:00:00', 'FDP on Bio-Process & Industrial Biotechnology',      'Confirmed', '2026-11-06 11:00:00'),
('REQ-105', 'USR_04', 'FAC_04', '2026-11-16', '14:00:00', '17:00:00', 'Corporate Leadership Talk & Placement Orientation',  'Confirmed', '2026-11-07 16:30:00'),
('REQ-106', 'USR_01', 'FAC_05', '2026-11-19', '09:00:00', '13:00:00', 'SDP on Automotive CAD/CAM Simulation',               'Confirmed', '2026-11-08 10:00:00'),
('REQ-107', 'USR_02', 'FAC_07', '2026-11-17', '14:00:00', '17:00:00', 'Smart Infrastructure & GIS Workshop',                'Confirmed', '2026-11-09 13:45:00'),
('REQ-108', 'USR_02', 'FAC_03', '2026-11-21', '09:00:00', '13:00:00', 'National Architecture Design Thesis Jury',           'Confirmed', '2026-11-10 15:00:00'),
('REQ-109', 'USR_02', 'FAC_02', '2026-11-18', '09:00:00', '13:00:00', 'VLSI Design & Semiconductor Placement Drive',        'Confirmed', '2026-11-10 17:30:00');

-- 6. Insert Approvals
INSERT INTO APPROVAL (Approval_ID, Request_ID, User_ID, Approval_Date_Time, Decision) VALUES
('APP_101', 'REQ-101', 'USR_05', '2026-11-02 11:30:00', 'Approved'),
('APP_102', 'REQ-102', 'USR_05', '2026-11-04 15:45:00', 'Approved'),
('APP_103', 'REQ-103', 'USR_05', '2026-11-06 14:20:00', 'Approved'),
('APP_104', 'REQ-104', 'USR_06', '2026-11-07 10:15:00', 'Approved'),
('APP_105', 'REQ-105', 'USR_06', '2026-11-08 16:00:00', 'Approved'),
('APP_106', 'REQ-106', 'USR_06', '2026-11-09 11:30:00', 'Approved'),
('APP_107', 'REQ-107', 'USR_06', '2026-11-10 09:30:00', 'Approved'),
('APP_108', 'REQ-108', 'USR_06', '2026-11-11 10:00:00', 'Approved'),
('APP_109', 'REQ-109', 'USR_06', '2026-11-11 12:00:00', 'Approved');

-- ==============================================================================
-- ESSENTIAL VIVA / LAB EVALUATION QUERIES
-- ==============================================================================

-- Q1: Check for booking conflict on a facility given date & time interval (DSA overlap logic in SQL)
-- Overlap Condition: (req_start < existing_end) AND (req_end > existing_start)
SELECT r.Request_ID, f.Facility_Name, r.Booking_Date, r.Start_Time, r.End_Time, r.Status
FROM BOOKING_REQUEST r
JOIN FACILITY f ON r.Facility_ID = f.Facility_ID
WHERE r.Facility_ID = 'FAC_01'
  AND r.Booking_Date = '2026-11-20'
  AND r.Status != 'Rejected'
  AND (TIME('10:00:00') < r.End_Time AND TIME('12:00:00') > r.Start_Time);

-- Q2: List all confirmed bookings with requester name and facility details
SELECT 
    r.Request_ID,
    u.Name AS Requester_Name,
    f.Facility_Name,
    f.Capacity,
    r.Booking_Date,
    r.Start_Time,
    r.End_Time,
    r.Purpose,
    r.Status
FROM BOOKING_REQUEST r
JOIN `USER` u ON r.User_ID = u.User_ID
JOIN FACILITY f ON r.Facility_ID = f.Facility_ID
WHERE r.Status = 'Confirmed'
ORDER BY r.Booking_Date ASC, r.Start_Time ASC;

-- Q3: Audit trail of approvals by User / Role
SELECT 
    a.Approval_ID,
    a.Request_ID,
    r.Purpose,
    u.Name AS Approved_By,
    ro.Role_Name,
    a.Approval_Date_Time,
    a.Decision
FROM APPROVAL a
JOIN BOOKING_REQUEST r ON a.Request_ID = r.Request_ID
JOIN `USER` u ON a.User_ID = u.User_ID
JOIN `ROLE` ro ON u.Role_ID = ro.Role_ID
ORDER BY a.Approval_Date_Time DESC;
