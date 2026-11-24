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
  { Role_ID: "R_SC",      Role_Name: "Student Coordinator" },
  { Role_ID: "R_FACULTY", Role_Name: "Authorized Faculty" },
  { Role_ID: "R_FM",      Role_Name: "Facility Manager" },
  { Role_ID: "R_HOD",     Role_Name: "Head of Department (Department Venues)" },
  { Role_ID: "R_CM",      Role_Name: "Head of Construction & Maintenance (Centralized Venues)" },
  { Role_ID: "R_AV",      Role_Name: "InfoCell Department Head" }
];

// ==========================================
// 2. DEPARTMENT ENTITY
// ==========================================
const OFFICIAL_DEPARTMENTS = [
  { Department_ID: "DEPT_CENTRAL", Department_Name: "Central Campus Administration" },
  { Department_ID: "DEPT_CM",      Department_Name: "Construction & Maintenance (C&M Head - Centralized Facilities)" },
  { Department_ID: "DEPT_CV",      Department_Name: "Civil Engineering Department" },
  { Department_ID: "DEPT_CSE",     Department_Name: "Computer Science & Engineering" },
  { Department_ID: "DEPT_EC",      Department_Name: "Electronics & Communication Engineering" },
  { Department_ID: "DEPT_BT",      Department_Name: "Biotechnology" },
  { Department_ID: "DEPT_ME",      Department_Name: "Mechanical Engineering" },
  { Department_ID: "DEPT_ARCH",    Department_Name: "School of Architecture" },
  { Department_ID: "DEPT_SMSR",    Department_Name: "School of Management Studies & Research" },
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
    User_ID: "USR_05",
    Name: "Shashidhar Patil (Facility Manager)",
    Email: "facility.manager@kletech.ac.in",
    Password: "FM@kletech2026",
    Department_ID: "DEPT_CENTRAL",
    Role_ID: "R_FM"
  },
  // Head of Construction & Maintenance (C&M Head) - Centralized Facilities Executive Purview
  {
    User_ID: "USR_15",
    Name: "Er. B. R. Patil (Head, Construction & Maintenance)",
    Email: "cm.head@kletech.ac.in",
    Password: "CM@kletech2026",
    Department_ID: "DEPT_CM",
    Role_ID: "R_CM",
    isCMHead: true,
    title: "Head of Construction & Maintenance (C&M)",
    scope: "Centralised Campus Facilities (Auditoriums & Central Halls)"
  },
  // Civil Engineering HOD - Department Facilities Purview ONLY
  {
    User_ID: "USR_12",
    Name: "Dr. S. S. Quadri (HOD Civil Engineering)",
    Email: "hod.civil@kletech.ac.in",
    Password: "HOD@kletech2026",
    Department_ID: "DEPT_CV",
    Role_ID: "R_HOD",
    isCMHead: false,
    deptVenue: "Civil Seminar Hall",
    deptVenues: ["Civil Seminar Hall", "Civil CAD & Structural Lab"]
  },
  // Department-specific HODs
  {
    User_ID: "USR_06",
    Name: "Dr. S. V. Patil (HOD CSE)",
    Email: "hod.cse@kletech.ac.in",
    Password: "HOD@kletech2026",
    Department_ID: "DEPT_CSE",
    Role_ID: "R_HOD",
    isCMHead: false,
    deptVenue: "CSE Seminar Hall",
    deptVenues: ["CSE Seminar Hall"]
  },
  {
    User_ID: "USR_10",
    Name: "Dr. Uma Mudenagudi (HOD E&C)",
    Email: "hod.ec@kletech.ac.in",
    Password: "HOD@kletech2026",
    Department_ID: "DEPT_EC",
    Role_ID: "R_HOD",
    isCMHead: false,
    deptVenue: "New E&C Seminar Hall",
    deptVenues: ["New E&C Seminar Hall"]
  },
  {
    User_ID: "USR_11",
    Name: "Dr. Ramesh S (HOD Biotechnology)",
    Email: "hod.bt@kletech.ac.in",
    Password: "HOD@kletech2026",
    Department_ID: "DEPT_BT",
    Role_ID: "R_HOD",
    isCMHead: false,
    deptVenue: "BT Seminar Hall",
    deptVenues: ["BT Seminar Hall"]
  },
  // InfoCell Department Head
  {
    User_ID: "USR_07",
    Name: "Prof. Raghavendra Rao (InfoCell Department Head)",
    Email: "infocell@kletech.ac.in",
    Password: "AV@kletech2026",
    Department_ID: "DEPT_ITCELL",
    Role_ID: "R_AV"
  },
  // Authorized Faculty Members (Academic Priority)
  {
    User_ID: "USR_20",
    Name: "Prof. Anitha Naragund (Faculty CSE)",
    Email: "faculty@kletech.ac.in",
    Password: "FAC@kletech2026",
    Department_ID: "DEPT_CSE",
    Role_ID: "R_FACULTY",
    designation: "Associate Professor, Department of CSE"
  },
  {
    User_ID: "USR_21",
    Name: "Dr. Chetan Balaji (Faculty E&C)",
    Email: "chetan.b@kletech.ac.in",
    Password: "FAC@kletech2026",
    Department_ID: "DEPT_EC",
    Role_ID: "R_FACULTY",
    designation: "Professor, Department of E&C"
  }
];

