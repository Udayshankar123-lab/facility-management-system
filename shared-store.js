// ==============================================================================
// KLE TECHNOLOGICAL UNIVERSITY - CAMPUS FACILITY SCHEDULING & COORDINATION
// SHARED DATA ENGINE, SUPABASE API CLIENT, DSA INTERVAL ENGINE & NOTIFICATION HUB
// Aligned with Supabase Cloud PostgreSQL 6-Entity Relational Schema (FR1-FR13)
// ==============================================================================

const STORAGE_PREFIX = "fms_v8_";

// ==========================================
// 1. ROLE ENTITY
// ==========================================
const OFFICIAL_ROLES = [
  { Role_ID: "R_SC",      Role_Name: "Student Coordinator" },
  { Role_ID: "R_FACULTY", Role_Name: "Authorized Faculty / Staff" },
  { Role_ID: "R_FM",      Role_Name: "Facility Manager" },
  { Role_ID: "R_HOD",     Role_Name: "Head of Department" },
  { Role_ID: "R_CM",      Role_Name: "Head of Construction & Maintenance (C&M Head)" },
  { Role_ID: "R_AV",      Role_Name: "InfoCell Coordinator (Auditorium AV)" }
];

// ==========================================
// 2. DEPARTMENT ENTITY (All 11 Academic Departments + Central Admin Units)
// ==========================================
const OFFICIAL_DEPARTMENTS = [
  { Department_ID: "DEPT_CSE",     Department_Name: "Computer Science & Engineering",                shortCode: "CSE",      ownsFacility: false, isAcademic: true,  approvalMode: "NONE" },
  { Department_ID: "DEPT_CSAI",    Department_Name: "Computer Science & Engineering (AI)",           shortCode: "CS(AI)",   ownsFacility: false, isAcademic: true,  approvalMode: "NONE" },
  { Department_ID: "DEPT_EC",      Department_Name: "Electronics & Communication Engineering",       shortCode: "EC",       ownsFacility: true,  isAcademic: true,  approvalMode: "HOD" },
  { Department_ID: "DEPT_EEE",     Department_Name: "Electrical & Electronics Engineering",          shortCode: "EEE",      ownsFacility: false, isAcademic: true,  approvalMode: "NONE" },
  { Department_ID: "DEPT_EC_VLSI", Department_Name: "Electronics & Communication (VLSI)",            shortCode: "EC(VLSI)", ownsFacility: false, isAcademic: true,  approvalMode: "NONE" },
  { Department_ID: "DEPT_ME",      Department_Name: "Mechanical Engineering",                        shortCode: "MECH",     ownsFacility: false, isAcademic: true,  approvalMode: "CENTRALISED_AV_HOST" },
  { Department_ID: "DEPT_CV",      Department_Name: "Civil Engineering",                             shortCode: "CIVIL",    ownsFacility: true,  isAcademic: true,  approvalMode: "HOD" },
  { Department_ID: "DEPT_AR",      Department_Name: "Automation and Robotics",                       shortCode: "A&R",      ownsFacility: false, isAcademic: true,  approvalMode: "NONE" },
  { Department_ID: "DEPT_ARCH",    Department_Name: "Architecture",                                  shortCode: "ARCH",     ownsFacility: false, isAcademic: true,  approvalMode: "CENTRALISED_AV_HOST" },
  { Department_ID: "DEPT_BT",      Department_Name: "Biotechnology",                                 shortCode: "BT",       ownsFacility: true,  isAcademic: true,  approvalMode: "HOD" },
  { Department_ID: "DEPT_SMSR",    Department_Name: "School of Management Studies & Research (SMSR)", shortCode: "SMSR",    ownsFacility: false, isAcademic: true,  approvalMode: "CENTRALISED_AV_HOST" },
  { Department_ID: "DEPT_CM",      Department_Name: "C&M Cell",                                       shortCode: "C&M",      ownsFacility: true,  isAcademic: false, approvalMode: "CM_SANCTION" },
  { Department_ID: "DEPT_ITCELL",  Department_Name: "InfoCell & Audio-Visual Support",               shortCode: "INFOCELL", ownsFacility: false, isAcademic: false, approvalMode: "AUDITORIUM_AV" },
  { Department_ID: "DEPT_PLACEMENT",Department_Name: "Placement Cell",                                shortCode: "PLACEMENT",ownsFacility: false, isAcademic: true,  approvalMode: "NONE", isPriorityDept: true },
  { Department_ID: "DEPT_OTHER",   Department_Name: "Other",                                          shortCode: "OTHER",    ownsFacility: false, isAcademic: true,  approvalMode: "NONE" }
];

