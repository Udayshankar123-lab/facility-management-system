import React, { useState } from "react";
import "./Dashboard.css";

export default function FacilityManagerDashboard({ requests, setRequests, venues }) {
  const [selectedReq, setSelectedReq] = useState(null);
  const [rejectModalReq, setRejectModalReq] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  // Filter centralised requests
  const centralRequests = requests.filter((r) => r.facilityType === "Centralised");
  const pendingFM = centralRequests.filter((r) => r.status === "Under Review");
  const forwardedCM = centralRequests.filter((r) => r.status === "Pending C&M Head");
  const confirmedCentral = centralRequests.filter((r) => r.status === "Confirmed");

  // Handler: Approve & Forward to C&M Head
  const handleApproveAndForward = (req) => {
    if (
      window.confirm(
        `Approve and forward request ${req.id} (${req.eventName} for ${req.facilityName}) to the C&M Head for final approval?`
      )
    ) {
      setRequests(
        requests.map((r) =>
          r.id === req.id
            ? {
                ...r,
                status: "Pending C&M Head",
                currentStage: "Pending C&M Head Final Approval",
                remarks: "Approved by Facility Manager; Forwarded to C&M Head."
              }
            : r
        )
      );
      alert(`Request ${req.id} approved and successfully forwarded to C&M Head!`);
    }
  };

  // Handler: Reject Request with reason
  const handleRejectSubmit = (e) => {
    e.preventDefault();
    if (!rejectReason) {
      alert("Please provide a reason for rejection.");
      return;
    }

    setRequests(
      requests.map((r) =>
        r.id === rejectModalReq.id
          ? {
              ...r,
              status: "Rejected",
              currentStage: "Rejected by Facility Manager",
              remarks: `Rejected by Facility Manager: ${rejectReason}`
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
      <div className="dashboard-header" style={{ background: "linear-gradient(135deg, #0d9488 0%, #115e59 100%)" }}>
        <div className="header-info">
          <h1>Facility Manager Portal</h1>
          <p>Centralised Facilities Operations & First-Tier Review (KLE Tech Auditorium & Central Halls)</p>
        </div>
        <div style={{ zIndex: 2, background: "rgba(255,255,255,0.15)", padding: "10px 18px", borderRadius: "12px" }}>
          <b>Scope:</b> Centralised Campus Venues
        </div>
      </div>

      {/* METRICS ROW */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div>
            <div className="stat-title">Pending FM Review</div>
            <div className="stat-value">{pendingFM.length}</div>
          </div>
          <div className="metric-icon metric-amber">⏳</div>
        </div>

        <div className="metric-card">
          <div>
            <div className="stat-title">Forwarded to C&M Head</div>
            <div className="stat-value">{forwardedCM.length}</div>
          </div>
          <div className="metric-icon metric-purple">➡️</div>
        </div>

        <div className="metric-card">
          <div>
            <div className="stat-title">Confirmed Central Bookings</div>
            <div className="stat-value">{confirmedCentral.length}</div>
          </div>
          <div className="metric-icon metric-green">🏛️</div>
        </div>

        <div className="metric-card">
          <div>
            <div className="stat-title">Central Venues Monitored</div>
            <div className="stat-value">{venues.filter((v) => v.type === "Centralised").length}</div>
          </div>
          <div className="metric-icon metric-blue">📊</div>
        </div>
      </div>

      {/* PENDING APPROVAL TABLE */}
      <div className="panel">
        <div className="panel-header">
          <h3>
            <span>📥</span> Centralised Facility Requests Awaiting Review
          </h3>
          <span className="panel-badge">{pendingFM.length} Action Needed</span>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Req ID</th>
                <th>Event / Activity</th>
                <th>Requested Facility</th>
                <th>Date & Slot</th>
                <th>Attendees</th>
                <th>DSA Conflict Check</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingFM.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "24px", color: "#64748b" }}>
                    🎉 No pending requests in queue! All centralized facility bookings are up to date.
                  </td>
                </tr>
              ) : (
                pendingFM.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <b style={{ color: "#0f766e" }}>{req.id}</b>
                    </td>
                    <td>
                      <strong>{req.eventName}</strong>
                      <div style={{ fontSize: "0.78rem", color: "#64748b" }}>By: {req.requesterName}</div>
                    </td>
                    <td>
                      <span className="badge badge-central">{req.facilityName}</span>
                    </td>
                    <td>
                      <div>📅 {req.date}</div>
                      <div style={{ fontSize: "0.78rem", color: "#64748b" }}>⏰ {req.timeSlot}</div>
                    </td>
                    <td>
                      <b>{req.attendees}</b> seats
                    </td>
                    <td>
                      <span className="badge badge-confirmed">✓ No Overlap</span>
                    </td>
                    <td>
                      <div className="btn-group">
                        <button
                          className="btn-sm btn-forward"
                          title="Forward to C&M Head"
                          onClick={() => handleApproveAndForward(req)}
                        >
                          Approve & Forward ➔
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

      {/* PROCESSED & ACTIVE CENTRAL BOOKINGS */}
      <div className="panel">
        <div className="panel-header">
          <h3>
            <span>📋</span> Forwarded & Confirmed Central Bookings History
          </h3>
          <span className="panel-badge">{centralRequests.length - pendingFM.length} processed</span>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Req ID</th>
                <th>Event Name</th>
                <th>Facility</th>
                <th>Date & Slot</th>
                <th>Stage / Authority</th>
                <th>Status</th>
                <th>AV Support Dispatch</th>
              </tr>
            </thead>
            <tbody>
              {centralRequests
                .filter((r) => r.status !== "Under Review")
                .map((req) => (
                  <tr key={req.id}>
                    <td>
                      <b>{req.id}</b>
                    </td>
                    <td>{req.eventName}</td>
                    <td>{req.facilityName}</td>
                    <td>
                      {req.date} ({req.timeSlot})
                    </td>
                    <td>{req.currentStage}</td>
                    <td>
                      <span
                        className={`badge ${
                          req.status === "Confirmed"
                            ? "badge-confirmed"
                            : req.status === "Rejected"
                            ? "badge-rejected"
                            : "badge-forwarded"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: "0.82rem", fontWeight: "600", color: "#0284c7" }}>
                        {req.facilityName.includes("Auditorium")
                          ? "🎧 InfoCell Coordinator"
                          : "🏢 Department AV Team"}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* REJECT MODAL */}
      {rejectModalReq && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header" style={{ background: "#fef2f2" }}>
              <h3 style={{ color: "#991b1b" }}>Reject Central Request – {rejectModalReq.id}</h3>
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
                  You are rejecting the booking for <strong>{rejectModalReq.eventName}</strong> at{" "}
                  <strong>{rejectModalReq.facilityName}</strong> on <strong>{rejectModalReq.date}</strong>.
                </p>
                <div className="form-group">
                  <label>Reason for Rejection (Mandatory)</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="e.g. Venue is reserved for University Annual Convocation rehearsal / Maintenance underway..."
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
                  Confirm Rejection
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
                <strong>Facility:</strong> {selectedReq.facilityName}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Requester:</strong> {selectedReq.requesterName}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Date & Time Slot:</strong> {selectedReq.date} ({selectedReq.timeSlot})
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Audience Count:</strong> {selectedReq.attendees} seats
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Purpose:</strong> {selectedReq.purpose}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>AV Requirements:</strong>{" "}
                {selectedReq.avRequired?.length > 0 ? selectedReq.avRequired.join(", ") : "Standard facility setup"}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Status:</strong> {selectedReq.status} ({selectedReq.currentStage})
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Audit Notes:</strong> {selectedReq.remarks}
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
