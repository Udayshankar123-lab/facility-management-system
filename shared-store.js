// Shared Persistent Data Store for Multi-Page Application (Version 4: Time-Based Scheduling Engine)
const OFFICIAL_VENUES = [
  { id: "V1", name: "KLE Tech Auditorium", type: "Centralised", capacity: 485, department: "Central Campus" },
  { id: "V2", name: "BT Seminar Hall", type: "Departmental", capacity: 100, department: "Biotechnology" },
  { id: "V3", name: "SMSR Seminar Hall", type: "Departmental", capacity: 150, department: "School of Management Studies & Research" },
  { id: "V4", name: "Mechanical Seminar Hall", type: "Departmental", capacity: 120, department: "Mechanical Engineering" },
  { id: "V5", name: "Civil Seminar Hall", type: "Departmental", capacity: 80, department: "Civil Engineering" },
  { id: "V6", name: "Architecture Seminar Hall", type: "Departmental", capacity: 167, department: "Architecture" },
  { id: "V7", name: "New E&C Seminar Hall", type: "Departmental", capacity: 220, department: "Electronics & Communication" }
];

const OFFICIAL_SEED_REQUESTS = [
  {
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

// Helper: Convert time string ("HH:MM", "HH:MM AM/PM") to total minutes from 00:00
function timeStringToMinutes(str) {
  if (!str) return 0;
  str = str.trim().toUpperCase();
  // Check for AM/PM format (e.g., "09:30 AM" or "02:00 PM")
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
  // 24-hour format ("09:30", "14:15")
  const parts = str.split(":");
  const h = parseInt(parts[0], 10) || 0;
  const m = parseInt(parts[1], 10) || 0;
  return h * 60 + m;
}

// Helper: Convert minutes from midnight to readable 12-hour format ("01:30 PM")
function minutesToDisplayTime(min) {
  const h24 = Math.floor(min / 60) % 24;
  const m = min % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mm = m < 10 ? `0${m}` : `${m}`;
  const hh = h12 < 10 ? `0${h12}` : `${h12}`;
  return `${hh}:${mm} ${suffix}`;
}

// DSA Engine: Check if two time intervals overlap on the same date
function checkIntervalOverlap(startA, endA, startB, endB) {
  const sA = timeStringToMinutes(startA);
  const eA = timeStringToMinutes(endA);
  const sB = timeStringToMinutes(startB);
  const eB = timeStringToMinutes(endB);
  return Math.max(sA, sB) < Math.min(eA, eB);
}

// Storage Access (v4 with time-based fields)
function getStoredVenues() {
  localStorage.setItem('fms_venues_v4', JSON.stringify(OFFICIAL_VENUES));
  return OFFICIAL_VENUES;
}

function getStoredRequests() {
  const data = localStorage.getItem('fms_requests_v4');
  if (!data) {
    localStorage.setItem('fms_requests_v4', JSON.stringify(OFFICIAL_SEED_REQUESTS));
    return OFFICIAL_SEED_REQUESTS;
  }
  try {
    const parsed = JSON.parse(data);
    // Ensure legacy items have startTime/endTime
    return parsed.map(r => {
      if (!r.startTime && r.timeSlot) {
        const parts = r.timeSlot.split(" - ");
        if (parts.length === 2) {
          r.startTime = parts[0].trim();
          r.endTime = parts[1].trim();
          r.timeDisplay = r.timeSlot;
        }
      }
      return r;
    });
  } catch (e) {
    return OFFICIAL_SEED_REQUESTS;
  }
}

function saveStoredRequests(reqs) {
  localStorage.setItem('fms_requests_v4', JSON.stringify(reqs));
}
