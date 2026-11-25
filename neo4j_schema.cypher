// ==============================================================================
// KLE TECHNOLOGICAL UNIVERSITY - CAMPUS FACILITY SCHEDULING & COORDINATION
// NEO4J GRAPH DATABASE SCHEMA & SEED DATA (Cypher)
// Supports FR1-FR13, All 11 Academic Departments, Dual Governance & FR8/FR9 AV Split
// ==============================================================================

// 1. Constraints & Indexes for ACID Consistency and Fast Lookups
CREATE CONSTRAINT role_id_unique IF NOT EXISTS FOR (r:Role) REQUIRE r.roleId IS UNIQUE;
CREATE CONSTRAINT dept_id_unique IF NOT EXISTS FOR (d:Department) REQUIRE d.departmentId IS UNIQUE;
CREATE CONSTRAINT user_id_unique IF NOT EXISTS FOR (u:User) REQUIRE u.userId IS UNIQUE;
CREATE CONSTRAINT user_email_unique IF NOT EXISTS FOR (u:User) REQUIRE u.email IS UNIQUE;
CREATE CONSTRAINT facility_id_unique IF NOT EXISTS FOR (f:Facility) REQUIRE f.facilityId IS UNIQUE;
CREATE CONSTRAINT request_id_unique IF NOT EXISTS FOR (b:BookingRequest) REQUIRE b.requestId IS UNIQUE;
CREATE CONSTRAINT approval_id_unique IF NOT EXISTS FOR (a:Approval) REQUIRE a.approvalId IS UNIQUE;
CREATE CONSTRAINT notif_id_unique IF NOT EXISTS FOR (n:Notification) REQUIRE n.notificationId IS UNIQUE;

CREATE INDEX booking_lookup_idx IF NOT EXISTS FOR (b:BookingRequest) ON (b.facilityId, b.bookingDate, b.status);

// 2. Role Nodes
UNWIND [
  { roleId: 'R_SC',      roleName: 'Student Coordinator' },
  { roleId: 'R_FACULTY', roleName: 'Authorized Faculty / Staff' },
  { roleId: 'R_FM',      roleName: 'Facility Manager' },
  { roleId: 'R_HOD',     roleName: 'Head of Department' },
  { roleId: 'R_CM',      roleName: 'Head of Construction & Maintenance (C&M Head)' },
  { roleId: 'R_AV',      roleName: 'InfoCell Coordinator (Auditorium AV)' }
] AS rData
MERGE (r:Role { roleId: rData.roleId })
SET r.roleName = rData.roleName;

