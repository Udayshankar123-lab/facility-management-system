-- ==============================================================================
-- Transaction-Safe Campus Facility Scheduling and Coordination System
-- KLE Technological University, Hubballi | Department of CSE (Team 8, Theme 1)
-- Guide: Dr. P. G. Sunitha Hiremath
-- 
-- DATABASE RELATIONAL SCHEMA (DDL & DML)
-- Strictly generated according to the Official Relational Schema Diagram
-- ==============================================================================

DROP TABLE IF EXISTS APPROVAL;
DROP TABLE IF EXISTS BOOKING_REQUEST;
DROP TABLE IF EXISTS FACILITY;
DROP TABLE IF EXISTS `USER`;
DROP TABLE IF EXISTS DEPARTMENT;
DROP TABLE IF EXISTS `ROLE`;

-- ------------------------------------------------------------------------------
-- 1. ROLE Table
-- ------------------------------------------------------------------------------
CREATE TABLE `ROLE` (
    Role_ID VARCHAR(20) PRIMARY KEY,
    Role_Name VARCHAR(50) NOT NULL
);

-- ------------------------------------------------------------------------------
-- 2. DEPARTMENT Table
-- ------------------------------------------------------------------------------
CREATE TABLE DEPARTMENT (
    Department_ID VARCHAR(20) PRIMARY KEY,
    Department_Name VARCHAR(100) NOT NULL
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
    Capacity INT NOT NULL CHECK (Capacity > 0),
    Category VARCHAR(50) NOT NULL,
    Is_Centralized BOOLEAN NOT NULL DEFAULT FALSE,
    Manager_ID VARCHAR(20) NOT NULL,
    Department_ID VARCHAR(20) NOT NULL,
    Infocell_ID VARCHAR(20) NOT NULL,
    CONSTRAINT fk_facility_manager FOREIGN KEY (Manager_ID) REFERENCES `USER`(User_ID) ON DELETE RESTRICT,
    CONSTRAINT fk_facility_dept FOREIGN KEY (Department_ID) REFERENCES DEPARTMENT(Department_ID) ON DELETE RESTRICT,
    CONSTRAINT fk_facility_infocell FOREIGN KEY (Infocell_ID) REFERENCES `USER`(User_ID) ON DELETE RESTRICT
);

-- ------------------------------------------------------------------------------
-- 5. BOOKING_REQUEST Table
-- ------------------------------------------------------------------------------
CREATE TABLE BOOKING_REQUEST (
    Request_ID VARCHAR(20) PRIMARY KEY,
    Booking_Date DATE NOT NULL,
    Start_Time TIME NOT NULL,
    End_Time TIME NOT NULL,
    Purpose TEXT NOT NULL,
    Status VARCHAR(30) NOT NULL DEFAULT 'Under Review',
    Submitted_At DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    User_ID VARCHAR(20) NOT NULL,
    Facility_ID VARCHAR(20) NOT NULL,
    CONSTRAINT fk_booking_user FOREIGN KEY (User_ID) REFERENCES `USER`(User_ID) ON DELETE CASCADE,
    CONSTRAINT fk_booking_facility FOREIGN KEY (Facility_ID) REFERENCES FACILITY(Facility_ID) ON DELETE RESTRICT,
    CONSTRAINT chk_time_order CHECK (Start_Time < End_Time)
);

-- ------------------------------------------------------------------------------
-- 6. APPROVAL Table
-- ------------------------------------------------------------------------------
CREATE TABLE APPROVAL (
    Approval_ID VARCHAR(20) PRIMARY KEY,
    Review_Date_Time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Decision VARCHAR(30) NOT NULL,
    Request_ID VARCHAR(20) NOT NULL,
    Approver_ID VARCHAR(20) NOT NULL,
    CONSTRAINT fk_approval_request FOREIGN KEY (Request_ID) REFERENCES BOOKING_REQUEST(Request_ID) ON DELETE CASCADE,
    CONSTRAINT fk_approval_approver FOREIGN KEY (Approver_ID) REFERENCES `USER`(User_ID) ON DELETE RESTRICT
);

