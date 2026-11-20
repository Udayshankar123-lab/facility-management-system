/**
 * Transaction-Safe Campus Facility Scheduling and Coordination System
 * KLE Technological University, Hubballi - Department of CSE (Team 8)
 * 
 * RELATIONAL DATA STORE & LOGIC ENGINE
 * Structured strictly according to the Official Relational Schema Diagram:
 * 1. ROLE (Role_ID [PK], Role_Name)
 * 2. DEPARTMENT (Department_ID [PK], Department_Name)
 * 3. USER (User_ID [PK], Name, Email, Password, Department_ID [FK], Role_ID [FK])
 * 4. FACILITY (Facility_ID [PK], Facility_Name, Capacity, Category, Is_Centralized, Manager_ID [FK], Department_ID [FK], Infocell_ID [FK])
 * 5. BOOKING_REQUEST (Request_ID [PK], Booking_Date, Start_Time, End_Time, Purpose, Status, Submitted_At, User_ID [FK], Facility_ID [FK])
 * 6. APPROVAL (Approval_ID [PK], Review_Date_Time, Decision, Request_ID [FK], Approver_ID [FK])
 */

// ==========================================
// 1. ROLE ENTITY
// ==========================================
const OFFICIAL_ROLES = [
  { Role_ID: "R_SC",     Role_Name: "Student Coordinator" },
  { Role_ID: "R_FM",     Role_Name: "Facility Manager" },
  { Role_ID: "R_HOD",    Role_Name: "Head of Department" },
  { Role_ID: "R_AV",     Role_Name: "AV Support / InfoCell" },
  { Role_ID: "R_ESTATE", Role_Name: "Estate Officer" }
];

// ==========================================
// 2. DEPARTMENT ENTITY
// ==========================================
const OFFICIAL_DEPARTMENTS = [
  { Department_ID: "DEPT_CENTRAL", Department_Name: "Central Campus Administration" },
  { Department_ID: "DEPT_CSE",     Department_Name: "Computer Science & Engineering" },
  { Department_ID: "DEPT_EC",      Department_Name: "Electronics & Communication Engineering" },
  { Department_ID: "DEPT_ARCH",    Department_Name: "School of Architecture" },
  { Department_ID: "DEPT_SMSR",    Department_Name: "School of Management Studies & Research" },
  { Department_ID: "DEPT_ME",      Department_Name: "Mechanical Engineering" },
  { Department_ID: "DEPT_BT",      Department_Name: "Biotechnology" },
  { Department_ID: "DEPT_CV",      Department_Name: "Civil Engineering" },
  { Department_ID: "DEPT_ESTATE",  Department_Name: "Estate Office & Infrastructure" },
  { Department_ID: "DEPT_ITCELL",  Department_Name: "InfoCell & Audio-Visual Support" }
];

// ==========================================
// 3. USER ENTITY
// ==========================================
const OFFICIAL_USERS = [
  {
    User_ID: "USR_01",
    Name: "Udayshankar Kusagur",
    Email: "sc@kletech.ac.in",
    Password: "SC@kletech2026",
    Department_ID: "DEPT_CSE",
    Role_ID: "R_SC"
  },
  {
    User_ID: "USR_02",
    Name: "Rakshita Patil",
    Email: "rakshita@kletech.ac.in",
    Password: "SC@kletech2026",
    Department_ID: "DEPT_EC",
    Role_ID: "R_SC"
  },
  {
    User_ID: "USR_03",
    Name: "Vaishnavika Eresheemi",
    Email: "vaishnavika@kletech.ac.in",
    Password: "SC@kletech2026",
    Department_ID: "DEPT_BT",
    Role_ID: "R_SC"
  },
  {
    User_ID: "USR_04",
    Name: "Samarth Bellad",
    Email: "samarth@kletech.ac.in",
    Password: "SC@kletech2026",
    Department_ID: "DEPT_SMSR",
    Role_ID: "R_SC"
  },
  {
    User_ID: "USR_05",
    Name: "Shashidhar Patil (Facility Manager)",
    Email: "facility.manager@kletech.ac.in",
    Password: "FM@kletech2026",
    Department_ID: "DEPT_ESTATE",
    Role_ID: "R_FM"
  },
  {
    User_ID: "USR_06",
    Name: "Dr. P. G. Sunitha Hiremath (HOD CSE)",
    Email: "hod.cse@kletech.ac.in",
    Password: "HOD@kletech2026",
    Department_ID: "DEPT_CSE",
    Role_ID: "R_HOD"
  },
  {
    User_ID: "USR_07",
    Name: "Ramesh B (InfoCell AV Lead)",
    Email: "infocell@kletech.ac.in",
    Password: "AV@kletech2026",
    Department_ID: "DEPT_ITCELL",
    Role_ID: "R_AV"
  }
];