// ==========================================
// 3. USER ENTITY (Offline Fallback Mirror of Supabase Users Table)
// ==========================================
const OFFICIAL_USERS = [
  // --- 11 DEPARTMENT STUDENT COORDINATORS (ROLE: R_USER) ---
  { User_ID: "USR_SC_01", Name: "Anand Meti (SC - CSE)",              Email: "sc@kletech.ac.in",        Password: "SC@kletech2026", Department_ID: "DEPT_CSE",     Role_ID: "R_USER" },
  { User_ID: "USR_SC_02", Name: "Uday Kulkarni (SC - CS AI)",         Email: "sc.csai@kletech.ac.in",   Password: "SC@kletech2026", Department_ID: "DEPT_CSAI",    Role_ID: "R_USER" },
  { User_ID: "USR_SC_03", Name: "Gireesh (SC - EC)",                  Email: "sc.ec@kletech.ac.in",     Password: "SC@kletech2026", Department_ID: "DEPT_EC",      Role_ID: "R_USER" },
  { User_ID: "USR_SC_04", Name: "Shweta Dolli (SC - EEE)",            Email: "sc.eee@kletech.ac.in",    Password: "SC@kletech2026", Department_ID: "DEPT_EEE",     Role_ID: "R_USER" },
  { User_ID: "USR_SC_05", Name: "Vishwanath (SC - VLSI)",             Email: "sc.vlsi@kletech.ac.in",   Password: "SC@kletech2026", Department_ID: "DEPT_EC_VLSI", Role_ID: "R_USER" },
  { User_ID: "USR_SC_06", Name: "Dr. Gururaj Fatehpur (SC - Mech)",   Email: "sc.mech@kletech.ac.in",   Password: "SC@kletech2026", Department_ID: "DEPT_ME",      Role_ID: "R_USER" },
  { User_ID: "USR_SC_07", Name: "Mr. Girish Karikatti (SC - A&R)",    Email: "sc.ar@kletech.ac.in",     Password: "SC@kletech2026", Department_ID: "DEPT_AR",      Role_ID: "R_USER" },
  { User_ID: "USR_SC_08", Name: "Vinayak (SC - Civil)",               Email: "sc.civil@kletech.ac.in",  Password: "SC@kletech2026", Department_ID: "DEPT_CV",      Role_ID: "R_USER" },
  { User_ID: "USR_SC_09", Name: "Ar. Kalpesh Kumar Patil (SC - Arch)",Email: "sc.arch@kletech.ac.in",  Password: "SC@kletech2026", Department_ID: "DEPT_ARCH",    Role_ID: "R_USER" },
  { User_ID: "USR_SC_10", Name: "Dr. Deepak Yarguppi (SC - BT)",      Email: "sc.bt@kletech.ac.in",     Password: "SC@kletech2026", Department_ID: "DEPT_BT",      Role_ID: "R_USER" },
  { User_ID: "USR_SC_11", Name: "Dr. Manjunath BR (SC - SMSR)",       Email: "sc.smsr@kletech.ac.in",   Password: "SC@kletech2026", Department_ID: "DEPT_SMSR",    Role_ID: "R_USER" },

  // --- 11 DEPARTMENT HEADS OF DEPARTMENT (ROLE: R_HOD) ---
  { User_ID: "USR_HOD_01", Name: "Dr. Vijay Lakshmi M (HOD CSE)",      Email: "hod.cse@kletech.ac.in",   Password: "HOD@kletech2026", Department_ID: "DEPT_CSE",     Role_ID: "R_HOD", deptVenue: null, deptVenues: [] },
  { User_ID: "USR_HOD_02", Name: "Dr. Narayan DG (HOD CSAI)",          Email: "hod.csai@kletech.ac.in",  Password: "HOD@kletech2026", Department_ID: "DEPT_CSAI",    Role_ID: "R_HOD", deptVenue: null, deptVenues: [] },
  { User_ID: "USR_HOD_03", Name: "Dr. Suneeta V Budihal (HOD EC)",     Email: "hod.ec@kletech.ac.in",    Password: "HOD@kletech2026", Department_ID: "DEPT_EC",      Role_ID: "R_HOD", deptVenue: "New E&C Seminar Hall", deptVenues: ["New E&C Seminar Hall"] },
  { User_ID: "USR_HOD_04", Name: "Dr. Saroja Siddamal (HOD EEE)",       Email: "hod.eee@kletech.ac.in",   Password: "HOD@kletech2026", Department_ID: "DEPT_EEE",     Role_ID: "R_HOD", deptVenue: null, deptVenues: [] },
  { User_ID: "USR_HOD_05", Name: "Dr. Sujata Kotbagi (HOD VLSI)",       Email: "hod.vlsi@kletech.ac.in",  Password: "HOD@kletech2026", Department_ID: "DEPT_EC_VLSI", Role_ID: "R_HOD", deptVenue: null, deptVenues: [] },
  { User_ID: "USR_HOD_06", Name: "Dr. G U Raju (HOD Mechanical)",       Email: "hod.mech@kletech.ac.in",  Password: "HOD@kletech2026", Department_ID: "DEPT_ME",      Role_ID: "R_HOD", isCentralHostAVOnly: true, deptVenue: "Mechanical Seminar Hall", deptVenues: ["Mechanical Seminar Hall"] },
  { User_ID: "USR_HOD_07", Name: "Dr. Vinay Kulkarni (HOD A&R)",        Email: "hod.ar@kletech.ac.in",    Password: "HOD@kletech2026", Department_ID: "DEPT_AR",      Role_ID: "R_HOD", deptVenue: null, deptVenues: [] },
  { User_ID: "USR_HOD_08", Name: "Dr. Gurunath Kampli (HOD Civil)",     Email: "hod.civil@kletech.ac.in", Password: "HOD@kletech2026", Department_ID: "DEPT_CV",      Role_ID: "R_HOD", deptVenue: "Civil Seminar Hall", deptVenues: ["Civil Seminar Hall"] },
  { User_ID: "USR_HOD_09", Name: "Dr. Vinaya R. Hiremat (HOD Arch)",    Email: "hod.arch@kletech.ac.in",  Password: "HOD@kletech2026", Department_ID: "DEPT_ARCH",    Role_ID: "R_HOD", isCentralHostAVOnly: true, deptVenue: "Architecture Seminar Hall", deptVenues: ["Architecture Seminar Hall"] },
  { User_ID: "USR_HOD_10", Name: "Dr. Basavraj Hungund (HOD BT)",       Email: "hod.bt@kletech.ac.in",    Password: "HOD@kletech2026", Department_ID: "DEPT_BT",      Role_ID: "R_HOD", deptVenue: "BT Seminar Hall", deptVenues: ["BT Seminar Hall"] },
  { User_ID: "USR_HOD_11", Name: "Dr. Malingesh R Sollapur (HOD SMSR)", Email: "hod.smsr@kletech.ac.in",  Password: "HOD@kletech2026", Department_ID: "DEPT_SMSR",    Role_ID: "R_HOD", isCentralHostAVOnly: true, deptVenue: "SMSR Seminar Hall", deptVenues: ["SMSR Seminar Hall"] },

  // --- CENTRAL CAMPUS ADMINISTRATORS (FACILITY MANAGER & HEADS) ---
  { User_ID: "USR_FM_01",  Name: "Shashidhar Patil (Facility Manager)", Email: "facility.manager@kletech.ac.in", Password: "FM@kletech2026", Department_ID: "DEPT_CM", Role_ID: "R_FM" },
  { User_ID: "USR_CM_01",  Name: "Er. B. R. Patil (Head, Construction & Maintenance)", Email: "cm.head@kletech.ac.in", Password: "CM@kletech2026", Department_ID: "DEPT_CM", Role_ID: "R_HOD", isCMHead: true },
  { User_ID: "USR_AV_01",  Name: "Prof. Raghavendra Rao (InfoCell Coordinator)", Email: "infocell@kletech.ac.in", Password: "AV@kletech2026", Department_ID: "DEPT_ITCELL", Role_ID: "R_HOD" },

  // --- FACULTY & STAFF (ROLE: R_USER) ---
  { User_ID: "USR_FAC_01", Name: "Prof. Anitha Naragund (Faculty CSE)", Email: "faculty@kletech.ac.in", Password: "FAC@kletech2026", Department_ID: "DEPT_CSE", Role_ID: "R_USER", designation: "Associate Professor, CSE" },
  { User_ID: "USR_FAC_02", Name: "Dr. Chetan Balaji (Faculty E&C)", Email: "chetan.b@kletech.ac.in", Password: "FAC@kletech2026", Department_ID: "DEPT_EC", Role_ID: "R_USER", designation: "Professor, E&C" },
  { User_ID: "USR_FAC_03", Name: "Dr. Nalini Iyer (Faculty EEE)", Email: "nalini.eee@kletech.ac.in", Password: "FAC@kletech2026", Department_ID: "DEPT_EEE", Role_ID: "R_USER", designation: "Professor, EEE" },
  { User_ID: "USR_FAC_04", Name: "Dr. Prakash Shastry (Faculty EC-VLSI)", Email: "vlsi.faculty@kletech.ac.in", Password: "FAC@kletech2026", Department_ID: "DEPT_EC_VLSI", Role_ID: "R_USER", designation: "Associate Professor, EC (VLSI)" },
  { User_ID: "USR_FAC_05", Name: "Mr. Kiran Deshpande (Authorised Staff - A&R)", Email: "staff@kletech.ac.in", Password: "FAC@kletech2026", Department_ID: "DEPT_AR", Role_ID: "R_USER", designation: "Authorised Academic Staff, Automation & Robotics" },
  { User_ID: "USR_PLACEMENT_01", Name: "Prof. C. D. Kerure (Placement Officer)", Email: "placement@kletech.ac.in", Password: "PLACE@kletech2026", Department_ID: "DEPT_PLACEMENT", Role_ID: "R_USER", designation: "Head of Training & Placements" }
];

// ==========================================
// 4. FACILITY ENTITY (7 Venues: 4 Centralised + 3 Departmental)
// ==========================================
const OFFICIAL_FACILITIES = [
  { Facility_ID: "FAC_01", Facility_Name: "KLE Tech Auditorium", Capacity: 485, Category: "Auditorium", Is_Centralized: true, Manager_ID: "USR_FM_01", Department_ID: "DEPT_CM", Infocell_ID: "USR_AV_01", avSupportType: "InfoCell Coordinator", id: "FAC_01", name: "KLE Tech Auditorium", type: "Centralised", capacity: 485, department: "C&M Cell", deptShortCode: "C&M" },
  { Facility_ID: "FAC_03", Facility_Name: "Architecture Seminar Hall", Capacity: 167, Category: "Seminar Hall", Is_Centralized: true, Manager_ID: "USR_FM_01", Department_ID: "DEPT_ARCH", Infocell_ID: "USR_HOD_09", avSupportType: "Architecture Department AV", id: "FAC_03", name: "Architecture Seminar Hall", type: "Centralised", capacity: 167, department: "C&M Cell", deptShortCode: "C&M" },
  { Facility_ID: "FAC_04", Facility_Name: "SMSR Seminar Hall", Capacity: 150, Category: "Seminar Hall", Is_Centralized: true, Manager_ID: "USR_FM_01", Department_ID: "DEPT_SMSR", Infocell_ID: "USR_HOD_11", avSupportType: "SMSR Department AV", id: "FAC_04", name: "SMSR Seminar Hall", type: "Centralised", capacity: 150, department: "C&M Cell", deptShortCode: "C&M" },
  { Facility_ID: "FAC_05", Facility_Name: "Mechanical Seminar Hall", Capacity: 120, Category: "Seminar Hall", Is_Centralized: true, Manager_ID: "USR_FM_01", Department_ID: "DEPT_ME", Infocell_ID: "USR_HOD_06", avSupportType: "Mechanical Department AV", id: "FAC_05", name: "Mechanical Seminar Hall", type: "Centralised", capacity: 120, department: "C&M Cell", deptShortCode: "C&M" },
  { Facility_ID: "FAC_07", Facility_Name: "Civil Seminar Hall", Capacity: 80, Category: "Seminar Hall", Is_Centralized: false, Manager_ID: "USR_HOD_08", Department_ID: "DEPT_CV", Infocell_ID: "USR_HOD_08", avSupportType: "Civil Engineering Department AV", id: "FAC_07", name: "Civil Seminar Hall", type: "Departmental", capacity: 80, department: "Civil Engineering", deptShortCode: "CIVIL" },
  { Facility_ID: "FAC_02", Facility_Name: "New E&C Seminar Hall", Capacity: 220, Category: "Seminar Hall", Is_Centralized: false, Manager_ID: "USR_HOD_03", Department_ID: "DEPT_EC", Infocell_ID: "USR_HOD_03", avSupportType: "E&C Department AV", id: "FAC_02", name: "New E&C Seminar Hall", type: "Departmental", capacity: 220, department: "Electronics & Communication Engineering", deptShortCode: "EC" },
  { Facility_ID: "FAC_06", Facility_Name: "BT Seminar Hall", Capacity: 100, Category: "Seminar Hall", Is_Centralized: false, Manager_ID: "USR_HOD_10", Department_ID: "DEPT_BT", Infocell_ID: "USR_HOD_10", avSupportType: "Biotechnology Department AV", id: "FAC_06", name: "BT Seminar Hall", type: "Departmental", capacity: 100, department: "Biotechnology", deptShortCode: "BT" }
];
const OFFICIAL_VENUES = OFFICIAL_FACILITIES;