// ==========================================
// 4. FACILITY ENTITY
// ==========================================
const OFFICIAL_FACILITIES = [
  // --- Centralised Facilities (Reviewed by FM, Sanctioned by Civil HOD / C&M Head) ---
  {
    Facility_ID: "FAC_01",
    Facility_Name: "KLE Tech Auditorium",
    Capacity: 485,
    Category: "Auditorium",
    Is_Centralized: true,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_CENTRAL",
    Infocell_ID: "USR_07",
    id: "FAC_01",
    name: "KLE Tech Auditorium",
    type: "Centralised",
    capacity: 485,
    department: "Central Campus"
  },
  {
    Facility_ID: "FAC_03",
    Facility_Name: "Architecture Seminar Hall",
    Capacity: 167,
    Category: "Seminar Hall",
    Is_Centralized: true,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_ARCH",
    Infocell_ID: "USR_07",
    id: "FAC_03",
    name: "Architecture Seminar Hall",
    type: "Centralised",
    capacity: 167,
    department: "Architecture"
  },
  {
    Facility_ID: "FAC_04",
    Facility_Name: "SMSR Seminar Hall",
    Capacity: 150,
    Category: "Seminar Hall",
    Is_Centralized: true,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_SMSR",
    Infocell_ID: "USR_07",
    id: "FAC_04",
    name: "SMSR Seminar Hall",
    type: "Centralised",
    capacity: 150,
    department: "School of Management Studies & Research"
  },
  {
    Facility_ID: "FAC_05",
    Facility_Name: "Mechanical Seminar Hall",
    Capacity: 120,
    Category: "Seminar Hall",
    Is_Centralized: true,
    Manager_ID: "USR_05",
    Department_ID: "DEPT_ME",
    Infocell_ID: "USR_07",
    id: "FAC_05",
    name: "Mechanical Seminar Hall",
    type: "Centralised",
    capacity: 120,
    department: "Mechanical Engineering"
  },

  // --- Departmental Facilities (Single-tier approval by respective HODs) ---
  {
    Facility_ID: "FAC_07",
    Facility_Name: "Civil Seminar Hall",
    Capacity: 80,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_12",
    Department_ID: "DEPT_CV",
    Infocell_ID: "USR_07",
    id: "FAC_07",
    name: "Civil Seminar Hall",
    type: "Departmental",
    capacity: 80,
    department: "Civil Engineering"
  },
  {
    Facility_ID: "FAC_09",
    Facility_Name: "Civil CAD & Structural Lab",
    Capacity: 60,
    Category: "Laboratory",
    Is_Centralized: false,
    Manager_ID: "USR_12",
    Department_ID: "DEPT_CV",
    Infocell_ID: "USR_07",
    id: "FAC_09",
    name: "Civil CAD & Structural Lab",
    type: "Departmental",
    capacity: 60,
    department: "Civil Engineering"
  },
  {
    Facility_ID: "FAC_08",
    Facility_Name: "CSE Seminar Hall",
    Capacity: 180,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_06",
    Department_ID: "DEPT_CSE",
    Infocell_ID: "USR_07",
    id: "FAC_08",
    name: "CSE Seminar Hall",
    type: "Departmental",
    capacity: 180,
    department: "Computer Science & Engineering"
  },
  {
    Facility_ID: "FAC_02",
    Facility_Name: "New E&C Seminar Hall",
    Capacity: 220,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_10",
    Department_ID: "DEPT_EC",
    Infocell_ID: "USR_07",
    id: "FAC_02",
    name: "New E&C Seminar Hall",
    type: "Departmental",
    capacity: 220,
    department: "Electronics & Communication"
  },
  {
    Facility_ID: "FAC_06",
    Facility_Name: "BT Seminar Hall",
    Capacity: 100,
    Category: "Seminar Hall",
    Is_Centralized: false,
    Manager_ID: "USR_11",
    Department_ID: "DEPT_BT",
    Infocell_ID: "USR_07",
    id: "FAC_06",
    name: "BT Seminar Hall",
    type: "Departmental",
    capacity: 100,
    department: "Biotechnology"
  }
];