// ==========================================
// 4. FACILITY ENTITY
// ==========================================
const OFFICIAL_FACILITIES = [
  {
    Facility_ID: "FAC_01",
    Facility_Name: "KLE Tech Auditorium",
    Capacity: 485,
    Category: "Auditorium",
    Is_Centralized: true,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_CENTRAL",
    Infocell_ID: "USR_07",
    // UI Compatibility Aliases
    id: "FAC_01",
    name: "KLE Tech Auditorium",
    type: "Centralised",
    capacity: 485,
    department: "Central Campus"
  },
  {
    Facility_ID: "FAC_02",
    Facility_Name: "New E&C Seminar Hall",
    Capacity: 220,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_EC",
    Infocell_ID: "USR_07",
    id: "FAC_02",
    name: "New E&C Seminar Hall",
    type: "Departmental",
    capacity: 220,
    department: "Electronics & Communication"
  },
  {
    Facility_ID: "FAC_03",
    Facility_Name: "Architecture Seminar Hall",
    Capacity: 167,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_ARCH",
    Infocell_ID: "USR_07",
    id: "FAC_03",
    name: "Architecture Seminar Hall",
    type: "Departmental",
    capacity: 167,
    department: "Architecture"
  },
  {
    Facility_ID: "FAC_04",
    Facility_Name: "SMSR Seminar Hall",
    Capacity: 150,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_SMSR",
    Infocell_ID: "USR_07",
    id: "FAC_04",
    name: "SMSR Seminar Hall",
    type: "Departmental",
    capacity: 150,
    department: "School of Management Studies & Research"
  },
  {
    Facility_ID: "FAC_05",
    Facility_Name: "Mechanical Seminar Hall",
    Capacity: 120,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_ME",
    Infocell_ID: "USR_07",
    id: "FAC_05",
    name: "Mechanical Seminar Hall",
    type: "Departmental",
    capacity: 120,
    department: "Mechanical Engineering"
  },
  {
    Facility_ID: "FAC_06",
    Facility_Name: "BT Seminar Hall",
    Capacity: 100,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_BT",
    Infocell_ID: "USR_07",
    id: "FAC_06",
    name: "BT Seminar Hall",
    type: "Departmental",
    capacity: 100,
    department: "Biotechnology"
  },
  {
    Facility_ID: "FAC_07",
    Facility_Name: "Civil Seminar Hall",
    Capacity: 80,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_CV",
    Infocell_ID: "USR_07",
    id: "FAC_07",
    name: "Civil Seminar Hall",
    type: "Departmental",
    capacity: 80,
    department: "Civil Engineering"
  }
];
// Global legacy alias
const OFFICIAL_VENUES = OFFICIAL_FACILITIES;

