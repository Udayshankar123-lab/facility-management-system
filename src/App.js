import React, { useState } from "react";
import Login from "./pages/Login";
import StudentCoordinatorDashboard from "./pages/StudentCoordinatorDashboard";
import FacilityManagerDashboard from "./pages/FacilityManagerDashboard";
import HodDashboard from "./pages/HodDashboard";
import "./pages/Dashboard.css";

// Official Campus Facilities Catalog
const OFFICIAL_VENUES = [
  { id: "V1", name: "KLE Tech Auditorium", type: "Centralised", capacity: 485, department: "Central Campus" },
  { id: "V2", name: "BT Seminar Hall", type: "Departmental", capacity: 100, department: "Biotechnology" },
  { id: "V3", name: "SMSR Seminar Hall", type: "Departmental", capacity: 150, department: "School of Management Studies & Research" },
  { id: "V4", name: "Mechanical Seminar Hall", type: "Departmental", capacity: 120, department: "Mechanical Engineering" },
  { id: "V5", name: "Civil Seminar Hall", type: "Departmental", capacity: 80, department: "Civil Engineering" },
  { id: "V6", name: "Architecture Seminar Hall", type: "Departmental", capacity: 167, department: "Architecture" },
  { id: "V7", name: "New E&C Seminar Hall", type: "Departmental", capacity: 220, department: "Electronics & Communication" }
];

const OFFICIAL_REQUESTS = [
  {
    id: "REQ-101",
    eventName: "National Technical Symposium & Paper Presentation",
    requesterName: "Udayshankar (Student Coordinator)",
    facilityName: "KLE Tech Auditorium",
    facilityType: "Centralised",
    department: "Central Campus",
    date: "2026-11-20",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 450,
    purpose: "Keynote talks, university-level student paper presentations, and chief guest inauguration.",
    avRequired: ["Podium & Collar Mics", "Stage Projector", "Live Webcast"],
    status: "Under Review",
    currentStage: "Pending Facility Manager Review",
    remarks: "Submitted by Student Coordinator; awaiting Tier-1 approval"
  },
  {
    id: "REQ-102",
    eventName: "Hands-on Workshop on Embedded IoT & Robotics",
    requesterName: "Rakshita Patil (Student Coordinator)",
    facilityName: "New E&C Seminar Hall",
    facilityType: "Departmental",
    department: "Electronics & Communication",
    date: "2026-11-18",
    timeSlot: "02:00 PM - 05:00 PM",
    attendees: 180,
    purpose: "Technical skill development workshop on microcontrollers and sensor networks.",
    avRequired: ["Projector & Screen", "High-Power Audio System"],
    status: "Under Review",
    currentStage: "Pending HOD Approval",
    remarks: "Submitted for E&C Department academic sign-off"
  },
  {
    id: "REQ-103",
    eventName: "FDP on Bio-Process & Industrial Biotechnology",
    requesterName: "Vaishnavika Eresheemi (Student Coordinator)",
    facilityName: "BT Seminar Hall",
    facilityType: "Departmental",
    department: "Biotechnology",
    date: "2026-11-22",
    timeSlot: "09:00 AM - 01:00 PM",
    attendees: 90,
    purpose: "Faculty and Student Development Program on modern bio-analytical tools.",
    avRequired: ["Projector & Screen"],
    status: "Confirmed",
    currentStage: "Academic Approval Granted (Final)",
    remarks: "Approved by HOD. AV support coordination dispatched to Department Representative."
  }
];

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeRole, setActiveRole] = useState("sc");
  const [venues, setVenues] = useState(OFFICIAL_VENUES);
  const [requests, setRequests] = useState(OFFICIAL_REQUESTS);

  const handleLoginSuccess = (role, email) => {
    setCurrentUser({ role, email });
    if (role === "admin" || role === "facility_manager") setActiveRole("fm");
    else if (role === "hod") setActiveRole("hod");
    else setActiveRole("sc");
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!currentUser) {
    return (
      <div>
        <Login onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <div className="App">
      <nav className="navbar">
        <div className="nav-brand">
          <img src="/public/kle2.jpeg" alt="KLE Tech" className="nav-logo" />
          <div className="brand-text">
            <h2>Campus Facility Scheduling System</h2>
            <p>KLE Tech Auditorium (485) & Department Seminar Halls</p>
          </div>
        </div>

        <div className="nav-actions">
          <button className="btn-logout" onClick={handleLogout}>
            Logout ⎋
          </button>
        </div>
      </nav>

      {activeRole === "sc" && (
        <StudentCoordinatorDashboard requests={requests} setRequests={setRequests} venues={venues} />
      )}
      {activeRole === "fm" && (
        <FacilityManagerDashboard requests={requests} setRequests={setRequests} venues={venues} />
      )}
      {activeRole === "hod" && (
        <HodDashboard requests={requests} setRequests={setRequests} venues={venues} />
      )}
    </div>
  );
}