// ==========================================
// 5. SEED REQUESTS (Fallback when server is unreachable)
// ==========================================
const OFFICIAL_BOOKING_REQUESTS = [
  {
    Request_ID: "REQ-001", id: "REQ-001",
    Booking_Date: "2026-11-28", date: "2026-11-28",
    Start_Time: "09:00", startTime: "09:00",
    End_Time: "13:00", endTime: "13:00",
    timeDisplay: "09:00 AM - 01:00 PM", timeSlot: "09:00 AM - 01:00 PM",
    eventName: "GDSC 24-Hour AI Hackathon Opening", Purpose: "Inauguration keynote and team hacking setup.", purpose: "Inauguration keynote and team hacking setup.",
    attendees: 420, User_ID: "USR_01", requesterName: "GDSC Tech Club (Submitted by SC)", requesterEmail: "sc@kletech.ac.in", requesterRole: "sc",
    requesterDeptId: "DEPT_CSAI", requesterDeptName: "Computer Science & Engineering (AI)",
    Facility_ID: "FAC_01", facilityId: "FAC_01", facilityName: "KLE Tech Auditorium", facilityType: "Centralised", facilityDeptId: "DEPT_CM",
    Status: "Under Review", status: "Under Review",
    currentStage: "Pending Facility Manager Review", forwardedTo: "Facility Manager (Shashidhar Patil)",
    Submitted_At: "25 Nov 2026, 09:30:15 AM", submittedAt: "25 Nov 2026, 09:30:15 AM", submittedAtIso: "2026-11-25T09:30:15", forwardedAt: "25 Nov 2026, 09:30:15 AM",
    avSupportAuthority: "InfoCell Coordinator", avDepartmentId: "DEPT_ITCELL", avStatus: "Awaiting Sanction",
    remarks: "Awaiting Facility Manager review."
  },
  {
    Request_ID: "REQ-002", id: "REQ-002",
    Booking_Date: "2026-11-29", date: "2026-11-29",
    Start_Time: "10:00", startTime: "10:00",
    End_Time: "14:00", endTime: "14:00",
    timeDisplay: "10:00 AM - 02:00 PM", timeSlot: "10:00 AM - 02:00 PM",
    eventName: "IEEE International Conference on Embedded Edge", Purpose: "Plenary keynotes and IEEE publication awards.", purpose: "Plenary sessions and international keynotes.",
    attendees: 460, User_ID: "USR_01", requesterName: "IEEE Student Chapter (Submitted by SC)", requesterEmail: "sc@kletech.ac.in", requesterRole: "sc",
    requesterDeptId: "DEPT_EC_VLSI", requesterDeptName: "Electronics & Communication (VLSI)",
    Facility_ID: "FAC_01", facilityId: "FAC_01", facilityName: "KLE Tech Auditorium", facilityType: "Centralised", facilityDeptId: "DEPT_CM",
    Status: "Pending C&M Head", status: "Pending C&M Head",
    currentStage: "Pending C&M Head Final Approval", forwardedTo: "C&M Head (Er. B. R. Patil)",
    Submitted_At: "25 Nov 2026, 09:45:10 AM", submittedAt: "25 Nov 2026, 09:45:10 AM", submittedAtIso: "2026-11-25T09:45:10", forwardedAt: "25 Nov 2026, 10:12:05 AM", fmReviewedAt: "25 Nov 2026, 10:12:05 AM",
    avSupportAuthority: "InfoCell Coordinator", avDepartmentId: "DEPT_ITCELL", avStatus: "Awaiting Sanction",
    remarks: "Approved by Facility Manager; forwarded to C&M Head (Er. B. R. Patil)."
  },
  {
    Request_ID: "REQ-003", id: "REQ-003",
    Booking_Date: "2026-11-27", date: "2026-11-27",
    Start_Time: "14:00", startTime: "14:00",
    End_Time: "17:00", endTime: "17:00",
    timeDisplay: "02:00 PM - 05:00 PM", timeSlot: "02:00 PM - 05:00 PM",
    eventName: "National Concrete Tech & Structural Mechanics", Purpose: "Seismic structural reinforcement analysis.", purpose: "Hands-on seismic analysis workshop.",
    attendees: 75, User_ID: "USR_01", requesterName: "Civil Student Forum (Submitted by SC)", requesterEmail: "sc@kletech.ac.in", requesterRole: "sc",
    requesterDeptId: "DEPT_CV", requesterDeptName: "Civil Engineering",
    Facility_ID: "FAC_07", facilityId: "FAC_07", facilityName: "Civil Seminar Hall", facilityType: "Departmental", facilityDeptId: "DEPT_CV",
    Status: "Under Review", status: "Under Review",
    currentStage: "Pending HOD Approval (Civil Engineering)", forwardedTo: "Civil Engineering HOD",
    Submitted_At: "25 Nov 2026, 10:00:22 AM", submittedAt: "25 Nov 2026, 10:00:22 AM", submittedAtIso: "2026-11-25T10:00:22", forwardedAt: "25 Nov 2026, 10:00:22 AM",
    avSupportAuthority: "Civil Engineering AV Support", avDepartmentId: "DEPT_CV", avStatus: "Awaiting HOD Approval",
    remarks: "Pending HOD Civil academic sign-off."
  }
];
const OFFICIAL_SEED_REQUESTS = OFFICIAL_BOOKING_REQUESTS;

const OFFICIAL_APPROVALS = [];
const OFFICIAL_NOTIFICATIONS = [];

// ==========================================
// 6. STORAGE READ/WRITE & LIVE SYNC HELPERS
// ==========================================
function getStoredRoles() {
  const s = localStorage.getItem(STORAGE_PREFIX + "roles");
  return s ? JSON.parse(s) : OFFICIAL_ROLES;
}

function getStoredDepartments() {
  const s = localStorage.getItem(STORAGE_PREFIX + "departments");
  if (!s || (!s.includes("supabase") && !s.includes("DEPT_PLACEMENT"))) {
    localStorage.setItem(STORAGE_PREFIX + "departments", JSON.stringify(OFFICIAL_DEPARTMENTS));
    return OFFICIAL_DEPARTMENTS;
  }
  return JSON.parse(s);
}

function getAcademicDepartments() {
  return getStoredDepartments().filter(d => d.isAcademic !== false);
}

function getStoredUsers() {
  const s = localStorage.getItem(STORAGE_PREFIX + "users");
  if (!s || (!s.includes("supabase") && (s.includes("R_SC") || s.includes("R_FACULTY") || s.includes("R_CM") || !s.includes("placement@kletech.ac.in")))) {
    localStorage.setItem(STORAGE_PREFIX + "users", JSON.stringify(OFFICIAL_USERS));
    return OFFICIAL_USERS;
  }
  return JSON.parse(s);
}

function getStoredFacilities() {
  const s = localStorage.getItem(STORAGE_PREFIX + "facilities");
  if (!s || (!s.includes("supabase") && (s.includes("Central Campus Administration") || s.includes("FAC_09") || s.includes("Civil CAD") || !s.includes("C&M Cell")))) {
    localStorage.setItem(STORAGE_PREFIX + "facilities", JSON.stringify(OFFICIAL_FACILITIES));
    return OFFICIAL_FACILITIES;
  }
  return JSON.parse(s);
}

function getStoredVenues() {
  return getStoredFacilities();
}