// ==========================================
// 5. BOOKING_REQUEST ENTITY
// ==========================================
const OFFICIAL_BOOKING_REQUESTS = [
  {
    Request_ID: "REQ-101",
    Booking_Date: "2026-11-15",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "Annual Alumni Convention & Excellence Awards",
    Status: "Confirmed",
    Submitted_At: "2026-11-01 10:30:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_01",
    // UI Compatibility Aliases
    id: "REQ-101",
    eventName: "Annual Alumni Convention & Excellence Awards",
    requesterName: "Dr. Registrar Office",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    date: "2026-11-15",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 450,
    purpose: "Official annual alumni felicitation and keynote addresses.",
    status: "Confirmed",
    currentStage: "Booking Confirmed & AV Dispatched",
    remarks: "Approved by C&M Head; AV coordinated with InfoCell"
  },
  {
    Request_ID: "REQ-102",
    Booking_Date: "2026-11-22",
    Start_Time: "17:30",
    End_Time: "20:30",
    Purpose: "University Foundation Day Cultural Evening",
    Status: "Confirmed",
    Submitted_At: "2026-11-03 14:15:00",
    User_ID: "USR_04",
    Facility_ID: "FAC_01",
    id: "REQ-102",
    eventName: "University Foundation Day Cultural Evening",
    requesterName: "Cultural Activity Committee",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    date: "2026-11-22",
    startTime: "17:30",
    endTime: "20:30",
    timeDisplay: "05:30 PM - 08:30 PM",
    timeSlot: "05:30 PM - 08:30 PM",
    attendees: 480,
    purpose: "Musical performance and student cultural showcase.",
    status: "Confirmed",
    currentStage: "Booking Confirmed & AV Dispatched",
    remarks: "Approved by C&M Head"
  },
  {
    Request_ID: "REQ-103",
    Booking_Date: "2026-11-20",
    Start_Time: "09:30",
    End_Time: "13:00",
    Purpose: "National Technical Symposium 2026",
    Status: "Confirmed",
    Submitted_At: "2026-11-05 09:20:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_01",
    id: "REQ-103",
    eventName: "National Technical Symposium 2026",
    requesterName: "Udayshankar (Student Coordinator)",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    date: "2026-11-20",
    startTime: "09:30",
    endTime: "13:00",
    timeDisplay: "09:30 AM - 01:00 PM",
    timeSlot: "09:30 AM - 01:00 PM",
    attendees: 400,
    purpose: "Paper presentations, technical exhibitions, and guest talks.",
    status: "Confirmed",
    currentStage: "Booking Confirmed & AV Dispatched",
    remarks: "Approved by Facility Manager and C&M Head"
  },
  {
    Request_ID: "REQ-104",
    Booking_Date: "2026-11-22",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "FDP on Bio-Process & Industrial Biotechnology",
    Status: "Confirmed",
    Submitted_At: "2026-11-06 11:00:00",
    User_ID: "USR_03",
    Facility_ID: "FAC_06",
    id: "REQ-104",
    eventName: "FDP on Bio-Process & Industrial Biotechnology",
    requesterName: "Vaishnavika Eresheemi (Student Coordinator)",
    facilityName: "BT Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-22",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 90,
    purpose: "Faculty Development Program on advanced bio-processing.",
    status: "Confirmed",
    currentStage: "Academic Approval Granted (Final)",
    remarks: "Approved by HOD Biotechnology"
  },
  {
    Request_ID: "REQ-105",
    Booking_Date: "2026-11-16",
    Start_Time: "14:00",
    End_Time: "17:00",
    Purpose: "Corporate Leadership Talk & Placement Orientation",
    Status: "Confirmed",
    Submitted_At: "2026-11-07 16:30:00",
    User_ID: "USR_04",
    Facility_ID: "FAC_04",
    id: "REQ-105",
    eventName: "Corporate Leadership Talk & Placement Orientation",
    requesterName: "Samarth Bellad (Student Coordinator)",
    facilityName: "SMSR Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-16",
    startTime: "14:00",
    endTime: "17:00",
    timeDisplay: "02:00 PM - 05:00 PM",
    timeSlot: "02:00 PM - 05:00 PM",
    attendees: 140,
    purpose: "Interactive guest session by corporate industry leaders.",
    status: "Confirmed",
    currentStage: "Academic Approval Granted (Final)",
    remarks: "Approved by HOD SMSR"
  },
  {
    Request_ID: "REQ-106",
    Booking_Date: "2026-11-19",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "SDP on Automotive CAD/CAM Simulation",
    Status: "Confirmed",
    Submitted_At: "2026-11-08 10:00:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_05",
    id: "REQ-106",
    eventName: "SDP on Automotive CAD/CAM Simulation",
    requesterName: "Mechanical Student Council",
    facilityName: "Mechanical Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-19",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 110,
    purpose: "Skill development session on industrial generative modeling.",
    status: "Confirmed",
    currentStage: "Academic Approval Granted (Final)",
    remarks: "Approved by HOD Mechanical"
  },
  {
    Request_ID: "REQ-107",
    Booking_Date: "2026-11-17",
    Start_Time: "14:00",
    End_Time: "17:00",
    Purpose: "Smart Infrastructure & GIS Workshop",
    Status: "Confirmed",
    Submitted_At: "2026-11-09 13:45:00",
    User_ID: "USR_02",
    Facility_ID: "FAC_07",
    id: "REQ-107",
    eventName: "Smart Infrastructure & GIS Workshop",
    requesterName: "Civil Engineering Forum",
    facilityName: "Civil Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-17",
    startTime: "14:00",
    endTime: "17:00",
    timeDisplay: "02:00 PM - 05:00 PM",
    timeSlot: "02:00 PM - 05:00 PM",
    attendees: 75,
    purpose: "Technical seminar on satellite imaging in structural planning.",
    status: "Confirmed",
    currentStage: "Academic Approval Granted (Final)",
    remarks: "Approved by HOD Civil"
  },
  {
    Request_ID: "REQ-108",
    Booking_Date: "2026-11-21",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "National Architecture Design Thesis Jury",
    Status: "Confirmed",
    Submitted_At: "2026-11-10 15:00:00",
    User_ID: "USR_02",
    Facility_ID: "FAC_03",
    id: "REQ-108",
    eventName: "National Architecture Design Thesis Jury",
    requesterName: "Dept of Architecture",
    facilityName: "Architecture Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-21",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 150,
    purpose: "Evaluation panel review of final-year urban architectural portfolios.",
    status: "Confirmed",
    currentStage: "Academic Approval Granted (Final)",
    remarks: "Approved by HOD Architecture"
  },
  {
    Request_ID: "REQ-109",
    Booking_Date: "2026-11-18",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "VLSI Design & Semiconductor Placement Drive",
    Status: "Confirmed",
    Submitted_At: "2026-11-10 17:30:00",
    User_ID: "USR_02",
    Facility_ID: "FAC_02",
    id: "REQ-109",
    eventName: "VLSI Design & Semiconductor Placement Drive",
    requesterName: "Rakshita Patil (Student Coordinator)",
    facilityName: "New E&C Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-18",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 200,
    purpose: "Placement recruitment orientation and coding evaluation.",
    status: "Confirmed",
    currentStage: "Academic Approval Granted (Final)",
    remarks: "Approved by HOD E&C"
  }
];
// Global legacy alias
const OFFICIAL_SEED_REQUESTS = OFFICIAL_BOOKING_REQUESTS;