// [TC-E3-01] E3 DBMS Neo4j Graph Schema Test: Seeds 14 Departments (11 Academic + 3 Admin), 19 Users, 9 Facilities & Governance Edges
// 3. Department Nodes (All 11 University Academic Departments + Admin/AV Units)
UNWIND [
  { departmentId: 'DEPT_CSE',     departmentName: 'Computer Science & Engineering', shortCode: 'CSE',      ownsFacility: true,  isAcademic: true,  approvalMode: 'HOD' },
  { departmentId: 'DEPT_CSAI',    departmentName: 'Computer Science & Engineering (AI)', shortCode: 'CS(AI)', ownsFacility: false, isAcademic: true,  approvalMode: 'NONE' },
  { departmentId: 'DEPT_EC',      departmentName: 'Electronics & Communication Engineering', shortCode: 'EC', ownsFacility: true,  isAcademic: true,  approvalMode: 'HOD' },
  { departmentId: 'DEPT_EEE',     departmentName: 'Electrical & Electronics Engineering', shortCode: 'EEE', ownsFacility: false, isAcademic: true,  approvalMode: 'NONE' },
  { departmentId: 'DEPT_EC_VLSI', departmentName: 'Electronics & Communication (VLSI)', shortCode: 'EC(VLSI)', ownsFacility: false, isAcademic: true,  approvalMode: 'NONE' },
  { departmentId: 'DEPT_ME',      departmentName: 'Mechanical Engineering', shortCode: 'MECH',     ownsFacility: false, isAcademic: true,  approvalMode: 'CENTRALISED_AV_HOST' },
  { departmentId: 'DEPT_CV',      departmentName: 'Civil Engineering', shortCode: 'CIVIL',    ownsFacility: true,  isAcademic: true,  approvalMode: 'HOD' },
  { departmentId: 'DEPT_AR',      departmentName: 'Automation and Robotics', shortCode: 'A&R',      ownsFacility: false, isAcademic: true,  approvalMode: 'NONE' },
  { departmentId: 'DEPT_ARCH',    departmentName: 'Architecture', shortCode: 'ARCH',     ownsFacility: false, isAcademic: true,  approvalMode: 'CENTRALISED_AV_HOST' },
  { departmentId: 'DEPT_BT',      departmentName: 'Biotechnology', shortCode: 'BT',       ownsFacility: true,  isAcademic: true,  approvalMode: 'HOD' },
  { departmentId: 'DEPT_SMSR',    departmentName: 'School of Management Studies & Research (SMSR)', shortCode: 'SMSR', ownsFacility: false, isAcademic: true, approvalMode: 'CENTRALISED_AV_HOST' },
  { departmentId: 'DEPT_CENTRAL', departmentName: 'Central Campus Administration', shortCode: 'CENTRAL', ownsFacility: true, isAcademic: false, approvalMode: 'CENTRALISED' },
  { departmentId: 'DEPT_CM',      departmentName: 'Construction & Maintenance (C&M)', shortCode: 'C&M',  ownsFacility: false, isAcademic: false, approvalMode: 'CM_SANCTION' },
  { departmentId: 'DEPT_ITCELL',  departmentName: 'InfoCell & Audio-Visual Support', shortCode: 'INFOCELL', ownsFacility: false, isAcademic: false, approvalMode: 'AUDITORIUM_AV' }
] AS dData
MERGE (d:Department { departmentId: dData.departmentId })
SET d.departmentName = dData.departmentName,
    d.shortCode = dData.shortCode,
    d.ownsFacility = dData.ownsFacility,
    d.isAcademic = dData.isAcademic,
    d.approvalMode = dData.approvalMode;