function getStoredRequests() {
  const key = STORAGE_PREFIX + "requests";
  const stored = localStorage.getItem(key);
  if (!stored) {
    localStorage.setItem(key, JSON.stringify(OFFICIAL_SEED_REQUESTS));
    return OFFICIAL_SEED_REQUESTS;
  }
  try {
    return JSON.parse(stored).map(r => {
      const bDate = r.date || r.Booking_Date || r.booking_date || r.bookingDate || "";
      if (bDate) {
        r.date = bDate;
        r.Booking_Date = bDate;
        r.booking_date = bDate;
        r.bookingDate = bDate;
      }
      if (!r.timeDisplay && (r.startTime || r.Start_Time)) {
        r.timeDisplay = `${minutesToDisplayTime(timeStringToMinutes(r.Start_Time || r.startTime))} - ${minutesToDisplayTime(timeStringToMinutes(r.End_Time || r.endTime))}`;
        r.timeSlot = r.timeDisplay;
      }
      return r;
    });
  } catch (e) {
    return OFFICIAL_SEED_REQUESTS;
  }
}

function saveStoredRequests(requests) {
  localStorage.setItem(STORAGE_PREFIX + "requests", JSON.stringify(requests));
}

function getStoredApprovals() {
  const s = localStorage.getItem(STORAGE_PREFIX + "approvals");
  return s ? JSON.parse(s) : OFFICIAL_APPROVALS;
}

function getStoredNotifications() {
  const s = localStorage.getItem(STORAGE_PREFIX + "notifications");
  return s ? JSON.parse(s) : OFFICIAL_NOTIFICATIONS;
}

function saveStoredNotifications(notifs) {
  localStorage.setItem(STORAGE_PREFIX + "notifications", JSON.stringify(notifs));
}

// ==========================================
// 7. SUPABASE CLOUD DATABASE & REST API ENGINE
// ==========================================
let SERVER_DB_STATUS = { db: "initializing", connected: false, hostIp: "" };
let _supabaseClient = null;
let _supabaseRealtimeReady = false;

function isSupabaseConfigured() {
  const cfg = (typeof window !== "undefined" && window.SUPABASE_CONFIG) || {};
  const url = cfg.url || (typeof localStorage !== "undefined" && localStorage.getItem("fms_supabase_url")) || "";
  const key = cfg.anonKey || (typeof localStorage !== "undefined" && localStorage.getItem("fms_supabase_key")) || "";
  return Boolean(url && key && url.startsWith("http"));
}

function getSupabaseClient() {
  if (_supabaseClient) return _supabaseClient;
  if (!isSupabaseConfigured()) return null;
  if (typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") {
    const cfg = window.SUPABASE_CONFIG || {};
    const url = cfg.url || localStorage.getItem("fms_supabase_url");
    const key = cfg.anonKey || localStorage.getItem("fms_supabase_key");
    try {
      _supabaseClient = window.supabase.createClient(url, key);
      setupSupabaseRealtime(_supabaseClient);
      return _supabaseClient;
    } catch (e) {
      console.warn("Failed to initialize Supabase client:", e);
    }
  }
  return null;
}

function setupSupabaseRealtime(client) {
  if (_supabaseRealtimeReady || !client) return;
  _supabaseRealtimeReady = true;
  try {
    client
      .channel('public-fms-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'facility' }, async (payload) => {
        console.log("[Supabase Realtime] facility updated:", payload);
        await syncFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'department' }, async (payload) => {
        console.log("[Supabase Realtime] department updated:", payload);
        await syncFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, async (payload) => {
        console.log("[Supabase Realtime] users updated:", payload);
        await syncFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'booking_request' }, async (payload) => {
        console.log("[Supabase Realtime] booking_request updated:", payload);
        await syncFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'approval' }, async (payload) => {
        console.log("[Supabase Realtime] approval updated:", payload);
        await syncFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notification' }, async (payload) => {
        console.log("[Supabase Realtime] notification updated:", payload);
        await syncFromSupabase();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log("Connected to Supabase Cloud Database (Live Realtime Sync Active)");
          SERVER_DB_STATUS = { db: "supabase", connected: true, realtime: true };
        }
      });
  } catch (err) {
    console.warn("Supabase Realtime subscription error:", err);
  }
}

async function syncFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return false;
  try {
    // 1. Sync Departments
    let deptList = getStoredDepartments();
    const { data: depts, error: dErr } = await client.from('department').select('*');
    if (!dErr && depts && depts.length > 0) {
      const orderDeptIds = OFFICIAL_DEPARTMENTS.map(x => x.Department_ID);
      const sortedDepts = [...depts].sort((a, b) => {
        const ia = orderDeptIds.indexOf(a.department_id);
        const ib = orderDeptIds.indexOf(b.department_id);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return (a.department_id || "").localeCompare(b.department_id || "");
      });
      deptList = sortedDepts.map(d => {
        const ref = OFFICIAL_DEPARTMENTS.find(x => x.Department_ID === d.department_id) || {};
        return {
          ...ref,
          Department_ID: d.department_id,
          Department_Name: d.department_name,
          shortCode: d.short_code || ref.shortCode || d.department_id,
          ownsFacility: Boolean(d.owns_facility),
          isAcademic: ref.isAcademic !== undefined ? ref.isAcademic : !['DEPT_CM', 'DEPT_ITCELL'].includes(d.department_id),
          _source: "supabase"
        };
      });
      localStorage.setItem(STORAGE_PREFIX + "departments", JSON.stringify(deptList));
    }

    // 2. Sync Facilities (ensures live DB edits like capacity changes immediately reflect in UI)
    const { data: facs, error: fErr } = await client.from('facility').select('*');
    if (!fErr && facs && facs.length > 0) {
      const orderFacIds = OFFICIAL_FACILITIES.map(x => x.Facility_ID);
      const sortedFacs = [...facs].sort((a, b) => {
        const ia = orderFacIds.indexOf(a.facility_id);
        const ib = orderFacIds.indexOf(b.facility_id);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return (a.facility_id || "").localeCompare(b.facility_id || "");
      });
      const formattedFacs = sortedFacs.map(f => {
        const ref = OFFICIAL_FACILITIES.find(x => x.Facility_ID === f.facility_id) || {};
        const deptObj = deptList.find(d => d.Department_ID === f.department_id);
        const isCentral = Boolean(f.is_centralized);
        const deptName = isCentral ? "C&M Cell" : (deptObj ? deptObj.Department_Name : (ref.department || f.department_id));
        const deptShort = isCentral ? "C&M" : (deptObj ? deptObj.shortCode : (ref.deptShortCode || f.department_id));
        return {
          Facility_ID: f.facility_id,
          Facility_Name: f.facility_name,
          Capacity: Number(f.capacity),
          Category: f.category || ref.Category || "Seminar Hall",
          Is_Centralized: isCentral,
          is_centralized: isCentral,
          Manager_ID: f.manager_id,
          Department_ID: f.department_id,
          Infocell_ID: f.infocell_id,
          avSupportType: ref.avSupportType || (f.facility_id === "FAC_01" ? "InfoCell Coordinator" : `${deptShort} Department AV`),
          id: f.facility_id,
          name: f.facility_name,
          type: isCentral ? "Centralised" : "Departmental",
          capacity: Number(f.capacity),
          department: deptName,
          deptShortCode: deptShort,
          _source: "supabase"
        };
      });
      localStorage.setItem(STORAGE_PREFIX + "facilities", JSON.stringify(formattedFacs));
    }

    // 3. Sync Users
    const { data: dbUsers, error: uErr } = await client.from('users').select('*');
    if (!uErr && dbUsers && dbUsers.length > 0) {
      const formattedUsers = dbUsers.map(u => {
        const ref = OFFICIAL_USERS.find(x => x.User_ID === u.user_id || x.Email.toLowerCase() === (u.email || "").toLowerCase()) || {};
        return {
          ...ref,
          User_ID: u.user_id,
          Name: u.name,
          Email: u.email,
          Password: u.password,
          Department_ID: u.department_id,
          Role_ID: u.role_id,
          _source: "supabase"
        };
      });
      localStorage.setItem(STORAGE_PREFIX + "users", JSON.stringify(formattedUsers));
    }

    // 4. Sync Booking Requests
    const { data: reqs, error: rErr } = await client
      .from('booking_request')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (!rErr && reqs) {
      const formatted = reqs.map(r => {
        const bDate = r.booking_date || r.Booking_Date || r.date || r.bookingDate || "";
        return {
          ...r,
          id: r.request_id,
          Request_ID: r.request_id,
          User_ID: r.user_id,
          Facility_ID: r.facility_id,
          Booking_Date: bDate,
          date: bDate,
          booking_date: bDate,
          bookingDate: bDate,
          Start_Time: r.start_time,
          startTime: r.start_time,
          End_Time: r.end_time,
          endTime: r.end_time,
          Purpose: r.purpose,
          eventName: r.event_name,
          Status: r.status,
          status: r.status,
          submittedAt: r.submitted_at,
          timeDisplay: r.time_display || `${r.start_time} - ${r.end_time}`,
          timeSlot: r.time_display || `${r.start_time} - ${r.end_time}`,
          attendees: r.attendees,
          facilityName: r.facility_name,
          facilityType: r.facility_type,
          requesterName: r.requester_name,
          currentStage: r.current_stage,
          forwardedTo: r.forwarded_to,
          avSupportAuthority: r.av_support_authority,
          avStatus: r.av_status,
          remarks: r.remarks,
          isOverbookedByPlacement: Boolean(r.is_overbooked_by_placement || (r.remarks || '').toLowerCase().includes('placement') || (r.current_stage || '').toLowerCase().includes('placement')),
          overbookingEventName: r.overbooking_event_name || null
        };
      });
      localStorage.setItem(STORAGE_PREFIX + "requests", JSON.stringify(formatted));
    }

    const { data: apps, error: aErr } = await client.from('approval').select('*');
    if (!aErr && apps) {
      const formattedApps = apps.map(a => ({
        ...a,
        id: a.approval_id,
        Approval_ID: a.approval_id,
        Request_ID: a.request_id,
        decision: a.decision,
        reviewDateTime: a.review_date_time,
        approverName: a.approver_name,
        remarks: a.remarks
      }));
      localStorage.setItem(STORAGE_PREFIX + "approvals", JSON.stringify(formattedApps));
    }

    const { data: notifs, error: nErr } = await client
      .from('notification')
      .select('*')
      .order('timestamp', { ascending: false });
    if (!nErr && notifs) {
      localStorage.setItem(STORAGE_PREFIX + "notifications", JSON.stringify(notifs));
    }

    SERVER_DB_STATUS = { db: "supabase", connected: true, realtime: true };
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("fms-sync", { detail: { db: "supabase" } }));
    return true;
  } catch (err) {
    console.warn("Supabase fetch failed:", err);
    return false;
  }
}