const OFFICIAL_VENUES = OFFICIAL_FACILITIES;

// ==========================================
// 5. BOOKING_REQUEST ENTITY (INITIAL SEED DATA)
// ==========================================
const OFFICIAL_BOOKING_REQUESTS = [
  // 1. Pending Centralised: Awaiting Facility Manager Review
  {
    Request_ID: "REQ-201",
    Booking_Date: "2026-11-28",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "Google Developer Student Clubs (GDSC) Hackathon 2026",
    Status: "Under Review",
    Submitted_At: "2026-11-24 09:30:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_01",
    id: "REQ-201",
    eventName: "GDSC 24-Hour AI Hackathon Opening",
    requesterName: "Udayshankar (Student Coordinator)",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    date: "2026-11-28",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 420,
    purpose: "Inauguration keynote and team hacking setup.",
    status: "Under Review",
    currentStage: "Pending Facility Manager Review",
    remarks: "Requires auditorium audio-visual support and livestream kit."
  },

  // 2. Forwarded Centralised: Awaiting Civil HOD (C&M Head) Sanction
  {
    Request_ID: "REQ-202",
    Booking_Date: "2026-11-29",
    Start_Time: "10:00",
    End_Time: "14:00",
    Purpose: "IEEE International Conference on Embedded Edge Intelligence",
    Status: "Pending C&M Head",
    Submitted_At: "2026-11-23 11:15:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_01",
    id: "REQ-202",
    eventName: "IEEE International Conference on Embedded Edge",
    requesterName: "Udayshankar (Student Coordinator)",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    date: "2026-11-29",
    startTime: "10:00",
    endTime: "14:00",
    timeDisplay: "10:00 AM - 02:00 PM",
    timeSlot: "10:00 AM - 02:00 PM",
    attendees: 460,
    purpose: "Plenary sessions, international speaker keynotes, and IEEE publication awards.",
    status: "Pending C&M Head",
    currentStage: "Pending C&M Head Final Approval",
    remarks: "Approved by Facility Manager; forwarded to Civil HOD (C&M Head)."
  },

  // 3. Pending Civil Departmental: Awaiting Civil HOD Academic Approval
  {
    Request_ID: "REQ-203",
    Booking_Date: "2026-11-27",
    Start_Time: "14:00",
    End_Time: "17:00",
    Purpose: "National Concrete Tech & Structural Mechanics Workshop",
    Status: "Under Review",
    Submitted_At: "2026-11-24 10:00:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_07",
    id: "REQ-203",
    eventName: "National Concrete Tech & Structural Mechanics",
    requesterName: "Civil Student Forum",
    facilityName: "Civil Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-27",
    startTime: "14:00",
    endTime: "17:00",
    timeDisplay: "02:00 PM - 05:00 PM",
    timeSlot: "02:00 PM - 05:00 PM",
    attendees: 75,
    purpose: "Hands-on analysis of seismic structural reinforcements.",
    status: "Under Review",
    currentStage: "Pending HOD Approval",
    remarks: "Pending HOD Civil academic sign-off."
  },

  // 4. Pending CSE Departmental: Awaiting CSE HOD Academic Approval
  {
    Request_ID: "REQ-204",
    Booking_Date: "2026-11-26",
    Start_Time: "09:30",
    End_Time: "12:30",
    Purpose: "Deep Learning & Transformer Architectures Seminar",
    Status: "Under Review",
    Submitted_At: "2026-11-24 10:30:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_08",
    id: "REQ-204",
    eventName: "Deep Learning & Transformer Architectures",
    requesterName: "Udayshankar (Student Coordinator)",
    facilityName: "CSE Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-26",
    startTime: "09:30",
    endTime: "12:30",
    timeDisplay: "09:30 AM - 12:30 PM",
    timeSlot: "09:30 AM - 12:30 PM",
    attendees: 160,
    purpose: "Technical guest talk on generative models and fine-tuning pipelines.",
    status: "Under Review",
    currentStage: "Pending HOD Approval",
    remarks: "Pending HOD CSE approval."
  },

  // 5. Pending E&C Departmental: Awaiting E&C HOD Academic Approval
  {
    Request_ID: "REQ-205",
    Booking_Date: "2026-11-30",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "Robotics & Microcontroller Interfacing Hands-on Expo",
    Status: "Under Review",
    Submitted_At: "2026-11-24 11:00:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_02",
    id: "REQ-205",
    eventName: "Robotics & Microcontroller Interfacing Expo",
    requesterName: "Robotics Student Club",
    facilityName: "New E&C Seminar Hall",
    facilityType: "Departmental",
    date: "2026-11-30",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 190,
    purpose: "Live demonstration of autonomous bot navigation and edge sensors.",
    status: "Under Review",
    currentStage: "Pending HOD Approval",
    remarks: "Pending HOD E&C sign-off."
  },

  // 6. Confirmed Centralised: Ready for InfoCell AV Setup
  {
    Request_ID: "REQ-101",
    Booking_Date: "2026-11-25",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "Annual Alumni Convention & Excellence Awards",
    Status: "Confirmed",
    Submitted_At: "2026-11-01 10:30:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_01",
    id: "REQ-101",
    eventName: "Annual Alumni Convention & Excellence Awards",
    requesterName: "Dr. Registrar Office",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    date: "2026-11-25",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 450,
    purpose: "Official annual alumni felicitation and keynote addresses.",
    status: "Confirmed",
    currentStage: "Booking Confirmed - Awaiting AV Clearance",
    remarks: "Sanctioned by C&M Head (Civil HOD); forwarded to InfoCell for AV clearance."
  },

  // 7. Confirmed & AV Cleared Event
  {
    Request_ID: "REQ-102",
    Booking_Date: "2026-12-02",
    Start_Time: "17:30",
    End_Time: "20:30",
    Purpose: "University Foundation Day Cultural Evening",
    Status: "AV Notified",
    Submitted_At: "2026-11-03 14:15:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_01",
    id: "REQ-102",
    eventName: "University Foundation Day Cultural Evening",
    requesterName: "Cultural Activity Committee",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    date: "2026-12-02",
    startTime: "17:30",
    endTime: "20:30",
    timeDisplay: "05:30 PM - 08:30 PM",
    timeSlot: "05:30 PM - 08:30 PM",
    attendees: 480,
    purpose: "Musical performance, classical dance and student cultural showcase.",
    status: "AV Notified",
    currentStage: "AV Clearance Granted & Support Dispatched",
    remarks: "Sanctioned by C&M Head; InfoCell sound engineer and live kit assigned."
  },

  // 8. Confirmed Departmental (BT)
  {
    Request_ID: "REQ-104",
    Booking_Date: "2026-12-01",
    Start_Time: "09:00",
    End_Time: "13:00",
    Purpose: "FDP on Bio-Process & Industrial Biotechnology",
    Status: "Confirmed",
    Submitted_At: "2026-11-06 11:00:00",
    User_ID: "USR_01",
    Facility_ID: "FAC_06",
    id: "REQ-104",
    eventName: "FDP on Bio-Process & Industrial Biotechnology",
    requesterName: "Biotech Faculty Association",
    facilityName: "BT Seminar Hall",
    facilityType: "Departmental",
    date: "2026-12-01",
    startTime: "09:00",
    endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 90,
    purpose: "Faculty Development Program on advanced bio-processing techniques.",
    status: "Confirmed",
    currentStage: "Academic Approval Granted by BT HOD",
    remarks: "Approved by Dr. Ramesh S (HOD BT)"
  },

  // 9. Confirmed Faculty Academic Requisition (CSE FDP)
  {
    Request_ID: "REQ-105",
    Booking_Date: "2026-12-05",
    Start_Time: "10:00",
    End_Time: "16:00",
    Purpose: "AICTE-ATAL 2-Week FDP on Deep Learning & Edge AI",
    Status: "Confirmed",
    Submitted_At: "2026-11-20 11:30:00",
    User_ID: "USR_20",
    Facility_ID: "FAC_08",
    id: "REQ-105",
    eventName: "AICTE-ATAL 2-Week FDP on Deep Learning & Edge AI",
    requesterName: "Prof. Anitha Naragund (Faculty CSE)",
    facilityName: "CSE Seminar Hall",
    facilityType: "Departmental",
    date: "2026-12-05",
    startTime: "10:00",
    endTime: "16:00",
    timeDisplay: "10:00 AM - 04:00 PM",
    timeSlot: "10:00 AM - 04:00 PM",
    attendees: 110,
    purpose: "AICTE-ATAL Sponsored Two-Week Faculty Development Program on Deep Learning Architectures.",
    academicType: "FDP (Faculty Development Program)",
    fundingAgency: "AICTE-ATAL Sponsored",
    avRequirements: "4K Projector / LED Wall, Cordless & Collar Mics, Dedicated Gigabit LAN",
    isFaculty: true,
    priority: "Academic (High Priority)",
    status: "Confirmed",
    currentStage: "Sanctioned & AV Clearance Granted",
    remarks: "Academic sanction granted by Dr. S. V. Patil (HOD CSE); InfoCell AV notified."
  }
];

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
    Approver_ID: "USR_12",
    User_ID: "USR_12",
    Approval_Date_Time: "2026-11-02 11:30:00"
  },
  {
    Approval_ID: "APP_102",
    Review_Date_Time: "2026-11-04 15:45:00",
    Decision: "Approved",
    Request_ID: "REQ-102",
    Approver_ID: "USR_12",
    User_ID: "USR_12",
    Approval_Date_Time: "2026-11-04 15:45:00"
  }
];