-- ==============================================================================
-- SAMPLE SEED DATA INSERTION (DML)
-- ==============================================================================

-- 1. Insert Roles
INSERT INTO `ROLE` (Role_ID, Role_Name) VALUES
('R_SC',      'Student Coordinator'),
('R_FACULTY', 'Authorized Faculty'),
('R_FM',      'Facility Manager'),
('R_HOD',     'Head of Department (Department Venues)'),
('R_CM',      'Head of Construction & Maintenance (Centralised Venues)'),
('R_AV',      'AV Support / InfoCell'),
('R_ESTATE',  'Estate Officer');

-- 2. Insert Departments (All 11 Academic Departments + Admin & InfoCell Units)
INSERT INTO DEPARTMENT (Department_ID, Department_Name) VALUES
('DEPT_CSE',     'Computer Science & Engineering'),
('DEPT_CSAI',    'Computer Science & Engineering (AI)'),
('DEPT_EC',      'Electronics & Communication Engineering'),
('DEPT_EEE',     'Electrical & Electronics Engineering'),
('DEPT_EC_VLSI', 'Electronics & Communication (VLSI)'),
('DEPT_ME',      'Mechanical Engineering'),
('DEPT_CV',      'Civil Engineering'),
('DEPT_AR',      'Automation and Robotics'),
('DEPT_ARCH',    'Architecture'),
('DEPT_BT',      'Biotechnology'),
('DEPT_SMSR',    'School of Management Studies & Research (SMSR)'),
('DEPT_CM',      'C&M Cell'),
('DEPT_ITCELL',  'InfoCell & Audio-Visual Support (KLE Tech Auditorium)'),
('DEPT_PLACEMENT','Placement Cell'),
('DEPT_OTHER',   'Other');

-- 3. Insert Users (11 Student Coordinators + 11 HODs + Admin Units + Faculty)
INSERT INTO `USER` (User_ID, Name, Email, Password, Department_ID, Role_ID) VALUES
-- 11 Student Coordinators
('USR_SC_01', 'Anand Meti (SC - CSE)',              'sc@kletech.ac.in',         'SC@kletech2026',  'DEPT_CSE',     'R_SC'),
('USR_SC_02', 'Uday Kulkarni (SC - CS AI)',         'sc.csai@kletech.ac.in',    'SC@kletech2026',  'DEPT_CSAI',    'R_SC'),
('USR_SC_03', 'Gireesh (SC - EC)',                  'sc.ec@kletech.ac.in',      'SC@kletech2026',  'DEPT_EC',      'R_SC'),
('USR_SC_04', 'Shweta Dolli (SC - EEE)',            'sc.eee@kletech.ac.in',     'SC@kletech2026',  'DEPT_EEE',     'R_SC'),
('USR_SC_05', 'Vishwanath (SC - VLSI)',             'sc.vlsi@kletech.ac.in',    'SC@kletech2026',  'DEPT_EC_VLSI', 'R_SC'),
('USR_SC_06', 'Dr. Gururaj Fatehpur (SC - Mech)',   'sc.mech@kletech.ac.in',    'SC@kletech2026',  'DEPT_ME',      'R_SC'),
('USR_SC_07', 'Mr. Girish Karikatti (SC - A&R)',    'sc.ar@kletech.ac.in',      'SC@kletech2026',  'DEPT_AR',      'R_SC'),
('USR_SC_08', 'Vinayak (SC - Civil)',               'sc.civil@kletech.ac.in',   'SC@kletech2026',  'DEPT_CV',      'R_SC'),
('USR_SC_09', 'Ar. Kalpesh Kumar Patil (SC - Arch)','sc.arch@kletech.ac.in',   'SC@kletech2026',  'DEPT_ARCH',    'R_SC'),
('USR_SC_10', 'Dr. Deepak Yarguppi (SC - BT)',      'sc.bt@kletech.ac.in',      'SC@kletech2026',  'DEPT_BT',      'R_SC'),
('USR_SC_11', 'Dr. Manjunath BR (SC - SMSR)',       'sc.smsr@kletech.ac.in',    'SC@kletech2026',  'DEPT_SMSR',    'R_SC'),

