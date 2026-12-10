-- Campus Facility Scheduling System - Reference SQL Schema

DROP TABLE IF EXISTS APPROVAL;
DROP TABLE IF EXISTS BOOKING_REQUEST;
DROP TABLE IF EXISTS FACILITY;
DROP TABLE IF EXISTS `USER`;
DROP TABLE IF EXISTS DEPARTMENT;
DROP TABLE IF EXISTS `ROLE`;

CREATE TABLE `ROLE` (
    Role_ID VARCHAR(20) PRIMARY KEY,
    Role_Name VARCHAR(50) NOT NULL
);

CREATE TABLE DEPARTMENT (
    Department_ID VARCHAR(20) PRIMARY KEY,
    Department_Name VARCHAR(100) NOT NULL
);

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

CREATE TABLE APPROVAL (
    Approval_ID VARCHAR(20) PRIMARY KEY,
    Review_Date_Time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Decision VARCHAR(30) NOT NULL,
    Request_ID VARCHAR(20) NOT NULL,
    Approver_ID VARCHAR(20) NOT NULL,
    CONSTRAINT fk_approval_request FOREIGN KEY (Request_ID) REFERENCES BOOKING_REQUEST(Request_ID) ON DELETE CASCADE,
    CONSTRAINT fk_approval_approver FOREIGN KEY (Approver_ID) REFERENCES `USER`(User_ID) ON DELETE RESTRICT
);

-- Seed data
INSERT INTO `ROLE` (Role_ID, Role_Name) VALUES
('R_USER', 'User (Facility Requester)'),
('R_FM', 'Facility Manager'),
('R_HOD', 'Head / Approver (HOD & C&M Head)');

INSERT INTO DEPARTMENT (Department_ID, Department_Name) VALUES
('DEPT_CSE', 'Computer Science & Engineering'),
('DEPT_CSAI', 'Computer Science & Engineering (AI)'),
('DEPT_EC', 'Electronics & Communication Engineering'),
('DEPT_EEE', 'Electrical & Electronics Engineering'),
('DEPT_EC_VLSI', 'Electronics & Communication (VLSI)'),
('DEPT_ME', 'Mechanical Engineering'),
('DEPT_CV', 'Civil Engineering'),
('DEPT_AR', 'Automation and Robotics'),
('DEPT_ARCH', 'Architecture'),
('DEPT_BT', 'Biotechnology'),
('DEPT_SMSR', 'School of Management Studies & Research (SMSR)'),
('DEPT_CM', 'C&M Cell'),
('DEPT_ITCELL', 'InfoCell & Audio-Visual Support'),
('DEPT_PLACEMENT', 'Placement Cell'),
('DEPT_OTHER', 'Other / Outside Department');

INSERT INTO `USER` (User_ID, Name, Email, Password, Department_ID, Role_ID) VALUES
('USR_SC_01', 'Anand Meti (SC - CSE)', 'sc@kletech.ac.in', 'SC@kletech2026', 'DEPT_CSE', 'R_USER'),
('USR_SC_02', 'Uday Kulkarni (SC - CS AI)', 'sc.csai@kletech.ac.in', 'SC@kletech2026', 'DEPT_CSAI', 'R_USER'),
('USR_SC_03', 'Gireesh (SC - EC)', 'sc.ec@kletech.ac.in', 'SC@kletech2026', 'DEPT_EC', 'R_USER'),
('USR_SC_04', 'Shweta Dolli (SC - EEE)', 'sc.eee@kletech.ac.in', 'SC@kletech2026', 'DEPT_EEE', 'R_USER'),
('USR_SC_05', 'Vishwanath (SC - VLSI)', 'sc.vlsi@kletech.ac.in', 'SC@kletech2026', 'DEPT_EC_VLSI', 'R_USER'),
('USR_SC_06', 'Dr. Gururaj Fatehpur (SC - Mech)', 'sc.mech@kletech.ac.in', 'SC@kletech2026', 'DEPT_ME', 'R_USER'),
('USR_SC_07', 'Mr. Girish Karikatti (SC - A&R)', 'sc.ar@kletech.ac.in', 'SC@kletech2026', 'DEPT_AR', 'R_USER'),
('USR_SC_08', 'Vinayak (SC - Civil)', 'sc.civil@kletech.ac.in', 'SC@kletech2026', 'DEPT_CV', 'R_USER'),
('USR_SC_09', 'Ar. Kalpesh Kumar Patil (SC - Arch)', 'sc.arch@kletech.ac.in', 'SC@kletech2026', 'DEPT_ARCH', 'R_USER'),
('USR_SC_10', 'Dr. Deepak Yarguppi (SC - BT)', 'sc.bt@kletech.ac.in', 'SC@kletech2026', 'DEPT_BT', 'R_USER'),
('USR_SC_11', 'Dr. Manjunath BR (SC - SMSR)', 'sc.smsr@kletech.ac.in', 'SC@kletech2026', 'DEPT_SMSR', 'R_USER'),