// 4. User Nodes (Covering Governance Officers, Facility-Owning HODs, Host Dept Coordinators & Requisitioners across all 11 Depts)
UNWIND [
  { userId: 'USR_01', name: 'Udayshankar Kusagur', email: 'sc@kletech.ac.in', password: 'SC@kletech2026', departmentId: 'DEPT_CSE', roleId: 'R_SC', designation: 'Student Coordinator', deptVenues: [] },
  { userId: 'USR_02', name: 'Rakshita Patil (SC)', email: 'rakshita@kletech.ac.in', password: 'SC@kletech2026', departmentId: 'DEPT_CSAI', roleId: 'R_SC', designation: 'Student Coordinator - CS(AI)', deptVenues: [] },
  { userId: 'USR_03', name: 'Vaishnavika E (SC)', email: 'vaishnavika@kletech.ac.in', password: 'SC@kletech2026', departmentId: 'DEPT_EC', roleId: 'R_SC', designation: 'Student Coordinator - EC', deptVenues: [] },
  { userId: 'USR_04', name: 'Samarth Bellad (SC)', email: 'samarth@kletech.ac.in', password: 'SC@kletech2026', departmentId: 'DEPT_AR', roleId: 'R_SC', designation: 'Student Coordinator - Automation & Robotics', deptVenues: [] },
  { userId: 'USR_05', name: 'Shashidhar Patil (Facility Manager)', email: 'facility.manager@kletech.ac.in', password: 'FM@kletech2026', departmentId: 'DEPT_CENTRAL', roleId: 'R_FM', designation: 'Campus Facility Manager', deptVenues: [] },
  { userId: 'USR_15', name: 'Er. B. R. Patil (Head, Construction & Maintenance)', email: 'cm.head@kletech.ac.in', password: 'CM@kletech2026', departmentId: 'DEPT_CM', roleId: 'R_CM', designation: 'C&M Head', deptVenues: [] },
  { userId: 'USR_12', name: 'Dr. S. S. Quadri (HOD Civil Engineering)', email: 'hod.civil@kletech.ac.in', password: 'HOD@kletech2026', departmentId: 'DEPT_CV', roleId: 'R_HOD', designation: 'HOD Civil Engineering', deptVenues: ['Civil Seminar Hall', 'Civil CAD & Structural Lab'] },
  { userId: 'USR_06', name: 'Dr. S. V. Patil (HOD CSE)', email: 'hod.cse@kletech.ac.in', password: 'HOD@kletech2026', departmentId: 'DEPT_CSE', roleId: 'R_HOD', designation: 'HOD Computer Science & Engg', deptVenues: ['CSE Seminar Hall'] },
  { userId: 'USR_10', name: 'Dr. Uma Mudenagudi (HOD E&C)', email: 'hod.ec@kletech.ac.in', password: 'HOD@kletech2026', departmentId: 'DEPT_EC', roleId: 'R_HOD', designation: 'HOD Electronics & Comm', deptVenues: ['New E&C Seminar Hall'] },
  { userId: 'USR_11', name: 'Dr. Ramesh S (HOD Biotechnology)', email: 'hod.bt@kletech.ac.in', password: 'HOD@kletech2026', departmentId: 'DEPT_BT', roleId: 'R_HOD', designation: 'HOD Biotechnology', deptVenues: ['BT Seminar Hall'] },
  { userId: 'USR_13', name: 'Prof. Sanjay Kanvinde (HOD Architecture)', email: 'hod.arch@kletech.ac.in', password: 'HOD@kletech2026', departmentId: 'DEPT_ARCH', roleId: 'R_HOD', designation: 'HOD Architecture (Dept AV Support)', deptVenues: ['Architecture Seminar Hall'] },
  { userId: 'USR_14', name: 'Dr. B. B. Kotturshettar (HOD Mechanical)', email: 'hod.mech@kletech.ac.in', password: 'HOD@kletech2026', departmentId: 'DEPT_ME', roleId: 'R_HOD', designation: 'HOD Mechanical (Dept AV Support)', deptVenues: ['Mechanical Seminar Hall'] },
  { userId: 'USR_16', name: 'Dr. Vijayalakshmi M (HOD SMSR)', email: 'hod.smsr@kletech.ac.in', password: 'HOD@kletech2026', departmentId: 'DEPT_SMSR', roleId: 'R_HOD', designation: 'HOD SMSR (Dept AV Support)', deptVenues: ['SMSR Seminar Hall'] },
  { userId: 'USR_07', name: 'Prof. Raghavendra Rao (InfoCell Coordinator)', email: 'infocell@kletech.ac.in', password: 'AV@kletech2026', departmentId: 'DEPT_ITCELL', roleId: 'R_AV', designation: 'InfoCell Coordinator (KLE Tech Auditorium AV)', deptVenues: [] },
  { userId: 'USR_20', name: 'Prof. Anitha Naragund (Faculty CSE)', email: 'faculty@kletech.ac.in', password: 'FAC@kletech2026', departmentId: 'DEPT_CSE', roleId: 'R_FACULTY', designation: 'Associate Professor, CSE', deptVenues: [] },
  { userId: 'USR_21', name: 'Dr. Chetan Balaji (Faculty E&C)', email: 'chetan.b@kletech.ac.in', password: 'FAC@kletech2026', departmentId: 'DEPT_EC', roleId: 'R_FACULTY', designation: 'Professor, Electronics & Comm', deptVenues: [] },
  { userId: 'USR_22', name: 'Dr. Nalini Iyer (Faculty EEE)', email: 'nalini.eee@kletech.ac.in', password: 'FAC@kletech2026', departmentId: 'DEPT_EEE', roleId: 'R_FACULTY', designation: 'Professor, EEE', deptVenues: [] },
  { userId: 'USR_23', name: 'Dr. Prakash Shastry (Faculty EC-VLSI)', email: 'vlsi.faculty@kletech.ac.in', password: 'FAC@kletech2026', departmentId: 'DEPT_EC_VLSI', roleId: 'R_FACULTY', designation: 'Associate Professor, EC (VLSI)', deptVenues: [] },
  { userId: 'USR_24', name: 'Mr. Kiran Deshpande (Authorised Staff - A&R)', email: 'staff@kletech.ac.in', password: 'FAC@kletech2026', departmentId: 'DEPT_AR', roleId: 'R_FACULTY', designation: 'Authorised Academic Staff, Automation & Robotics', deptVenues: [] }
] AS uData
MERGE (u:User { userId: uData.userId })
SET u.name = uData.name,
    u.email = uData.email,
    u.password = uData.password,
    u.departmentId = uData.departmentId,
    u.roleId = uData.roleId,
    u.designation = uData.designation,
    u.deptVenues = uData.deptVenues,
    u.isCMHead = (uData.roleId = 'R_CM')