// ==========================================
// STORAGE MANAGEMENT FUNCTIONS (v7)
// ==========================================
const STORAGE_PREFIX = "fms_v7_";

function getStoredRoles() {
  localStorage.setItem(STORAGE_PREFIX + 'roles', JSON.stringify(OFFICIAL_ROLES));
  return OFFICIAL_ROLES;
}

function getStoredUsers() {
  localStorage.setItem(STORAGE_PREFIX + 'users', JSON.stringify(OFFICIAL_USERS));
  return OFFICIAL_USERS;
}

function getStoredFacilities() {
  localStorage.setItem(STORAGE_PREFIX + 'facilities', JSON.stringify(OFFICIAL_FACILITIES));
  localStorage.setItem('fms_facilities_v7', JSON.stringify(OFFICIAL_FACILITIES));
  localStorage.setItem('fms_venues_v4', JSON.stringify(OFFICIAL_FACILITIES));
  return OFFICIAL_FACILITIES;
}

// Global alias matching ER entity & legacy terminology
function getStoredVenues() {
  return getStoredFacilities();
}

function getStoredRequests() {
  const key = STORAGE_PREFIX + 'requests';
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(OFFICIAL_SEED_REQUESTS));
    return OFFICIAL_SEED_REQUESTS;
  }
  try {
    const parsed = JSON.parse(stored);
    return parsed.map(r => {
      if (!r.timeDisplay) {
        r.timeDisplay = `${minutesToDisplayTime(timeStringToMinutes(r.Start_Time || r.startTime))} - ${minutesToDisplayTime(timeStringToMinutes(r.End_Time || r.endTime))}`;
      }
      if (!r.timeSlot) {
        r.timeSlot = r.timeDisplay;
      }
      return r;
    });
  } catch (e) {
    localStorage.setItem(key, JSON.stringify(OFFICIAL_SEED_REQUESTS));
    return OFFICIAL_SEED_REQUESTS;
  }
}