function isHttpServerMode() {
  return typeof window !== "undefined" && window.location && window.location.protocol.startsWith("http");
}

// Multi-Laptop Live Sync: Supabase Realtime + Server/File fallback
async function pullBootstrapFromServer() {
  if (isSupabaseConfigured()) {
    const ok = await syncFromSupabase();
    if (ok) return true;
  }

  if (!isHttpServerMode()) return false;
  try {
    const res = await fetch("/api/bootstrap", { cache: "no-store" });
    if (!res.ok) return false;
    const data = await res.json();
    let changed = false;
    const setIfDiff = (k, val) => {
      if (!val) return;
      const jsonStr = JSON.stringify(val);
      if (localStorage.getItem(STORAGE_PREFIX + k) !== jsonStr) {
        localStorage.setItem(STORAGE_PREFIX + k, jsonStr);
        changed = true;
      }
    };
    setIfDiff("departments", data.departments);
    setIfDiff("facilities", data.facilities);
    setIfDiff("requests", data.requests);
    setIfDiff("approvals", data.approvals);
    setIfDiff("notifications", data.notifications);
    SERVER_DB_STATUS.db = data.db || "local";
    SERVER_DB_STATUS.connected = true;
    if (changed) {
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("fms-sync", { detail: data }));
    }
    return true;
  } catch (e) {
    return false;
  }
}

async function fetchDbHealth() {
  if (isSupabaseConfigured()) {
    return { connected: true, db: "Supabase (Cloud PostgreSQL)", realtime: true };
  }
  if (!isHttpServerMode()) return { connected: false, db: "offline-file" };
  try {
    const res = await fetch("/api/health", { cache: "no-store" });
    if (res.ok) {
      SERVER_DB_STATUS = await res.json();
      return SERVER_DB_STATUS;
    }
  } catch (e) {}
  return { connected: false, db: "offline" };
}

async function apiAuthenticate(email, password) {
  if (isHttpServerMode() && !isSupabaseConfigured()) {
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok && data.ok) return { ok: true, user: data.user, db: data.db };
      if (res.status === 401) return { ok: false, error: data.error || "Invalid email or password." };
    } catch (e) {}
  }
  if (isSupabaseConfigured()) {
    await syncFromSupabase();
  }
  // Authenticate against Supabase-synced users or offline fallback
  const raw = (email || "").trim().toLowerCase();
  const aliases = {
    admin: "facility.manager@kletech.ac.in", "admin@kletech.ac.in": "facility.manager@kletech.ac.in",
    cm: "cm.head@kletech.ac.in", "cm@kletech.ac.in": "cm.head@kletech.ac.in",
    faculty: "faculty@kletech.ac.in", sc: "sc@kletech.ac.in", student: "sc@kletech.ac.in",
    hod: "hod.civil@kletech.ac.in", infocell: "infocell@kletech.ac.in", "infocell.head@kletech.ac.in": "infocell@kletech.ac.in",
    "anitha.n@kletech.ac.in": "faculty@kletech.ac.in",
    placement: "placement@kletech.ac.in", "placement@kletech.ac.in": "placement@kletech.ac.in"
  };
  const resolved = aliases[raw] || raw;
  const usersList = getStoredUsers();
  const user = usersList.find(u => (u.Email || "").toLowerCase() === resolved);
  if (!user) return { ok: false, error: "Invalid email or password." };
  const validPwds = {
    R_USER: ["SC@kletech2026", "FAC@kletech2026", "PLACE@kletech2026", "KLE@sc123", "KLE@faculty123", "Admin@1234"],
    R_FM: ["FM@kletech2026", "Admin@1234"],
    R_HOD: ["HOD@kletech2026", "CM@kletech2026", "AV@kletech2026", "KLE@hod123", "Admin@1234"]
  };
  if (password !== user.Password && !(validPwds[user.Role_ID] || []).includes(password)) {
    return { ok: false, error: "Invalid password for institutional account." };
  }
  let roleSlug = "user";
  let routePage = "student-coordinator.html";
  if (user.Role_ID === "R_FM") {
    roleSlug = "fm";
    routePage = "facility-manager.html";
  } else if (user.Role_ID === "R_HOD") {
    roleSlug = "head";
    if (user.Email.toLowerCase() === "cm.head@kletech.ac.in") {
      routePage = "cm.html";
    } else if (user.Email.toLowerCase() === "infocell@kletech.ac.in") {
      routePage = "infocell.html";
    } else {
      routePage = "hod.html";
    }
  }
  const deptObj = getStoredDepartments().find(d => d.Department_ID === user.Department_ID);
  return {
    ok: true,
    db: "local-fallback",
    user: {
      userId: user.User_ID, name: user.Name, email: user.Email,
      role: roleSlug, roleId: user.Role_ID, deptId: user.Department_ID,
      dept: deptObj ? deptObj.Department_Name : user.Department_ID,
      deptCode: deptObj ? deptObj.shortCode : "",
      isCMHead: user.Email.toLowerCase() === "cm.head@kletech.ac.in",
      deptVenues: user.deptVenues || [],
      routePage
    }
  };
}

function getNextSequentialRequestId(requestsList) {
  const existingIds = new Set();
  let maxNum = 0;
  for (const r of (requestsList || [])) {
    const rid = String(r.Request_ID || r.id || r.request_id || "").trim();
    if (rid) existingIds.add(rid.toUpperCase());
    const m = rid.match(/^REQ-(?:FAC-)?(\d+)$/i);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n < 10000 && n > maxNum) maxNum = n;
    }
  }
  let nextNum = maxNum + 1;
  let candidate = `REQ-${String(nextNum).padStart(3, "0")}`;
  while (existingIds.has(candidate.toUpperCase())) {
    nextNum++;
    candidate = `REQ-${String(nextNum).padStart(3, "0")}`;
  }
  return candidate;
}