// ==========================================
// 6. APPROVAL ENTITY
// ==========================================
const OFFICIAL_APPROVALS = [
  {
    Approval_ID: "APP_101",
    Review_Date_Time: "2026-11-02 11:30:00",
    Decision: "Approved",
    Request_ID: "REQ-101",
    Approver_ID: "USR_05",
    User_ID: "USR_05",
    Approval_Date_Time: "2026-11-02 11:30:00"
  },
  {
    Approval_ID: "APP_102",
    Review_Date_Time: "2026-11-04 15:45:00",
    Decision: "Approved",
    Request_ID: "REQ-102",
    Approver_ID: "USR_05",
    User_ID: "USR_05",
    Approval_Date_Time: "2026-11-04 15:45:00"
  },
  {
    Approval_ID: "APP_103",
    Review_Date_Time: "2026-11-06 14:20:00",
    Decision: "Approved",
    Request_ID: "REQ-103",
    Approver_ID: "USR_05",
    User_ID: "USR_05",
    Approval_Date_Time: "2026-11-06 14:20:00"
  },
  {
    Approval_ID: "APP_104",
    Review_Date_Time: "2026-11-07 10:15:00",
    Decision: "Approved",
    Request_ID: "REQ-104",
    Approver_ID: "USR_06",
    User_ID: "USR_06",
    Approval_Date_Time: "2026-11-07 10:15:00"
  },
  {
    Approval_ID: "APP_105",
    Review_Date_Time: "2026-11-08 16:00:00",
    Decision: "Approved",
    Request_ID: "REQ-105",
    Approver_ID: "USR_06",
    User_ID: "USR_06",
    Approval_Date_Time: "2026-11-08 16:00:00"
  },
  {
    Approval_ID: "APP_106",
    Review_Date_Time: "2026-11-09 11:30:00",
    Decision: "Approved",
    Request_ID: "REQ-106",
    Approver_ID: "USR_06",
    User_ID: "USR_06",
    Approval_Date_Time: "2026-11-09 11:30:00"
  },
  {
    Approval_ID: "APP_107",
    Review_Date_Time: "2026-11-10 09:30:00",
    Decision: "Approved",
    Request_ID: "REQ-107",
    Approver_ID: "USR_06",
    User_ID: "USR_06",
    Approval_Date_Time: "2026-11-10 09:30:00"
  },
  {
    Approval_ID: "APP_108",
    Review_Date_Time: "2026-11-11 10:00:00",
    Decision: "Approved",
    Request_ID: "REQ-108",
    Approver_ID: "USR_06",
    User_ID: "USR_06",
    Approval_Date_Time: "2026-11-11 10:00:00"
  },
  {
    Approval_ID: "APP_109",
    Review_Date_Time: "2026-11-11 12:00:00",
    Decision: "Approved",
    Request_ID: "REQ-109",
    Approver_ID: "USR_06",
    User_ID: "USR_06",
    Approval_Date_Time: "2026-11-11 12:00:00"
  }
];