WITH u, uData
MATCH (r:Role { roleId: uData.roleId })
MATCH (d:Department { departmentId: uData.departmentId })
MERGE (u)-[:HAS_ROLE]->(r)
MERGE (u)-[:BELONGS_TO]->(d);

// 5. Facility Nodes (4 Centralised + 5 Departmental = 9 Official Facilities)
// Note: Per FR8/FR9, ONLY KLE Tech Auditorium routes AV to InfoCell Coordinator (USR_07);
// ALL other 8 facilities route AV support to their respective Department!
UNWIND [
  { facilityId: 'FAC_01', facilityName: 'KLE Tech Auditorium', capacity: 485, category: 'Auditorium', isCentralized: true,  departmentId: 'DEPT_CENTRAL', managerId: 'USR_05', avCoordinatorId: 'USR_07', avSupportType: 'InfoCell Coordinator' },
  { facilityId: 'FAC_03', facilityName: 'Architecture Seminar Hall', capacity: 167, category: 'Seminar Hall', isCentralized: true,  departmentId: 'DEPT_ARCH', managerId: 'USR_05', avCoordinatorId: 'USR_13', avSupportType: 'Architecture Department AV' },
  { facilityId: 'FAC_04', facilityName: 'SMSR Seminar Hall', capacity: 150, category: 'Seminar Hall', isCentralized: true,  departmentId: 'DEPT_SMSR', managerId: 'USR_05', avCoordinatorId: 'USR_16', avSupportType: 'SMSR Department AV' },
  { facilityId: 'FAC_05', facilityName: 'Mechanical Seminar Hall', capacity: 120, category: 'Seminar Hall', isCentralized: true,  departmentId: 'DEPT_ME', managerId: 'USR_05', avCoordinatorId: 'USR_14', avSupportType: 'Mechanical Department AV' },
  { facilityId: 'FAC_07', facilityName: 'Civil Seminar Hall', capacity: 80,  category: 'Seminar Hall', isCentralized: false, departmentId: 'DEPT_CV', managerId: 'USR_12', avCoordinatorId: 'USR_12', avSupportType: 'Civil Engineering Department AV' },
  { facilityId: 'FAC_09', facilityName: 'Civil CAD & Structural Lab', capacity: 60,  category: 'Laboratory',   isCentralized: false, departmentId: 'DEPT_CV', managerId: 'USR_12', avCoordinatorId: 'USR_12', avSupportType: 'Civil Engineering Department AV' },
  { facilityId: 'FAC_08', facilityName: 'CSE Seminar Hall', capacity: 180, category: 'Seminar Hall', isCentralized: false, departmentId: 'DEPT_CSE', managerId: 'USR_06', avCoordinatorId: 'USR_06', avSupportType: 'CSE Department AV' },
  { facilityId: 'FAC_02', facilityName: 'New E&C Seminar Hall', capacity: 220, category: 'Seminar Hall', isCentralized: false, departmentId: 'DEPT_EC', managerId: 'USR_10', avCoordinatorId: 'USR_10', avSupportType: 'E&C Department AV' },
  { facilityId: 'FAC_06', facilityName: 'BT Seminar Hall', capacity: 100, category: 'Seminar Hall', isCentralized: false, departmentId: 'DEPT_BT', managerId: 'USR_11', avCoordinatorId: 'USR_11', avSupportType: 'Biotechnology Department AV' }
] AS fData
MERGE (f:Facility { facilityId: fData.facilityId })
SET f.facilityName = fData.facilityName,
    f.capacity = fData.capacity,
    f.category = fData.category,
    f.isCentralized = fData.isCentralized,
    f.departmentId = fData.departmentId,
    f.managerId = fData.managerId,
    f.avCoordinatorId = fData.avCoordinatorId,
    f.avSupportType = fData.avSupportType
WITH f, fData
MATCH (d:Department { departmentId: fData.departmentId })
MATCH (m:User { userId: fData.managerId })
MATCH (avU:User { userId: fData.avCoordinatorId })
MERGE (d)-[:MANAGES]->(f)
MERGE (m)-[:MANAGES_FACILITY]->(f)
MERGE (avU)-[:PROVIDES_AV_SUPPORT_FOR]->(f);