-- 11 Heads of Department (HOD)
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

-- Central Campus Administrators & AV
('USR_FM_01',  'Shashidhar Patil (Facility Manager)', 'facility.manager@kletech.ac.in', 'FM@kletech2026', 'DEPT_CM', 'R_FM'),
('USR_CM_01',  'Er. B. R. Patil (C&M Head)',          'cm.head@kletech.ac.in',          'CM@kletech2026', 'DEPT_CM',      'R_CM'),
('USR_AV_01',  'Prof. Raghavendra Rao (InfoCell)',    'infocell@kletech.ac.in',         'AV@kletech2026', 'DEPT_ITCELL',  'R_AV'),
('USR_PLACEMENT_01', 'Prof. C. D. Kerure (Placement Officer)', 'placement@kletech.ac.in', 'PLACE@kletech2026', 'DEPT_PLACEMENT', 'R_SC'),

-- Authorized Faculty & Staff
('USR_FAC_01', 'Prof. Anitha Naragund (Faculty CSE)',  'faculty@kletech.ac.in',          'FAC@kletech2026', 'DEPT_CSE',     'R_FACULTY'),
('USR_FAC_02', 'Dr. Chetan Balaji (Faculty E&C)',      'chetan.b@kletech.ac.in',         'FAC@kletech2026', 'DEPT_EC',      'R_FACULTY'),
('USR_FAC_03', 'Dr. Nalini Iyer (Faculty EEE)',        'nalini.eee@kletech.ac.in',       'FAC@kletech2026', 'DEPT_EEE',     'R_FACULTY'),
('USR_FAC_04', 'Dr. Prakash Shastry (Faculty EC-VLSI)','vlsi.faculty@kletech.ac.in',     'FAC@kletech2026', 'DEPT_EC_VLSI', 'R_FACULTY'),
('USR_FAC_05', 'Mr. Kiran Deshpande (Authorised Staff)','staff@kletech.ac.in',           'FAC@kletech2026', 'DEPT_AR',      'R_FACULTY');

-- 4. Insert Facilities (4 Centralised + 4 Departmental; FR8/FR9 AV Coordinator mapped per venue)
INSERT INTO FACILITY (Facility_ID, Facility_Name, Capacity, Category, Is_Centralized, Manager_ID, Department_ID, Infocell_ID) VALUES
('FAC_01', 'KLE Tech Auditorium',         485, 'Auditorium',   TRUE,  'USR_FM_01',  'DEPT_CM',      'USR_AV_01'),
('FAC_03', 'Architecture Seminar Hall',   167, 'Seminar Hall', TRUE,  'USR_FM_01',  'DEPT_ARCH',    'USR_HOD_09'),
('FAC_04', 'SMSR Seminar Hall',           150, 'Seminar Hall', TRUE,  'USR_FM_01',  'DEPT_SMSR',    'USR_HOD_11'),
('FAC_05', 'Mechanical Seminar Hall',     120, 'Seminar Hall', TRUE,  'USR_FM_01',  'DEPT_ME',      'USR_HOD_06'),
('FAC_07', 'Civil Seminar Hall',          80,  'Seminar Hall', FALSE, 'USR_HOD_08', 'DEPT_CV',      'USR_HOD_08'),
('FAC_02', 'New E&C Seminar Hall',        220, 'Seminar Hall', FALSE, 'USR_HOD_03', 'DEPT_EC',      'USR_HOD_03'),
('FAC_06', 'BT Seminar Hall',             100, 'Seminar Hall', FALSE, 'USR_HOD_10', 'DEPT_BT',      'USR_HOD_10');

