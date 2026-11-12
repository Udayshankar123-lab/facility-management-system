import React, { useState } from "react";
import "./Dashboard.css";

export default function HodDashboard({ requests, setRequests, venues }) {
  const [selectedReq, setSelectedReq] = useState(null);
  const [rejectModalReq, setRejectModalReq] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  // Filter departmental requests (e.g., CSE)
  const deptRequests = requests.filter((r) => r.facilityType === "Departmental");
  const pendingHOD = deptRequests.filter((r) => r.status === "Under Review");
  const confirmedDept = deptRequests.filter((r) => r.status === "Confirmed");
  const rejectedDept = deptRequests.filter((r) => r.status === "Rejected");

  // Handler: Single-tier HOD Academic Approval
  const handleApprove = (req) => {
    if (
      window.confirm(
        `Grant final academic approval for request ${req.id} (${req.eventName} at ${req.facilityName})? This will confirm the booking and dispatch AV coordination to the Department Representative.`
      )
    ) {
      setRequests(
        requests.map((r) =>
          r.id === req.id
            ? {
                ...r,
                status: "Confirmed",
                currentStage: "Academic Approval Granted (Final)",
                remarks: "Approved by Head of Department. AV support dispatched to CSE Department Representative."
              }
            : r
        )
      );
      alert(`Booking ${req.id} confirmed successfully! Notification and AV request dispatched.`);
    }
  };

  // Handler: HOD Rejection
  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (!rejectReason) {
      alert("Please enter a reason for rejection.");
      return;
    }

    setRequests(
      requests.map((r) =>
        r.id === rejectModalReq.id
          ? {
              ...r,
              status: "Rejected",
              currentStage: "Rejected by Head of Department",
              remarks: `Rejected by HOD: ${rejectReason}`
            }
          : r
      )
    );

    alert(`Request ${rejectModalReq.id} has been rejected.`);
    setRejectModalReq(null);
    setRejectReason("");
  };

  return (
    <div className="dashboard-container">
      {/* HEADER BANNER */}
      <div className="dashboard-header" style={{ background: "linear-gradient(135deg, #be123c 0%, #881337 100%)" }}>
        <div className="header-info">
          <h1>Head of Department Portal</h1>
          <p>Department of Computer Science & Engineering — Academic & Department Venue Governance</p>
        </div>
        <div style={{ zIndex: 2, background: "rgba(255,255,255,0.15)", padding: "10px 18px", borderRadius: "12px" }}>
          <b>Scope:</b> CSE Labs & Department Seminar Halls
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div>
            <div className="stat-title">Pending HOD Approval</div>
            <div className="stat-value">{pendingHOD.length}</div>
          </div>
          <div className="metric-icon metric-amber">⏳</div>
        </div>

        <div className="metric-card">
          <div>
            <div className="stat-title">Confirmed Dept Events</div>
            <div className="stat-value">{confirmedDept.length}</div>
          </div>
          <div className="metric-icon metric-green">🎓</div>
        </div>

        <div className="metric-card">
          <div>
            <div className="stat-title">Rejected / Conflicts</div>
            <div className="stat-value">{rejectedDept.length}</div>
          </div>
          <div className="metric-icon metric-red">🚫</div>
        </div>

        <div className="metric-card">
          <div>
            <div className="stat-title">Managed Labs & Halls</div>
            <div className="stat-value">{venues.filter((v) => v.type === "Departmental").length}</div>
          </div>
          <div className="metric-icon metric-blue">🖥️</div>
        </div>
      </div>

      {/* PENDING APPROVAL TABLE */}
      <div className="panel">
        <div className="panel-header">
          <h3>
            <span>📥</span> Departmental Facility Requests Pending HOD Decision
          </h3>
          <span className="panel-badge">{pendingHOD.length} Action Required</span>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Req ID</th>
                <th>Event / Activity</th>
                <th>Department Venue</th>
                <th>Date & Slot</th>
                <th>Audience</th>
                <th>Purpose</th>
                <th>Academic Sign-Off</th>
              </tr>
            </thead>
            <tbody>
              {pendingHOD.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "24px", color: "#64748b" }}>
                    🎉 No pending requests in queue! All departmental labs and seminar halls are clear.
                  </td>
                </tr>
              ) : (
                pendingHOD.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <b style={{ color: "#be123c" }}>{req.id}</b>
                    </td>
                    <td>
                      <strong>{req.eventName}</strong>
                      <div style={{ fontSize: "0.78rem", color: "#64748b" }}>By: {req.requesterName}</div>
                    </td>
                    <td>
                      <span className="badge badge-dept">{req.facilityName}</span>
                    </td>
                    <td>
                      <div>📅 {req.date}</div>
                      <div style={{ fontSize: "0.78rem", color: "#64748b" }}>⏰ {req.timeSlot}</div>
                    </td>
                    <td>
                      <b>{req.attendees}</b> students
                    </td>
                    <td>{req.purpose}</td>
                    <td>
                      <div className="btn-group">
                        <button
                          className="btn-sm btn-approve"
                          title="Grant Final Approval"
                          onClick={() => handleApprove(req)}
                        >
                          ✓ Approve (Final)
                        </button>
                        <button
                          className="btn-sm btn-reject"
                          onClick={() => {
                            setRejectModalReq(req);
                            setRejectReason("");
                          }}
                        >
                          Reject
                        </button>
                        <button className="btn-sm btn-details" onClick={() => setSelectedReq(req)}>
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DEPARTMENT FACILITIES MASTER STATUS */}
      <div className="panel">
        <div className="panel-header">
          <h3>
            <span>🔬</span> Department Facilities & Labs Weekly Timetable
          </h3>
          <span className="panel-badge">Curriculum vs Events</span>
        </div>

        <div className="schedule-grid">
          {venues
            .filter((v) => v.type === "Departmental")
            .map((v) => (
              <div key={v.id} className="venue-card">
                <div className="venue-header">
                  <h4>{v.name}</h4>
                  <span className="badge badge-dept">Cap: {v.capacity}</span>
                </div>
                <div className="venue-meta">Curriculum Class Slots & Special Events</div>
                <div>
                  <span className="slot-pill slot-booked">09:00 AM - 11:00 AM: B.Tech Sem V Lab Batch A</span>
                  <span className="slot-pill slot-booked">11:15 AM - 01:15 PM: B.Tech Sem V Lab Batch B</span>
                  <span className="slot-pill slot-free">02:00 PM - 05:00 PM: Open Slot for Events</span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* REJECT MODAL */}
      {rejectModalReq && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header" style={{ background: "#fef2f2" }}>
              <h3 style={{ color: "#991b1b" }}>Refuse Academic Approval – {rejectModalReq.id}</h3>
              <button
                onClick={() => setRejectModalReq(null)}
                style={{ background: "none", border: "none", fontSize: "1.4rem", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRejectSubmit}>
              <div className="modal-body">
                <p style={{ marginBottom: "14px", color: "#334155" }}>
                  Please specify the academic reason for refusing <strong>{rejectModalReq.eventName}</strong> at{" "}
                  <strong>{rejectModalReq.facilityName}</strong>.
                </p>
                <div className="form-group">
                  <label>Academic Refusal Justification</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="e.g. Regular semester practical laboratory examinations scheduled during this slot..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    required
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-sm btn-details" onClick={() => setRejectModalReq(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-sm btn-reject" style={{ padding: "10px 18px" }}>
                  Refuse Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {selectedReq && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h3>Request Details – {selectedReq.id}</h3>
              <button
                onClick={() => setSelectedReq(null)}
                style={{ background: "none", border: "none", fontSize: "1.4rem", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: "10px" }}>
                <strong>Event:</strong> {selectedReq.eventName}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Department Venue:</strong> {selectedReq.facilityName}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Requester:</strong> {selectedReq.requesterName}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Date & Time Slot:</strong> {selectedReq.date} ({selectedReq.timeSlot})
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Student Attendees:</strong> {selectedReq.attendees}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Purpose:</strong> {selectedReq.purpose}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Status:</strong> {selectedReq.status} ({selectedReq.currentStage})
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Remarks / Log:</strong> {selectedReq.remarks}
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-sm btn-details" onClick={() => setSelectedReq(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