// ==========================================
// DSA ALGORITHMS & TIME HELPERS
// ==========================================

function timeStringToMinutes(str) {
  if (!str) return 0;
  str = str.trim().toUpperCase();
  if (str.includes("AM") || str.includes("PM")) {
    const isPM = str.includes("PM");
    const clean = str.replace("AM", "").replace("PM", "").trim();
    const parts = clean.split(":");
    let h = parseInt(parts[0], 10) || 0;
    const m = parseInt(parts[1], 10) || 0;
    if (isPM && h !== 12) h += 12;
    if (!isPM && h === 12) h = 0;
    return h * 60 + m;
  }
  const parts = str.split(":");
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h * 60 + m;
}

function minutesToDisplayTime(min) {
  const h24 = Math.floor(min / 60) % 24;
  const m = min % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = m < 10 ? `0${m}` : `${m}`;
  const hh = h12 < 10 ? `0${h12}` : `${h12}`;
  return `${hh}:${mm} ${suffix}`;
}

// DSA Engine: Check if two time intervals overlap: max(sA, sB) < min(eA, eB)
function checkIntervalOverlap(startA, endA, startB, endB) {
  const sA = timeStringToMinutes(startA);
  const eA = timeStringToMinutes(endA);
  const sB = timeStringToMinutes(startB);
  const eB = timeStringToMinutes(endB);
  return Math.max(sA, sB) < Math.min(eA, eB);
}

// ==========================================
// RELATIONAL STORAGE ACCESSORS & SYNC
// ==========================================

function getStoredDepartments() {
  localStorage.setItem('fms_departments_v5', JSON.stringify(OFFICIAL_DEPARTMENTS));
  return OFFICIAL_DEPARTMENTS;
}

function getStoredRoles() {
  localStorage.setItem('fms_roles_v5', JSON.stringify(OFFICIAL_ROLES));
  return OFFICIAL_ROLES;
}

function getStoredUsers() {
  localStorage.setItem('fms_users_v5', JSON.stringify(OFFICIAL_USERS));
  return OFFICIAL_USERS;
}

function getStoredFacilities() {
  localStorage.setItem('fms_facilities_v5', JSON.stringify(OFFICIAL_FACILITIES));
  localStorage.setItem('fms_venues_v4', JSON.stringify(OFFICIAL_FACILITIES));
  return OFFICIAL_FACILITIES;
}
const getStoredVenues = getStoredFacilities; // Legacy alias

function getStoredApprovals() {
  const data = localStorage.getItem('fms_approvals_v5');
  if (!data) {
    localStorage.setItem('fms_approvals_v5', JSON.stringify(OFFICIAL_APPROVALS));
    return OFFICIAL_APPROVALS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return OFFICIAL_APPROVALS;
  }
}

function saveStoredApprovals(apps) {
  localStorage.setItem('fms_approvals_v5', JSON.stringify(apps));
}

function getStoredRequests() {
  const data = localStorage.getItem('fms_booking_requests_v5') || localStorage.getItem('fms_requests_v4');
  if (!data) {
    localStorage.setItem('fms_booking_requests_v5', JSON.stringify(OFFICIAL_BOOKING_REQUESTS));
    localStorage.setItem('fms_requests_v4', JSON.stringify(OFFICIAL_BOOKING_REQUESTS));
    return OFFICIAL_BOOKING_REQUESTS;
  }
  try {
    const parsed = JSON.parse(data);
    return parsed.map(r => {
      // Ensure all exact Schema Diagram fields exist
      if (!r.Request_ID) r.Request_ID = r.id;
      if (!r.Booking_Date) r.Booking_Date = r.date;
      if (!r.Start_Time) r.Start_Time = r.startTime;
      if (!r.End_Time) r.End_Time = r.endTime;
      if (!r.Purpose) r.Purpose = r.eventName || r.purpose;
      if (!r.Status) r.Status = r.status;
      if (!r.Submitted_At) r.Submitted_At = "2026-11-10 10:00:00";
      if (!r.Facility_ID) {
        const fac = OFFICIAL_FACILITIES.find(f => f.name === r.facilityName || f.Facility_Name === r.facilityName);
        r.Facility_ID = fac ? fac.Facility_ID : "FAC_01";
      }
      if (!r.User_ID) r.User_ID = "USR_01";

      // Ensure UI legacy aliases exist
      if (!r.id) r.id = r.Request_ID;
      if (!r.date) r.date = r.Booking_Date;
      if (!r.startTime) r.startTime = r.Start_Time;
      if (!r.endTime) r.endTime = r.End_Time;
      if (!r.eventName) r.eventName = r.Purpose;
      if (!r.status) r.status = r.Status;
      if (!r.timeDisplay) {
        r.timeDisplay = `${minutesToDisplayTime(timeStringToMinutes(r.Start_Time))} - ${minutesToDisplayTime(timeStringToMinutes(r.End_Time))}`;
      }
      return r;
    });
  } catch (e) {
    return OFFICIAL_BOOKING_REQUESTS;
  }
}