-- 5. Insert Booking Requests
INSERT INTO BOOKING_REQUEST (Request_ID, Booking_Date, Start_Time, End_Time, Purpose, Status, Submitted_At, User_ID, Facility_ID) VALUES
('REQ-101', '2026-11-15', '09:00:00', '13:00:00', 'Annual Alumni Convention & Excellence Awards',    'Confirmed', '2026-11-01 10:30:00', 'USR_01', 'FAC_01'),
('REQ-102', '2026-11-22', '17:30:00', '20:30:00', 'University Foundation Day Cultural Evening',        'Confirmed', '2026-11-03 14:15:00', 'USR_04', 'FAC_01'),
('REQ-103', '2026-11-20', '09:30:00', '13:00:00', 'National Technical Symposium 2026',               'Confirmed', '2026-11-05 09:20:00', 'USR_01', 'FAC_01'),
('REQ-104', '2026-11-22', '09:00:00', '13:00:00', 'FDP on Bio-Process & Industrial Biotechnology',      'Confirmed', '2026-11-06 11:00:00', 'USR_03', 'FAC_06'),
('REQ-105', '2026-11-16', '14:00:00', '17:00:00', 'Corporate Leadership Talk & Placement Orientation',  'Confirmed', '2026-11-07 16:30:00', 'USR_04', 'FAC_04'),
('REQ-106', '2026-11-19', '09:00:00', '13:00:00', 'SDP on Automotive CAD/CAM Simulation',               'Confirmed', '2026-11-08 10:00:00', 'USR_01', 'FAC_05'),
('REQ-107', '2026-11-17', '14:00:00', '17:00:00', 'Smart Infrastructure & GIS Workshop',                'Confirmed', '2026-11-09 13:45:00', 'USR_02', 'FAC_07'),
('REQ-108', '2026-11-21', '09:00:00', '13:00:00', 'National Architecture Design Thesis Jury',           'Confirmed', '2026-11-10 15:00:00', 'USR_02', 'FAC_03'),
('REQ-109', '2026-11-18', '09:00:00', '13:00:00', 'VLSI Design & Semiconductor Placement Drive',        'Confirmed', '2026-11-10 17:30:00', 'USR_02', 'FAC_02');

-- 6. Insert Approvals (with Approver_ID and Review_Date_Time)
INSERT INTO APPROVAL (Approval_ID, Review_Date_Time, Decision, Request_ID, Approver_ID) VALUES
('APP_101', '2026-11-02 11:30:00', 'Approved', 'REQ-101', 'USR_05'),
('APP_102', '2026-11-04 15:45:00', 'Approved', 'REQ-102', 'USR_05'),
('APP_103', '2026-11-06 14:20:00', 'Approved', 'REQ-103', 'USR_05'),
('APP_104', '2026-11-07 10:15:00', 'Approved', 'REQ-104', 'USR_11'),
('APP_105', '2026-11-08 16:00:00', 'Approved', 'REQ-105', 'USR_05'),
('APP_106', '2026-11-09 11:30:00', 'Approved', 'REQ-106', 'USR_06'),
('APP_107', '2026-11-10 09:30:00', 'Approved', 'REQ-107', 'USR_06'),
('APP_108', '2026-11-11 10:00:00', 'Approved', 'REQ-108', 'USR_06'),
('APP_109', '2026-11-11 12:00:00', 'Approved', 'REQ-109', 'USR_06');

-- ==============================================================================
-- EVALUATION & VIVA QUERIES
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

-- Q3: Audit trail of approvals with Approver Name and Review Timestamp
SELECT 
    a.Approval_ID,
    a.Request_ID,
    r.Purpose,
    u.Name AS Approver_Name,
    ro.Role_Name,
    a.Review_Date_Time,
    a.Decision
FROM APPROVAL a
JOIN BOOKING_REQUEST r ON a.Request_ID = r.Request_ID
JOIN `USER` u ON a.Approver_ID = u.User_ID
JOIN `ROLE` ro ON u.Role_ID = ro.Role_ID
ORDER BY a.Review_Date_Time DESC;