async function apiCreateBookingRequest(payload) {
  if (isHttpServerMode() && !isSupabaseConfigured()) {
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, status: res.status, error: data.error || "Booking failed." };
      await pullBootstrapFromServer();
      return { ok: true, request: data.request };
    } catch (e) {}
  }

  // Sync latest requests from Supabase before computing next sequential ID and checking clashes
  const sbPre = getSupabaseClient();
  let idSourceList = getStoredRequests();
  if (sbPre) {
    try {
      const { data: dbReqs, error: idErr } = await sbPre.from('booking_request').select('request_id');
      if (!idErr && Array.isArray(dbReqs)) {
        idSourceList = dbReqs;
      }
    } catch (e) {}
  }

  // Fallback atomic local creation + FR13 conflict guard
  const requests = getStoredRequests();
  const facId = payload.facilityId || payload.Facility_ID;
  const fac = getStoredFacilities().find(f => (f.Facility_ID || f.id) === facId);
  if (!fac) return { ok: false, error: "Facility not found." };
  if (payload.attendees > fac.Capacity) return { ok: false, error: `Capacity exceeded: max ${fac.Capacity} seats.` };

  const isPlacement = (payload.requesterDeptId === "DEPT_PLACEMENT" || payload.isPlacementPriority);
  const isFMDirect = (payload.requesterRole === "fm" || payload.requesterRole === "facility_manager" || payload.isFMDirect);
  const canOverride = Boolean(isPlacement || isFMDirect || payload.isOverride);

  const clash = requests.find(r => {
    const matchesFac = (r.Facility_ID || r.facilityId) === facId;
    const rDate = r.Booking_Date || r.date;
    return matchesFac && rDate === payload.date && !["Rejected", "Cancelled"].includes(r.status) && checkIntervalOverlap(payload.startTime, payload.endTime, r.startTime || r.Start_Time, r.endTime || r.End_Time);
  });
  if (clash && !canOverride) {
    return { ok: false, status: 409, error: `Double-Booking Prevented (FR13): '${fac.Facility_Name}' is already booked for '${clash.eventName}' (${clash.timeDisplay}).` };
  }

  const isOverride = Boolean(clash && canOverride);
  const overriddenReqId = isOverride ? (clash.id || clash.Request_ID) : (payload.overriddenRequestId || null);
  const clashEventTitle = isOverride ? (clash.eventName || "Existing Booking") : (payload.clashEventName || "");

  const ts = formatNowTimestamp();
  const isCent = Boolean(fac.Is_Centralized);
  const newId = getNextSequentialRequestId(idSourceList);
  const timeDisp = `${minutesToDisplayTime(timeStringToMinutes(payload.startTime))} - ${minutesToDisplayTime(timeStringToMinutes(payload.endTime))}`;
  const isAud = facId === "FAC_01";

  let status = "Under Review";
  let currentStage = isCent ? "Pending Facility Manager Review" : `Pending HOD Approval (${fac.department})`;
  let forwardedTo = isCent ? "Facility Manager (Shashidhar Patil)" : `${fac.deptShortCode || fac.department} HOD`;

  if (isFMDirect) {
    status = "Pending C&M Head";
    currentStage = isOverride
      ? `Pending C&M Head Final Approval (Administrative Override: ${overriddenReqId})`
      : "Pending C&M Head Final Approval";
    forwardedTo = "C&M Head (Er. B. R. Patil)";
  } else if (isOverride) {
    currentStage = `Placement Priority Review (Overriding ${overriddenReqId})`;
  }

  let remarks = payload.remarks;
  if (!remarks) {
    if (isFMDirect) {
      remarks = isOverride
        ? `Direct booking with administrative override (${overriddenReqId}: "${clashEventTitle}") initiated by Facility Manager; forwarded directly to C&M Head for sanction.`
        : `Direct booking initiated by Facility Manager; forwarded directly to C&M Head for sanction.`;
    } else if (isOverride) {
      remarks = `High-Priority Placement Drive Requisition (Overriding ${overriddenReqId}: "${clashEventTitle}"). Facility Manager override review required.`;
    } else {
      remarks = isPlacement ? `High-Priority Placement Drive Requisition. Submitted at ${ts}.` : `Submitted at ${ts}`;
    }
  }

  const newReq = {
    ...payload,
    Request_ID: newId, id: newId,
    Booking_Date: payload.date, date: payload.date, booking_date: payload.date, bookingDate: payload.date,
    Start_Time: payload.startTime, startTime: payload.startTime,
    End_Time: payload.endTime, endTime: payload.endTime,
    timeDisplay: timeDisp, timeSlot: timeDisp,
    Facility_ID: facId, facilityId: facId, facilityName: fac.Facility_Name,
    facilityType: isCent ? "Centralised" : "Departmental", facilityDeptId: fac.Department_ID,
    Status: status, status: status,
    isPlacementPriority: isPlacement,
    isFMDirect: isFMDirect,
    isOverride: isOverride,
    overriddenRequestId: overriddenReqId,
    clashEventName: clashEventTitle,
    priorityLevel: (isPlacement || isFMDirect) ? "HIGH" : "NORMAL",
    currentStage: currentStage,
    forwardedTo: forwardedTo,
    fmReviewedAt: isFMDirect ? ts : (payload.fmReviewedAt || null),
    Submitted_At: ts, submittedAt: ts, submittedAtIso: new Date().toISOString().slice(0, 19), forwardedAt: ts,
    avSupportAuthority: isAud ? "InfoCell Coordinator" : `${fac.deptShortCode || fac.department} Department AV Support`,
    avDepartmentId: isAud ? "DEPT_ITCELL" : fac.Department_ID,
    avStatus: "Awaiting Approval",
    remarks: remarks
  };
  requests.unshift(newReq);
  saveStoredRequests(requests);

  // Sync to Supabase Cloud Database if configured
  const sb = getSupabaseClient();
  if (sb) {
    try {
      await sb.from('booking_request').insert([{
        request_id: newReq.Request_ID,
        user_id: newReq.User_ID || newReq.userId || "USR_SC_01",
        facility_id: newReq.Facility_ID,
        booking_date: newReq.Booking_Date,
        start_time: newReq.Start_Time,
        end_time: newReq.End_Time,
        purpose: newReq.purpose || newReq.Purpose,
        event_name: newReq.eventName || "Campus Event",
        status: newReq.Status || "Under Review",
        submitted_at: newReq.Submitted_At,
        time_display: newReq.timeDisplay,
        attendees: Number(newReq.attendees) || 100,
        facility_name: newReq.facilityName,
        facility_type: newReq.facilityType,
        requester_name: newReq.requesterName,
        current_stage: newReq.currentStage,
        forwarded_to: newReq.forwardedTo,
        av_support_authority: newReq.avSupportAuthority,
        av_status: newReq.avStatus,
        remarks: newReq.remarks
      }]);
    } catch (err) {
      console.warn("Supabase insert error:", err);
    }
  }

  return { ok: true, request: newReq };
}