('USR_HOD_01', 'Dr. Vijay Lakshmi M (HOD CSE)', 'hod.cse@kletech.ac.in', 'HOD@kletech2026', 'DEPT_CSE', 'R_HOD'),
('USR_HOD_02', 'Dr. Narayan DG (HOD CSAI)', 'hod.csai@kletech.ac.in', 'HOD@kletech2026', 'DEPT_CSAI', 'R_HOD'),
('USR_HOD_03', 'Dr. Suneeta V Budihal (HOD EC)', 'hod.ec@kletech.ac.in', 'HOD@kletech2026', 'DEPT_EC', 'R_HOD'),
('USR_HOD_04', 'Dr. Saroja Siddamal (HOD EEE)', 'hod.eee@kletech.ac.in', 'HOD@kletech2026', 'DEPT_EEE', 'R_HOD'),
('USR_HOD_05', 'Dr. Sujata Kotbagi (HOD VLSI)', 'hod.vlsi@kletech.ac.in', 'HOD@kletech2026', 'DEPT_EC_VLSI', 'R_HOD'),
('USR_HOD_06', 'Dr. G U Raju (HOD Mechanical)', 'hod.mech@kletech.ac.in', 'HOD@kletech2026', 'DEPT_ME', 'R_HOD'),
('USR_HOD_07', 'Dr. Vinay Kulkarni (HOD A&R)', 'hod.ar@kletech.ac.in', 'HOD@kletech2026', 'DEPT_AR', 'R_HOD'),
('USR_HOD_08', 'Dr. Gurunath Kampli (HOD Civil)', 'hod.civil@kletech.ac.in', 'HOD@kletech2026', 'DEPT_CV', 'R_HOD'),
('USR_HOD_09', 'Dr. Vinaya R. Hiremat (HOD Arch)', 'hod.arch@kletech.ac.in', 'HOD@kletech2026', 'DEPT_ARCH', 'R_HOD'),
('USR_HOD_10', 'Dr. Basavraj Hungund (HOD BT)', 'hod.bt@kletech.ac.in', 'HOD@kletech2026', 'DEPT_BT', 'R_HOD'),
('USR_HOD_11', 'Dr. Malingesh R Sollapur (HOD SMSR)', 'hod.smsr@kletech.ac.in', 'HOD@kletech2026', 'DEPT_SMSR', 'R_HOD'),

('USR_FM_01', 'Shashidhar Patil (Facility Manager)', 'facility.manager@kletech.ac.in', 'FM@kletech2026', 'DEPT_CM', 'R_FM'),
('USR_CM_01', 'Er. B. R. Patil (C&M Head)', 'cm.head@kletech.ac.in', 'CM@kletech2026', 'DEPT_CM', 'R_HOD'),
('USR_AV_01', 'Prof. Raghavendra Rao (InfoCell)', 'infocell@kletech.ac.in', 'AV@kletech2026', 'DEPT_ITCELL', 'R_HOD'),
('USR_PLACEMENT_01', 'Prof. C. D. Kerure (Placement Officer)', 'placement@kletech.ac.in', 'PLACE@kletech2026', 'DEPT_PLACEMENT', 'R_USER'),

('USR_FAC_01', 'Prof. Anitha Naragund (Faculty CSE)', 'faculty@kletech.ac.in', 'FAC@kletech2026', 'DEPT_CSE', 'R_USER'),
('USR_FAC_02', 'Dr. Chetan Balaji (Faculty E&C)', 'chetan.b@kletech.ac.in', 'FAC@kletech2026', 'DEPT_EC', 'R_USER'),
('USR_FAC_03', 'Dr. Nalini Iyer (Faculty EEE)', 'nalini.eee@kletech.ac.in', 'FAC@kletech2026', 'DEPT_EEE', 'R_USER'),
('USR_FAC_04', 'Dr. Prakash Shastry (Faculty EC-VLSI)', 'vlsi.faculty@kletech.ac.in', 'FAC@kletech2026', 'DEPT_EC_VLSI', 'R_USER'),
('USR_FAC_05', 'Mr. Kiran Deshpande (Authorised Staff)', 'staff@kletech.ac.in', 'FAC@kletech2026', 'DEPT_AR', 'R_USER');

INSERT INTO FACILITY (Facility_ID, Facility_Name, Capacity, Category, Is_Centralized, Manager_ID, Department_ID, Infocell_ID) VALUES
('FAC_01', 'KLE Tech Auditorium', 485, 'Auditorium', TRUE, 'USR_FM_01', 'DEPT_CM', 'USR_AV_01'),
('FAC_03', 'Architecture Seminar Hall', 170, 'Seminar Hall', TRUE, 'USR_FM_01', 'DEPT_ARCH', 'USR_HOD_09'),
('FAC_04', 'SMSR Seminar Hall', 150, 'Seminar Hall', TRUE, 'USR_FM_01', 'DEPT_SMSR', 'USR_HOD_11'),
('FAC_05', 'Mechanical Seminar Hall', 120, 'Seminar Hall', TRUE, 'USR_FM_01', 'DEPT_ME', 'USR_HOD_06'),
('FAC_07', 'Civil Seminar Hall', 80, 'Seminar Hall', FALSE, 'USR_HOD_08', 'DEPT_CV', 'USR_HOD_08'),
('FAC_02', 'New E&C Seminar Hall', 220, 'Seminar Hall', FALSE, 'USR_HOD_03', 'DEPT_EC', 'USR_HOD_03'),
('FAC_06', 'BT Seminar Hall', 100, 'Seminar Hall', FALSE, 'USR_HOD_10', 'DEPT_BT', 'USR_HOD_10');

-- Conflict check query for a date and time range
SELECT r.Request_ID, f.Facility_Name, r.Booking_Date, r.Start_Time, r.End_Time, r.Status
FROM BOOKING_REQUEST r
JOIN FACILITY f ON r.Facility_ID = f.Facility_ID
WHERE r.Facility_ID = 'FAC_01'
  AND r.Booking_Date = '2026-11-20'
  AND r.Status != 'Rejected'
  AND (TIME('10:00:00') < r.End_Time AND TIME('12:00:00') > r.Start_Time);