function saveStoredRequests(reqs) {
  const normalized = reqs.map(r => {
    const reqId = r.Request_ID || r.id || `REQ-${Date.now().toString().slice(-4)}`;
    const bDate = r.Booking_Date || r.date;
    const sTime = r.Start_Time || r.startTime;
    const eTime = r.End_Time || r.endTime;
    const purp = r.Purpose || r.eventName || r.purpose || "Campus Event";
    const stat = r.Status || r.status || "Under Review";
    const subAt = r.Submitted_At || new Date().toISOString().replace('T', ' ').substring(0, 19);
    
    let facId = r.Facility_ID;
    if (!facId) {
      const fac = OFFICIAL_FACILITIES.find(f => f.name === r.facilityName || f.Facility_Name === r.facilityName);
      facId = fac ? fac.Facility_ID : "FAC_01";
    }

    return {
      // 1. Exact Schema Diagram Attributes
      Request_ID: reqId,
      Booking_Date: bDate,
      Start_Time: sTime,
      End_Time: eTime,
      Purpose: purp,
      Status: stat,
      Submitted_At: subAt,
      User_ID: r.User_ID || "USR_01",
      Facility_ID: facId,

      // 2. UI Compatibility Aliases
      id: reqId,
      eventName: purp,
      requesterName: r.requesterName || "Udayshankar (Student Coordinator)",
      facilityName: r.facilityName || (OFFICIAL_FACILITIES.find(f => f.Facility_ID === facId)?.Facility_Name || "KLE Tech Auditorium"),
      facilityType: r.facilityType || (OFFICIAL_FACILITIES.find(f => f.Facility_ID === facId)?.Is_Centralized ? "Centralised" : "Departmental"),
      date: bDate,
      startTime: sTime,
      endTime: eTime,
      timeDisplay: r.timeDisplay || `${minutesToDisplayTime(timeStringToMinutes(sTime))} - ${minutesToDisplayTime(timeStringToMinutes(eTime))}`,
      timeSlot: r.timeSlot || `${minutesToDisplayTime(timeStringToMinutes(sTime))} - ${minutesToDisplayTime(timeStringToMinutes(eTime))}`,
      attendees: r.attendees || 100,
      purpose: r.purpose || purp,
      status: stat,
      currentStage: r.currentStage || (stat === "Confirmed" ? "Booking Confirmed & AV Dispatched" : "Under Review"),
      remarks: r.remarks || "Updated via transaction store"
    };
  });

  localStorage.setItem('fms_booking_requests_v5', JSON.stringify(normalized));
  localStorage.setItem('fms_requests_v4', JSON.stringify(normalized));

  recordApprovalAudit(normalized);
}

// Audit logger that records entries into the APPROVAL entity (Approver_ID & Review_Date_Time)
function recordApprovalAudit(requests) {
  const approvals = getStoredApprovals();
  let modified = false;

  requests.forEach(r => {
    if (r.Status === "Confirmed" || r.Status === "Pending C&M Head" || r.Status === "Rejected") {
      const existing = approvals.find(a => a.Request_ID === r.Request_ID && a.Decision === r.Status);
      if (!existing) {
        const approverId = r.Status === "Pending C&M Head" ? "USR_05" : "USR_06";
        const ts = new Date().toISOString().replace('T', ' ').substring(0, 19);
        approvals.push({
          Approval_ID: `APP_${Date.now().toString().slice(-4)}_${Math.floor(Math.random() * 100)}`,
          Review_Date_Time: ts,
          Decision: r.Status,
          Request_ID: r.Request_ID,
          Approver_ID: approverId,
          // Compatibility aliases
          User_ID: approverId,
          Approval_Date_Time: ts
        });
        modified = true;
      }
    }
  });

  if (modified) {
    saveStoredApprovals(approvals);
  }
}

// Initialize tables on load
getStoredDepartments();
getStoredRoles();
getStoredUsers();
getStoredFacilities();
getStoredApprovals();