async function apiSubmitDecision(reqId, action, opts = {}) {
  if (isHttpServerMode() && !isSupabaseConfigured()) {
    try {
      const res = await fetch(`/api/requests/${encodeURIComponent(reqId)}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...opts })
      });
      const data = await res.json();
      if (!res.ok) return { ok: false, status: res.status, error: data.error || "Decision failed." };
      await pullBootstrapFromServer();
      return { ok: true, request: data.request };
    } catch (e) {}
  }

  // Fallback local decision handler
  const requests = getStoredRequests();
  const r = requests.find(x => (x.id || x.Request_ID) === reqId);
  if (!r) return { ok: false, error: "Request not found." };
  const ts = formatNowTimestamp();
  const notifs = getStoredNotifications();

  if (action === "fm_approve") {
    r.status = r.Status = "Pending C&M Head";
    r.currentStage = "Pending C&M Head Final Approval";
    r.fmReviewedAt = r.forwardedAt = ts;
    r.forwardedTo = "C&M Head (Er. B. R. Patil)";

    const confId = opts.cancelConflictingId || r.overriddenRequestId;
    if (confId) {
      r.remarks = `Verified by Facility Manager (${ts}) with Placement Priority Override (Conflicting booking ${confId} cancelled & reallocated); forwarded to C&M Head.`;
      const confReq = requests.find(x => (x.id || x.Request_ID) === confId);
      if (confReq) {
        confReq.status = confReq.Status = "Rejected";
        confReq.currentStage = "Rejected: Overbooked by Placement Cell";
        confReq.remarks = `Rejected: Venue overbooked and reallocated to Placement Cell for "${r.eventName || 'Campus Recruitment Drive'}".`;
        confReq.isOverbookedByPlacement = true;
        confReq.overbookingEventName = r.eventName || 'Placement Drive';
        confReq.overbookingReqId = r.id || r.Request_ID;
        confReq.rejectionReason = `Overbooked by Placement Cell for "${r.eventName || 'Placement Drive'}"`;
        notifs.unshift({
          notificationId: `NOTIF_${Date.now()}_conf`,
          requestId: confReq.id || confReq.Request_ID,
          targetRole: confReq.requesterRole || (confReq.isFaculty ? "faculty" : "sc"),
          targetEmail: confReq.requesterEmail || "",
          decision: "Rejected",
          title: `Booking Rejected: Overbooked by Placement Cell (${confReq.facilityName})`,
          message: `Your booking for ${confReq.facilityName} on ${confReq.date || confReq.Booking_Date || ''} (${confReq.timeDisplay || ''}) for '${confReq.eventName}' has been REJECTED because the venue was overbooked by the Placement Cell for '${r.eventName}'. Please submit a request for an alternate date or venue.`,
          createdAt: ts,
          isRead: false
        });
        const sb = getSupabaseClient();
        if (sb) {
          try {
            await sb.from('booking_request').update({
              status: confReq.status,
              current_stage: confReq.currentStage,
              remarks: confReq.remarks
            }).eq('request_id', confReq.Request_ID || confReq.id);
          } catch (e) {
            console.warn("Supabase cancel sync err:", e);
          }
        }
      }
    } else {
      r.remarks = `Verified by Facility Manager (${ts}); forwarded to C&M Head.`;
    }
  } else if (action === "cm_sanction" || action === "hod_approve") {
    r.status = r.Status = "Confirmed";
    if (action === "cm_sanction") r.cmSanctionedAt = ts; else r.hodReviewedAt = ts;
    r.avForwardedAt = ts;
    r.sanctionedBy = opts.actorName || "Authorized Approver";
    r.sanctionOrderId = `KLE/SAN/2026/${Math.floor(100 + Math.random() * 900)}`;
    const isAud = (r.Facility_ID || r.facilityId) === "FAC_01";
    r.avSupportAuthority = isAud ? "InfoCell Coordinator" : `${r.facilityDeptId || "Department"} AV Support`;
    r.avStatus = isAud ? "Pending InfoCell AV" : "Pending Dept AV Support";
    r.currentStage = `Approved — Forwarded to ${r.avSupportAuthority} for AV Support`;
    r.remarks = `Approved by ${r.sanctionedBy} (${ts}); routed to ${r.avSupportAuthority}.`;
    notifs.unshift({
      notificationId: `NOTIF_${Date.now()}`, requestId: reqId, targetRole: r.requesterRole || (r.isFaculty ? "faculty" : "sc"),
      targetEmail: r.requesterEmail || "", decision: "Approved",
      title: `Approved: ${reqId} (${r.facilityName})`, message: r.remarks, createdAt: ts, isRead: false
    });

    // If an administrative or placement override was sanctioned by C&M Head, ensure conflicting booking is cancelled
    const cancelConfId = opts.cancelConflictingId || r.overriddenRequestId;
    if (cancelConfId) {
      const confReq = requests.find(x => (x.id || x.Request_ID) === cancelConfId);
      if (confReq && !["Rejected", "Cancelled"].includes(confReq.status)) {
        confReq.status = confReq.Status = "Rejected";
        confReq.currentStage = "Rejected: Overbooked by Placement Cell";
        confReq.remarks = `Rejected: Venue overbooked and reallocated to Placement Cell for "${r.eventName || 'Campus Recruitment Drive'}". Sanctioned by C&M Head (${ts}).`;
        confReq.isOverbookedByPlacement = true;
        confReq.overbookingEventName = r.eventName || 'Placement Drive';
        confReq.overbookingReqId = r.id || r.Request_ID;
        confReq.rejectionReason = `Overbooked by Placement Cell for "${r.eventName || 'Placement Drive'}"`;
        notifs.unshift({
          notificationId: `NOTIF_${Date.now()}_conf_cm`,
          requestId: confReq.id || confReq.Request_ID,
          targetRole: confReq.requesterRole || (confReq.isFaculty ? "faculty" : "sc"),
          targetEmail: confReq.requesterEmail || "",
          decision: "Rejected",
          title: `Booking Rejected: Overbooked by Placement Cell (${confReq.facilityName})`,
          message: `Your booking for ${confReq.facilityName} on ${confReq.date || confReq.Booking_Date || ''} (${confReq.timeDisplay || ''}) for '${confReq.eventName}' has been officially REJECTED and sanctioned to Placement Cell for '${r.eventName}'. Please submit a request for an alternate venue or date.`,
          createdAt: ts,
          isRead: false
        });
        const sb = getSupabaseClient();
        if (sb) {
          try {
            await sb.from('booking_request').update({
              status: confReq.status,
              current_stage: confReq.currentStage,
              remarks: confReq.remarks
            }).eq('request_id', confReq.Request_ID || confReq.id);
          } catch (e) {}
        }
      }
    }
  } else if (action.endsWith("_reject")) {
    r.status = r.Status = "Rejected";
    r.currentStage = "Rejected";
    r.remarks = `Rejected (${ts}): ${opts.reason || "No remarks"}`;
    notifs.unshift({
      notificationId: `NOTIF_${Date.now()}`, requestId: reqId, targetRole: r.requesterRole || (r.isFaculty ? "faculty" : "sc"),
      targetEmail: r.requesterEmail || "", decision: "Rejected",
      title: `Rejected: ${reqId} (${r.facilityName})`, message: r.remarks, createdAt: ts, isRead: false
    });
  } else if (action === "infocell_clear" || action === "dept_av_clear") {
    r.status = r.Status = "AV Notified";
    r.avStatus = action === "infocell_clear" ? "InfoCell AV Cleared" : "Dept AV Cleared";
    r.avClearedAt = ts;
    r.avClearedBy = opts.actorName || "AV Coordinator";
    r.currentStage = `AV Support Ready (${r.avClearedBy})`;
    r.remarks = `AV setup ready & cleared at ${ts} by ${r.avClearedBy}.`;
    notifs.unshift({
      notificationId: `NOTIF_${Date.now()}`, requestId: reqId, targetRole: r.requesterRole || (r.isFaculty ? "faculty" : "sc"),
      targetEmail: r.requesterEmail || "", decision: "AV Ready",
      title: `AV Support Ready: ${reqId} (${r.facilityName})`, message: r.remarks, createdAt: ts, isRead: false
    });
  } else if (action === "cancel") {
    r.status = r.Status = "Rejected";
    r.currentStage = "Cancelled by Requester";
    r.remarks = `Cancelled at ${ts}.`;
  }
  saveStoredRequests(requests);
  saveStoredNotifications(notifs);

  // Sync decision to Supabase Cloud Database if configured
  const sb = getSupabaseClient();
  if (sb) {
    try {
      await sb.from('booking_request').update({
        status: r.status,
        current_stage: r.currentStage,
        forwarded_to: r.forwardedTo,
        av_status: r.avStatus,
        remarks: r.remarks
      }).eq('request_id', reqId);

      const appRow = {
        approval_id: `APP-${Date.now().toString().slice(-5)}`,
        request_id: reqId,
        approver_id: opts.approverId || "USR_FM_01",
        decision: action,
        review_date_time: ts,
        approver_name: opts.actorName || opts.approverName || "Authorized Approver",
        remarks: opts.remarks || r.remarks || ""
      };
      await sb.from('approval').insert([appRow]);

      if (notifs && notifs.length) {
        const topNotif = notifs[0];
        await sb.from('notification').insert([{
          id: topNotif.notificationId || `NOTIF_${Date.now()}`,
          title: topNotif.title,
          message: topNotif.message,
          type: topNotif.decision || action,
          timestamp: topNotif.createdAt || ts,
          target_role: topNotif.targetRole,
          target_email: topNotif.targetEmail,
          request_id: reqId,
          read: false
        }]);
      }
    } catch (err) {
      console.warn("Supabase decision sync error:", err);
    }
  }

  return { ok: true, request: r };
}

async function apiMarkNotificationsRead(filter = {}) {
  const notifs = getStoredNotifications();
  notifs.forEach(n => {
    if (!filter.role || n.targetRole === filter.role || (filter.email && (n.targetEmail || "").toLowerCase() === filter.email.toLowerCase())) {
      n.isRead = true;
    }
  });
  saveStoredNotifications(notifs);
  if (isHttpServerMode()) {
    try {
      await fetch("/api/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(filter)
      });
    } catch (e) {}
  }
}

// ==========================================
// 8. SHARED UI COMPONENTS (RBAC GUARD, TIMESTAMPS, DB STATUS & NOTIFICATIONS)
// ==========================================
// [TC-E1-03] E1 Security & RBAC Test (FR1): Blocks unauthorized direct URL access and redirects to index.html
function requirePortalAuth(allowedRoles) {
  try {
    const raw = sessionStorage.getItem("fms_user");
    if (!raw) {
      window.location.href = "index.html";
      return null;
    }
    const user = JSON.parse(raw);
    if (allowedRoles && allowedRoles.length && !allowedRoles.includes(user.role)) {
      window.location.href = "index.html";
      return null;
    }
    return user;
  } catch (e) {
    window.location.href = "index.html";
    return null;
  }
}

function formatNowTimestamp() {
  const d = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const day = String(d.getDate()).padStart(2, "0");
  const mon = months[d.getMonth()];
  const yr = d.getFullYear();
  let h = d.getHours();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  const hh = String(h).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${day} ${mon} ${yr}, ${hh}:${mm}:${ss} ${ampm}`;
}

// [TC-E1-05] E1 Submission & Forwarding Timestamps Test: Displays exact IST Submitted, Processed/Fwd, and AV Routed timestamps
function renderTimestampTimelineHtml(r) {
  const sub = r.submittedAt || r.Submitted_At || "—";
  const fwd = r.fmReviewedAt || r.cmSanctionedAt || r.hodReviewedAt || r.forwardedAt;
  const avAt = r.avClearedAt || r.avForwardedAt;
  return `
    <div style="font-size:0.75rem; line-height:1.45; color:#334155;">
      <div><b>Submitted:</b> <span style="color:#0f172a; font-weight:700;">${sub}</span></div>
      ${fwd && fwd !== sub ? `<div><b>Processed/Fwd:</b> <span style="color:#1e40af; font-weight:600;">${fwd}</span></div>` : ""}
      ${avAt ? `<div><b>AV Routed/Done:</b> <span style="color:#6d28d9; font-weight:600;">${avAt}</span></div>` : ""}
    </div>
  `;
}

function mountDbStatusPill(containerSelector = ".nav-actions") {
  return; // Suppressed for clean production UI
}

// [TC-E3-05] E3 FR10 Requester Notification Bell & Banner Test: Displays Approval/Rejection/AV Ready alerts live
function mountRequesterNotifications(navContainerSelector, dashboardContainerSelector, roleFilter, emailFilter) {
  const nav = document.querySelector(navContainerSelector);
  const dash = document.querySelector(dashboardContainerSelector);
  if (!nav || !dash) return;

  if (!document.getElementById("notifBellBtn")) {
    const btn = document.createElement("button");
    btn.id = "notifBellBtn";
    btn.type = "button";
    btn.style.cssText = "position:relative; background:#fffbeb; color:#92400e; border:1px solid #fde68a; padding:7px 14px; border-radius:20px; font-size:0.82rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px;";
    btn.innerHTML = `Alerts <span id="notifUnreadBadge" style="background:#dc2626; color:#fff; border-radius:999px; padding:1px 7px; font-size:0.72rem; display:none;">0</span>`;
    btn.onclick = () => {
      const panel = document.getElementById("requesterNotifPanel");
      if (panel) {
        const isHidden = panel.style.display === "none";
        panel.style.display = isHidden ? "block" : "none";
      }
    };
    const logoutBtn = nav.querySelector(".btn-logout");
    nav.insertBefore(btn, logoutBtn || null);
  }

  if (!document.getElementById("requesterNotifPanel")) {
    const panel = document.createElement("div");
    panel.id = "requesterNotifPanel";
    panel.className = "panel";
    panel.style.cssText = "display:block; border:1.5px solid #fde68a; background:#fffdf5; margin-bottom:20px;";
    panel.innerHTML = `
      <div class="panel-header" style="margin-bottom:12px; padding-bottom:10px;">
        <div>
          <h3 style="margin:0; font-size:1rem;">Booking Decision Notifications (FR10)</h3>
          <p style="margin:2px 0 0 0; font-size:0.8rem; color:#64748b;">Real-time approval, rejection, and AV dispatch alerts across connected laptops</p>
        </div>
        <button type="button" id="btnMarkNotifsRead" class="btn-sm btn-details">Mark All Read</button>
      </div>
      <div id="requesterNotifList" style="display:flex; flex-direction:column; gap:8px;"></div>
    `;
    const header = dash.querySelector(".dashboard-header");
    if (header && header.nextSibling) dash.insertBefore(panel, header.nextSibling);
    else dash.prepend(panel);

    document.getElementById("btnMarkNotifsRead").onclick = async () => {
      await apiMarkNotificationsRead({ role: roleFilter, email: emailFilter });
      refreshRequesterNotifications(roleFilter, emailFilter);
    };
  }

  refreshRequesterNotifications(roleFilter, emailFilter);
}

function refreshRequesterNotifications(roleFilter, emailFilter) {
  const listEl = document.getElementById("requesterNotifList");
  const badgeEl = document.getElementById("notifUnreadBadge");
  const panelEl = document.getElementById("requesterNotifPanel");
  if (!listEl || !badgeEl || !panelEl) return;

  const all = getStoredNotifications();
  const mine = all.filter(n =>
    n.targetRole === roleFilter ||
    (emailFilter && (n.targetEmail || "").toLowerCase() === emailFilter.toLowerCase())
  );
  const unread = mine.filter(n => !n.isRead).length;
  if (unread > 0) {
    badgeEl.style.display = "inline-block";
    badgeEl.innerText = unread;
  } else {
    badgeEl.style.display = "none";
  }

  if (mine.length === 0) {
    panelEl.style.display = "none";
    return;
  }
  panelEl.style.display = "block";
  listEl.innerHTML = mine.slice(0, 6).map(n => {
    const isRej = n.decision === "Rejected";
    const bg = n.isRead ? "#f8fafc" : (isRej ? "#fef2f2" : "#f0fdf4");
    const brd = isRej ? "#fecaca" : (n.isRead ? "#e2e8f0" : "#86efac");
    return `
      <div style="background:${bg}; border:1px solid ${brd}; border-radius:10px; padding:10px 14px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
        <div>
          <div style="font-size:0.86rem; font-weight:800; color:#0f172a;">
            ${!n.isRead ? '<span style="display:inline-block;width:8px;height:8px;background:#ef4444;border-radius:50%;margin-right:6px;"></span>' : ""}
            ${n.title}
          </div>
          <div style="font-size:0.8rem; color:#475569; margin-top:2px;">${n.message}</div>
        </div>
        <div style="font-size:0.74rem; color:#64748b; white-space:nowrap; font-weight:600;">${n.createdAt || ""}</div>
      </div>
    `;
  }).join("");
}

// ==========================================
// 9. TIME & DSA INTERVAL ENGINE (Matches Engine E2)
// ==========================================
// [TC-E2-01, TC-E2-02 & TC-E2-03] E2 DSA Time Normalizer & Continuous Interval Overlap Test (FR13):
// Converts AM/PM to 0-1440 min; strict max(sA,sB) < min(eA,eB) detects overlap while adjacent back-to-back slots return false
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
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${ampm}`;
}

function checkIntervalOverlap(startA, endA, startB, endB) {
  const sA = timeStringToMinutes(startA);
  const eA = timeStringToMinutes(endA);
  const sB = timeStringToMinutes(startB);
  const eB = timeStringToMinutes(endB);
  return Math.max(sA, sB) < Math.min(eA, eB);
}

// ==========================================
// 10. HOD & C&M ROSTER HELPERS
// ==========================================
function getHODInfoByEmail(email) {
  const user = OFFICIAL_USERS.find(u => u.Email.toLowerCase() === (email || "").toLowerCase() && u.Role_ID === "R_HOD");
  if (!user) return null;
  const dept = OFFICIAL_DEPARTMENTS.find(d => d.Department_ID === user.Department_ID);
  return {
    userId: user.User_ID,
    name: user.Name,
    email: user.Email,
    deptId: user.Department_ID,
    dept: dept ? dept.Department_Name : user.Department_ID,
    deptCode: dept ? dept.shortCode : "",
    venue: user.deptVenue || null,
    deptVenues: user.deptVenues || (user.deptVenue ? [user.deptVenue] : []),
    isCMHead: false,
    isCentralHostAVOnly: Boolean(user.isCentralHostAVOnly)
  };
}

function getAllHODs() {
  return OFFICIAL_USERS.filter(u => u.Role_ID === "R_HOD").map(u => getHODInfoByEmail(u.Email));
}

function getCMHeadInfo() {
  const user = OFFICIAL_USERS.find(u => u.Email.toLowerCase() === "cm.head@kletech.ac.in");
  return {
    userId: user ? user.User_ID : "USR_15",
    name: user ? user.Name : "Er. B. R. Patil (Head, Construction & Maintenance)",
    email: user ? user.Email : "cm.head@kletech.ac.in",
    role: "cm",
    title: "Head of Construction & Maintenance (C&M Head)",
    dept: "Construction & Maintenance (Estates)",
    scope: "Centralised Campus Facilities (Executive Sanction)"
  };
}

// Initialize database sync on browser contexts
if (typeof window !== "undefined") {
  if (isSupabaseConfigured()) {
    getSupabaseClient();
    syncFromSupabase();
  }
  pullBootstrapFromServer();
  setInterval(pullBootstrapFromServer, 2500);
  window.addEventListener("focus", pullBootstrapFromServer);
}