function saveStoredRequests(requests) {
  const key = STORAGE_PREFIX + 'requests';
  localStorage.setItem(key, JSON.stringify(requests));
  localStorage.setItem('fms_requests_v5', JSON.stringify(requests));
  recordApprovalAudit(requests);
  pushSyncToServer(requests, getStoredApprovals());
}

// --- OPTIONAL MULTI-LAPTOP REAL-TIME SYNC ENGINE ---
function pushSyncToServer(requests, approvals) {
  try {
    fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requests, approvals, timestamp: Date.now() })
    }).catch(() => {});
  } catch(e) {}
}

async function pullSyncFromServer() {
  try {
    const res = await fetch('/api/sync');
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.requests && Array.isArray(data.requests) && data.requests.length > 0) {
      const currentReqs = localStorage.getItem(STORAGE_PREFIX + 'requests');
      if (JSON.stringify(data.requests) !== currentReqs) {
        localStorage.setItem(STORAGE_PREFIX + 'requests', JSON.stringify(data.requests));
        if (data.approvals) {
          localStorage.setItem(STORAGE_PREFIX + 'approvals', JSON.stringify(data.approvals));
        }
        window.dispatchEvent(new Event('storage'));
      }
    }
  } catch(e) {}
}

// Background sync poll every 2.5 seconds when running on network
if (typeof window !== 'undefined') {
  setInterval(pullSyncFromServer, 2500);
  window.addEventListener('focus', pullSyncFromServer);
  pullSyncFromServer();
}

