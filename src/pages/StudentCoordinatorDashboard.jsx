import React, { useState } from "react";
import "./Dashboard.css";

// Time utility functions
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

function checkIntervalOverlap(startA, endA, startB, endB) {
  const sA = timeStringToMinutes(startA);
  const eA = timeStringToMinutes(endA);
  const sB = timeStringToMinutes(startB);
  const eB = timeStringToMinutes(endB);
  return Math.max(sA, sB) < Math.min(eA, eB);
}

export default function StudentCoordinatorDashboard({ requests, setRequests, venues }) {
  const [activeTab, setActiveTab] = useState("catalog"); // "catalog", "history", "request"
  const [selectedReq, setSelectedReq] = useState(null);

  // Time-based Booking Form State
  const [eventName, setEventName] = useState("National Level Technical Symposium 2026");
  const [date, setDate] = useState("2026-11-20");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("13:30");
  const [attendees, setAttendees] = useState(150);
  const [purpose, setPurpose] = useState("Annual university-level technical symposium with paper presentations and keynote talks.");
  const [selectedFacility, setSelectedFacility] = useState(null);

  // Calculate dynamic availability
  const sMin = timeStringToMinutes(startTime);
  const eMin = timeStringToMinutes(endTime);
  const isTimeValid = startTime && endTime && sMin < eMin && eMin - sMin >= 30;

  const availableVenues = [];
  const busyVenues = [];
  const ineligibleVenues = [];

  if (isTimeValid) {
    venues.forEach((v) => {
      if (v.capacity < attendees) {
        ineligibleVenues.push({
          venue: v,
          reason: `Capacity insufficient: Venue has ${v.capacity} seats (${attendees} required).`
        });
        return;
      }

      // Check conflict
      const venueBookings = requests.filter(
        (r) => r.facilityName === v.name && r.date === date && r.status !== "Rejected"
      );

      let conflictingBooking = null;
      for (const b of venueBookings) {
        const bStart = b.startTime || (b.timeSlot ? b.timeSlot.split(" - ")[0] : "09:00");
        const bEnd = b.endTime || (b.timeSlot ? b.timeSlot.split(" - ")[1] : "13:00");
        if (checkIntervalOverlap(startTime, endTime, bStart, bEnd)) {
          conflictingBooking = b;
          break;
        }
      }

      if (conflictingBooking) {
        const bEndMins = timeStringToMinutes(conflictingBooking.endTime || conflictingBooking.timeSlot.split(" - ")[1]);
        busyVenues.push({
          venue: v,
          clashEvent: conflictingBooking.eventName,
          clashTime: conflictingBooking.timeDisplay || conflictingBooking.timeSlot,
          readyTime: minutesToDisplayTime(bEndMins),
          readyDate: date
        });
      } else {
        availableVenues.push(v);
      }
    });
  }

  const handleStartBookingForVenue = (venueName) => {
    const match = venues.find((v) => v.name === venueName);
    if (match) {
      setSelectedFacility(match);
      if (match.capacity < attendees) {
        setAttendees(match.capacity);
      }
    }
    setActiveTab("request");
  };

  const handleSubmitBooking = (e) => {
    e.preventDefault();
    if (!selectedFacility) {
      alert("Please select one of the available facilities first.");
      return;
    }

    const sDisplay = minutesToDisplayTime(sMin);
    const eDisplay = minutesToDisplayTime(eMin);
    const timeDisplay = `${sDisplay} - ${eDisplay}`;

    const newId = `REQ-${Date.now().toString().slice(-4)}`;
    const newReq = {
      id: newId,
      eventName,
      requesterName: "Udayshankar (Student Coordinator)",
      facilityName: selectedFacility.name,
      facilityType: selectedFacility.type,
      date,
      startTime,
      endTime,
      timeDisplay,
      timeSlot: timeDisplay,
      attendees,
      purpose,
      status: "Under Review",
      currentStage: selectedFacility.type === "Centralised" ? "Pending Facility Manager Review" : "Pending HOD Approval",
      remarks: "Submitted via Time-Based Facility Booking Engine"
    };

    setRequests([newReq, ...requests]);
    alert(`🎉 Success! Booking Request ${newId} for ${selectedFacility.name} submitted successfully!`);
    setSelectedFacility(null);
    setActiveTab("history");
  };

  const handleCancelRequest = (id) => {
    if (window.confirm(`Cancel booking request ${id}?`)) {
      setRequests(
        requests.map((r) =>
          r.id === id ? { ...r, status: "Rejected", remarks: "Cancelled by Student Coordinator" } : r
        )
      );
    }
  };

  return (
    <div className="dashboard-container" style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
      {/* HERO HEADER BANNER (MATCHING LOGIN THEME) */}
      <div className="dashboard-header" style={{ background: "linear-gradient(135deg, #a80f0a 0%, #450301 100%)", borderRadius: "20px", marginBottom: "24px" }}>
        <div className="header-info">
          <h1 style={{ color: "#ffffff", fontSize: "1.85rem", fontWeight: 900 }}>Student Coordinator Portal</h1>
          <p style={{ color: "#fca311", fontSize: "0.95rem", fontWeight: 600 }}>
            Real-Time Venue Availability, Conflict Detection & Campus Event Scheduling
          </p>
        </div>
        <button
          className="btn-primary-action"
          onClick={() => setActiveTab("request")}
          style={{ background: "#fca311", color: "#1e0201", fontWeight: 800, border: "none" }}
        >
          ⚡ Request Facility Booking
        </button>
      </div>

      {/* TAB NAVIGATION PILLS */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div className="role-switcher-pill" style={{ padding: "5px", borderRadius: "14px", background: "#f1f5f9", border: "1px solid #cbd5e1", display: "inline-flex", gap: "6px" }}>
          <button
            className={`role-tab ${activeTab === "catalog" ? "active" : ""}`}
            onClick={() => setActiveTab("catalog")}
            style={{
              padding: "8px 18px",
              fontSize: "0.88rem",
              fontWeight: 700,
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              background: activeTab === "catalog" ? "#a80f0a" : "transparent",
              color: activeTab === "catalog" ? "#ffffff" : "#475569"
            }}
          >
            🏛️ Campus Facilities Catalog
          </button>
          <button
            className={`role-tab ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
            style={{
              padding: "8px 18px",
              fontSize: "0.88rem",
              fontWeight: 700,
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              background: activeTab === "history" ? "#a80f0a" : "transparent",
              color: activeTab === "history" ? "#ffffff" : "#475569"
            }}
          >
            📝 Booking History ({requests.length})
          </button>
          <button
            className={`role-tab ${activeTab === "request" ? "active" : ""}`}
            onClick={() => setActiveTab("request")}
            style={{
              padding: "8px 18px",
              fontSize: "0.88rem",
              fontWeight: 700,
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              background: activeTab === "request" ? "#a80f0a" : "transparent",
              color: activeTab === "request" ? "#ffffff" : "#475569"
            }}
          >
            ⚡ Request Facility Booking
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: CAMPUS FACILITIES CATALOG (CLEAN: NO SLOTS DISPLAYED)     */}
      {/* ============================================================== */}
      {activeTab === "catalog" && (
        <div className="panel">
          <div className="panel-header" style={{ marginBottom: "18px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "1.2rem", color: "#0f172a" }}>
                🏛️ Official Campus Facilities Directory
              </h3>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.84rem", color: "#64748b" }}>
                1 Central Auditorium + 6 Department-Wise Seminar Halls with verified seating capacities.
              </p>
            </div>
            <span className="panel-badge">{venues.length} Facilities</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
            {venues.map((v) => (
              <div
                key={v.id}
                style={{
                  background: "#ffffff",
                  border: "1.5px solid #e2e8f0",
                  borderRadius: "16px",
                  padding: "20px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                    <h4 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 800, color: "#0f172a" }}>{v.name}</h4>
                    <span className={`badge ${v.type === "Centralised" ? "badge-central" : "badge-dept"}`}>
                      {v.type}
                    </span>
                  </div>

                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", padding: "8px 12px", borderRadius: "10px", marginBottom: "12px", display: "flex", justifyContent: "space-between" }}>
                    <span style={{ fontSize: "0.85rem", color: "#475569", fontWeight: 600 }}>Capacity:</span>
                    <span style={{ fontSize: "0.95rem", fontWeight: 800, color: "#0f172a" }}>{v.capacity} seats</span>
                  </div>

                  <div style={{ fontSize: "0.85rem", color: "#334155", marginBottom: "12px" }}>
                    <strong>Department:</strong><br />
                    <span style={{ color: "#64748b" }}>{v.department}</span>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "16px" }}>
                    <span style={{ background: "#f1f5f9", padding: "3px 8px", borderRadius: "6px", fontSize: "0.78rem", fontWeight: 600, color: "#475569" }}>📽️ Projector</span>
                    <span style={{ background: "#f1f5f9", padding: "3px 8px", borderRadius: "6px", fontSize: "0.78rem", fontWeight: 600, color: "#475569" }}>🎤 Sound/Mic</span>
                    <span style={{ background: "#f1f5f9", padding: "3px 8px", borderRadius: "6px", fontSize: "0.78rem", fontWeight: 600, color: "#475569" }}>❄️ AC</span>
                    {v.type === "Centralised" && <span style={{ background: "#fef3c7", color: "#92400e", padding: "3px 8px", borderRadius: "6px", fontSize: "0.78rem", fontWeight: 700 }}>⭐ InfoCell AV</span>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleStartBookingForVenue(v.name)}
                  style={{
                    background: "#f8fafc",
                    border: "1.5px solid #cbd5e1",
                    color: "#0f172a",
                    padding: "10px",
                    borderRadius: "10px",
                    fontWeight: 700,
                    fontSize: "0.88rem",
                    cursor: "pointer",
                    width: "100%"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#2563eb"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "#2563eb"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#0f172a"; e.currentTarget.style.borderColor = "#cbd5e1"; }}
                >
                  ⚡ Request Booking for This Facility
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: BOOKING HISTORY                                         */}
      {/* ============================================================== */}
      {activeTab === "history" && (
        <div>
          {/* Stats Ribbon */}
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>📋</div>
              <div>
                <div className="stat-value">{requests.length}</div>
                <div className="stat-label">Total Booking Requests</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: "#fffbeb", color: "#d97706" }}>⏳</div>
              <div>
                <div className="stat-value">{requests.filter((r) => r.status.includes("Review") || r.status.includes("Head")).length}</div>
                <div className="stat-label">Pending Review</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: "#ecfdf5", color: "#059669" }}>✅</div>
              <div>
                <div className="stat-value">{requests.filter((r) => r.status === "Confirmed").length}</div>
                <div className="stat-label">Confirmed Reservations</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: "#f5f3ff", color: "#7c3aed" }}>🏛️</div>
              <div>
                <div className="stat-value">{venues.length}</div>
                <div className="stat-label">Campus Venues</div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3><span>📝</span> My Submitted Booking History</h3>
              <span className="panel-badge">{requests.length} Records</span>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Request ID</th>
                    <th>Event / Activity</th>
                    <th>Facility</th>
                    <th>Date & Time Window</th>
                    <th>Attendees</th>
                    <th>Approval Stage</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id}>
                      <td><b style={{ color: "#2563eb" }}>{req.id}</b></td>
                      <td>
                        <strong>{req.eventName}</strong>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>By: {req.requesterName}</div>
                      </td>
                      <td>
                        <strong>{req.facilityName}</strong>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>{req.facilityType}</div>
                      </td>
                      <td>
                        <b>📅 {req.date}</b>
                        <div style={{ fontSize: "0.78rem", color: "#0284c7", fontWeight: 700 }}>
                          ⏰ {req.timeDisplay || req.timeSlot}
                        </div>
                      </td>
                      <td><b>{req.attendees}</b> seats</td>
                      <td style={{ fontSize: "0.8rem", color: "#475569", fontWeight: 600 }}>{req.currentStage}</td>
                      <td>
                        <span className={`badge ${req.status === "Confirmed" ? "badge-confirmed" : req.status === "Rejected" ? "badge-rejected" : "badge-pending"}`}>
                          {req.status}
                        </span>
                      </td>
                      <td>
                        <div className="btn-group">
                          <button className="btn-sm btn-details" onClick={() => setSelectedReq(req)}>Details</button>
                          {req.status === "Under Review" && (
                            <button className="btn-sm btn-reject" onClick={() => handleCancelRequest(req.id)}>Cancel</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 3: REQUEST FACILITY (TIME-BASED DYNAMIC AVAILABILITY)      */}
      {/* ============================================================== */}
      {activeTab === "request" && (
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3 style={{ margin: 0, fontSize: "1.15rem", color: "#0f172a" }}>
                ⚡ Request Facility (Real-Time Availability & Capacity Matching)
              </h3>
              <p style={{ margin: "4px 0 0 0", fontSize: "0.84rem", color: "#64748b" }}>
                Specify event timing and capacity. The system checks all 7 facilities and calculates next ready times.
              </p>
            </div>
            <button className="btn-sm btn-details" onClick={() => setActiveTab("history")}>
              View Booking History
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: "24px", padding: "10px 0" }}>
            {/* LEFT COLUMN: FORM */}
            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "20px" }}>
              <h4 style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a", marginTop: 0, marginBottom: "14px" }}>
                1. Event Timing & Capacity Requirements
              </h4>

              <div className="form-group" style={{ marginBottom: "12px" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "4px" }}>Event Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="e.g. National Symposium"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "12px" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "4px" }}>Event Date *</label>
                <input
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                <div className="form-group">
                  <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "4px" }}>Start Time *</label>
                  <input
                    type="time"
                    className="form-control"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "4px" }}>End Time *</label>
                  <input
                    type="time"
                    className="form-control"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "12px" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "4px" }}>Expected Attendees (Capacity) *</label>
                <input
                  type="number"
                  className="form-control"
                  value={attendees}
                  min={10}
                  max={600}
                  onChange={(e) => setAttendees(parseInt(e.target.value, 10) || 0)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "12px" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 700, display: "block", marginBottom: "4px" }}>Event Purpose & Agenda *</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Describe the event agenda..."
                  required
                />
              </div>

              {!isTimeValid && (
                <div style={{ padding: "10px 14px", borderRadius: "8px", fontSize: "0.85rem", fontWeight: 700, background: "#fef2f2", color: "#991b1b", border: "1px solid #fecaca" }}>
                  ⚠️ Invalid Time: Start time must be strictly earlier than End time (minimum 30 minutes).
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: REAL-TIME RESULTS */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <h4 style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  2. Live Facilities Availability Analysis
                </h4>
                <span className="badge badge-confirmed" style={{ background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>
                  Real-Time Engine
                </span>
              </div>

              <div style={{ fontSize: "0.82rem", color: "#64748b", marginBottom: "14px" }}>
                Evaluating all 7 facilities for <b>{date}</b> ({minutesToDisplayTime(sMin)} – {minutesToDisplayTime(eMin)}, {attendees} attendees)
              </div>

              {/* AVAILABLE FACILITIES */}
              {availableVenues.length > 0 && (
                <div>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#059669", marginBottom: "10px" }}>
                    🟢 Available Facilities ({availableVenues.length} Ready)
                  </div>
                  {availableVenues.map((v) => {
                    const isSel = selectedFacility && selectedFacility.name === v.name;
                    return (
                      <div
                        key={v.id}
                        onClick={() => setSelectedFacility(v)}
                        style={{
                          background: isSel ? "#ecfdf5" : "#f0fdf4",
                          border: isSel ? "2px solid #059669" : "2px solid #86efac",
                          boxShadow: isSel ? "0 0 0 3px rgba(5, 150, 105, 0.25)" : "none",
                          borderRadius: "14px",
                          padding: "16px",
                          marginBottom: "12px",
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center"
                        }}
                      >
                        <div>
                          <h4 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "#0f172a" }}>{v.name}</h4>
                          <div style={{ fontSize: "0.8rem", color: "#475569", marginTop: "2px" }}>
                            {v.type} | Dept: <b>{v.department}</b> | Capacity: <b>{v.capacity} seats</b>
                          </div>
                          <div style={{ fontSize: "0.8rem", color: "#059669", fontWeight: 700, marginTop: "4px" }}>
                            ✓ Zero Conflicts • Completely Available for Selected Time Window
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn-sm btn-approve"
                          style={{ padding: "6px 14px", fontSize: "0.82rem" }}
                        >
                          {isSel ? "✓ Selected" : "Select Facility"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* BUSY FACILITIES WITH READY-TO-USE TIME */}
              {busyVenues.length > 0 && (
                <div style={{ marginTop: "16px" }}>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#dc2626", marginBottom: "10px" }}>
                    🔴 Busy / Conflicted Facilities ({busyVenues.length})
                  </div>
                  {busyVenues.map((item) => (
                    <div
                      key={item.venue.id}
                      style={{
                        background: "#fef2f2",
                        border: "2px solid #fecaca",
                        borderRadius: "14px",
                        padding: "16px",
                        marginBottom: "12px"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <h4 style={{ margin: 0, fontSize: "1rem", fontWeight: 800, color: "#0f172a" }}>{item.venue.name}</h4>
                          <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                            Capacity: <b>{item.venue.capacity} seats</b> | {item.venue.department}
                          </div>
                          <div style={{ fontSize: "0.82rem", color: "#991b1b", fontWeight: 700, marginTop: "4px" }}>
                            ⚠️ Clash with "{item.clashEvent}" ({item.clashTime})
                          </div>
                        </div>
                        <span className="badge badge-rejected">Busy / Conflicted</span>
                      </div>
                      <div style={{ marginTop: "8px", padding: "8px 12px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "8px", fontSize: "0.84rem", color: "#92400e", fontWeight: 700 }}>
                        💡 Ready to Use: Available on <u>{item.readyDate}</u> from <b>{item.readyTime} onwards</b>.
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* INSUFFICIENT CAPACITY */}
              {ineligibleVenues.length > 0 && (
                <div style={{ marginTop: "16px" }}>
                  <div style={{ fontSize: "0.95rem", fontWeight: 800, color: "#64748b", marginBottom: "10px" }}>
                    ⚪ Insufficient Capacity ({ineligibleVenues.length} Facilities)
                  </div>
                  {ineligibleVenues.map((item) => (
                    <div
                      key={item.venue.id}
                      style={{
                        background: "#f8fafc",
                        border: "1.5px solid #e2e8f0",
                        borderRadius: "12px",
                        padding: "12px 16px",
                        marginBottom: "8px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <div>
                        <h4 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "#475569" }}>{item.venue.name}</h4>
                        <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
                          Max Seating: <b>{item.venue.capacity} seats</b> (Requires {attendees})
                        </div>
                      </div>
                      <span className="badge badge-dept" style={{ background: "#f1f5f9", color: "#64748b" }}>
                        Capacity Too Small
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* SUBMIT BUTTON SECTION */}
              {selectedFacility && (
                <div style={{ marginTop: "20px", padding: "16px", background: "#ffffff", border: "1.5px solid #cbd5e1", borderRadius: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: "0.8rem", color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Selected Facility:</div>
                    <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#0f172a" }}>
                      {selectedFacility.name} ({selectedFacility.capacity} seats | {selectedFacility.type})
                    </div>
                  </div>
                  <button
                    type="button"
                    style={{
                      background: "linear-gradient(135deg, #a80f0a 0%, #450301 100%)",
                      color: "#ffffff",
                      border: "none",
                      padding: "11px 24px",
                      borderRadius: "12px",
                      fontWeight: 800,
                      fontSize: "0.92rem",
                      cursor: "pointer",
                      boxShadow: "0 4px 15px rgba(168, 15, 10, 0.3)"
                    }}
                    onClick={handleSubmitBooking}
                  >
                    ✓ Submit Booking Request for Review
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {selectedReq && (
        <div className="modal-overlay" style={{ display: "flex" }}>
          <div className="modal-card">
            <div className="modal-header">
              <h3 style={{ margin: 0, fontSize: "1.15rem", color: "#0f172a" }}>Request Details – {selectedReq.id}</h3>
              <button onClick={() => setSelectedReq(null)} style={{ background: "none", border: "none", fontSize: "1.4rem", cursor: "pointer" }}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: "8px" }}><strong>Event:</strong> {selectedReq.eventName}</p>
              <p style={{ marginBottom: "8px" }}><strong>Facility:</strong> {selectedReq.facilityName} ({selectedReq.facilityType})</p>
              <p style={{ marginBottom: "8px" }}><strong>Requester:</strong> {selectedReq.requesterName}</p>
              <p style={{ marginBottom: "8px" }}><strong>Date:</strong> 📅 {selectedReq.date}</p>
              <p style={{ marginBottom: "8px" }}><strong>Time Window:</strong> ⏰ {selectedReq.timeDisplay || selectedReq.timeSlot}</p>
              <p style={{ marginBottom: "8px" }}><strong>Attendees:</strong> {selectedReq.attendees} participants</p>
              <p style={{ marginBottom: "8px" }}><strong>Purpose:</strong> {selectedReq.purpose}</p>
              <p style={{ marginBottom: "8px" }}><strong>Approval Stage:</strong> {selectedReq.currentStage}</p>
              <p style={{ marginBottom: "8px" }}>
                <strong>Status:</strong>{" "}
                <span className={`badge ${selectedReq.status === "Confirmed" ? "badge-confirmed" : selectedReq.status === "Rejected" ? "badge-rejected" : "badge-pending"}`}>
                  {selectedReq.status}
                </span>
              </p>
              <p style={{ marginBottom: "8px" }}><strong>Audit Trail:</strong> {selectedReq.remarks || "No remarks recorded"}</p>
            </div>
            <div className="modal-footer">
              <button className="btn-sm btn-details" onClick={() => setSelectedReq(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