function getStoredApprovals() {
  const key = STORAGE_PREFIX + 'approvals';
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(OFFICIAL_APPROVALS));
    return OFFICIAL_APPROVALS;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return OFFICIAL_APPROVALS;
  }
}

function saveStoredApprovals(approvals) {
  localStorage.setItem(STORAGE_PREFIX + 'approvals', JSON.stringify(approvals));
  pushSyncToServer(getStoredRequests(), approvals);
}

function recordApprovalAudit(requests) {
  const approvals = getStoredApprovals();
  let modified = false;

  requests.forEach(r => {
    const trackStatuses = ["Confirmed", "Pending C&M Head", "Rejected", "AV Notified"];
    if (trackStatuses.includes(r.status || r.Status)) {
      const curStatus = r.status || r.Status;
      const reqId = r.id || r.Request_ID;
      const existing = approvals.find(a => a.Request_ID === reqId && a.Decision === curStatus);
      if (!existing) {
        let approverId = "USR_15"; // C&M Head (Centralized)
        if (curStatus === "Pending C&M Head") approverId = "USR_05"; // Facility Manager
        else if (curStatus === "AV Notified") approverId = "USR_07"; // InfoCell Head
        else if (r.facilityType === "Departmental") {
          if ((r.facilityName || '').includes("Civil")) approverId = "USR_12"; // Civil HOD
          else if ((r.facilityName || '').includes("CSE")) approverId = "USR_06"; // CSE HOD
          else if ((r.facilityName || '').includes("E&C")) approverId = "USR_10"; // E&C HOD
          else if ((r.facilityName || '').includes("BT")) approverId = "USR_11"; // BT HOD
        }
        const ts = new Date().toISOString().replace('T', ' ').substring(0, 19);
        approvals.push({
          Approval_ID: `APP_${Date.now().toString().slice(-4)}_${Math.floor(Math.random() * 100)}`,
          Review_Date_Time: ts,
          Decision: curStatus,
          Request_ID: reqId,
          Approver_ID: approverId,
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

// ==========================================
// TIME & INTERVAL HELPER UTILITIES (Supports 24h & 12h AM/PM)
// ==========================================
function timeStringToMinutes(timeStr) {
  if (!timeStr) return 0;
  const str = timeStr.toString().trim().toUpperCase();
  const isPM = str.includes("PM");
  const isAM = str.includes("AM");
  const cleanStr = str.replace(/[AP]M/, "").trim();
  const parts = cleanStr.split(":");
  let hours = parseInt(parts[0], 10) || 0;
  const minutes = parseInt(parts[1], 10) || 0;
  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

function minutesToDisplayTime(totalMinutes) {
  let hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const formattedHours = hours < 10 ? '0' + hours : hours;
  const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
  return `${formattedHours}:${formattedMinutes} ${ampm}`;
}

// DSA Engine: Interval Overlap Detection max(S1, S2) < min(E1, E2)
function checkIntervalOverlap(startA, endA, startB, endB) {
  const sA = timeStringToMinutes(startA);
  const eA = timeStringToMinutes(endA);
  const sB = timeStringToMinutes(startB);
  const eB = timeStringToMinutes(endB);
  return Math.max(sA, sB) < Math.min(eA, eB);
}

// ==========================================
// HOD ROSTER & JURISDICTION HELPERS
// ==========================================
function getHODInfoByEmail(email) {
  const user = OFFICIAL_USERS.find(u => u.Email === email && u.Role_ID === 'R_HOD');
  if (!user) return null;
  const dept = OFFICIAL_DEPARTMENTS.find(d => d.Department_ID === user.Department_ID);
  return {
    name: user.Name,
    email: user.Email,
    deptId: user.Department_ID,
    dept: dept ? dept.Department_Name : user.Department_ID,
    venue: user.deptVenue || null,
    deptVenues: user.deptVenues || (user.deptVenue ? [user.deptVenue] : []),
    isCMHead: Boolean(user.isCMHead)
  };
}

function getAllHODs() {
  return OFFICIAL_USERS.filter(u => u.Role_ID === 'R_HOD').map(u => {
    const dept = OFFICIAL_DEPARTMENTS.find(d => d.Department_ID === u.Department_ID);
    return {
      name: u.Name,
      email: u.Email,
      deptId: u.Department_ID,
      dept: dept ? dept.Department_Name : u.Department_ID,
      venue: u.deptVenue || null,
      deptVenues: u.deptVenues || (u.deptVenue ? [u.deptVenue] : []),
      isCMHead: Boolean(u.isCMHead)
    };
  });
}

function getCMHeadInfo() {
  const user = OFFICIAL_USERS.find(u => u.Role_ID === 'R_CM');
  return {
    name: user ? user.Name : "Er. B. R. Patil (Head, Construction & Maintenance)",
    email: user ? user.Email : "cm.head@kletech.ac.in",
    role: "cm",
    title: "Head of Construction & Maintenance (C&M Head)",
    dept: "Construction & Maintenance (Estates)",
    scope: "Centralised Campus Facilities (Executive Sanction)"
  };
}

// Initialize on script load
getStoredRoles();
getStoredUsers();
getStoredFacilities();
getStoredRequests();
getStoredApprovals();
