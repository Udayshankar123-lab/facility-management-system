let sbClient = null;
let realtimeActive = false;

function readStore(name) {
  try {
    return JSON.parse(localStorage.getItem("fms_" + name) || "[]");
  } catch {
    return [];
  }
}

function saveStore(name, rows) {
  localStorage.setItem("fms_" + name, JSON.stringify(rows));
}

function getStoredDepartments() {
  return readStore("departments");
}

function getAcademicDepartments() {
  return readStore("departments").filter(d => d.isAcademic !== false);
}

function getStoredFacilities() {
  return readStore("facilities");
}

function getStoredRequests() {
  return readStore("requests");
}

function getStoredNotifications() {
  return readStore("notifications");
}

function getSupabaseClient() {
  if (sbClient) return sbClient;
  const cfg = window.SUPABASE_CONFIG;
  if (!cfg || !cfg.url || !cfg.anonKey || !window.supabase) return null;

  sbClient = window.supabase.createClient(cfg.url, cfg.anonKey);
  if (!realtimeActive) {
    realtimeActive = true;
    const ch = sbClient.channel("fms-live");
    for (const tbl of ["facility", "department", "users", "booking_request", "notification"]) {
      ch.on("postgres_changes", { event: "*", schema: "public", table: tbl }, () => syncFromSupabase());
    }
    ch.subscribe();
  }
  return sbClient;
}

const DEPT_ORDER = [
  "DEPT_CSE", "DEPT_CSAI", "DEPT_EC", "DEPT_EEE", "DEPT_EC_VLSI", "DEPT_ME",
  "DEPT_CV", "DEPT_AR", "DEPT_ARCH", "DEPT_BT", "DEPT_SMSR", "DEPT_CM",
  "DEPT_ITCELL", "DEPT_PLACEMENT", "DEPT_OTHER"
];

async function syncFromSupabase() {
  const sb = getSupabaseClient();
  if (!sb) return false;

  const [dRes, fRes, uRes, rRes, nRes] = await Promise.all([
    sb.from("department").select("*"),
    sb.from("facility").select("*"),
    sb.from("users").select("user_id,name,email,department_id,role_id"),
    sb.from("booking_request").select("*").order("submitted_at", { ascending: false }),
    sb.from("notification").select("*").order("timestamp", { ascending: false })
  ]);

  let depts = readStore("departments");
  if (dRes.data && dRes.data.length) {
    depts = [...dRes.data]
      .sort((a, b) => {
        const ia = DEPT_ORDER.indexOf(a.department_id);
        const ib = DEPT_ORDER.indexOf(b.department_id);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      })
      .map(d => ({
        Department_ID: d.department_id,
        Department_Name: d.department_name,
        shortCode: d.short_code || d.department_id,
        ownsFacility: Boolean(d.owns_facility),
        isAcademic: !["DEPT_CM", "DEPT_ITCELL"].includes(d.department_id),
        isPriorityDept: d.department_id === "DEPT_PLACEMENT"
      }));
    saveStore("departments", depts);
  }

  if (fRes.data && fRes.data.length) {
    const facs = [...fRes.data]
      .sort((a, b) => a.facility_id.localeCompare(b.facility_id))
      .map(f => {
        const dept = depts.find(d => d.Department_ID === f.department_id);
        const isCentral = Boolean(f.is_centralized);
        return {
          Facility_ID: f.facility_id,
          id: f.facility_id,
          Facility_Name: f.facility_name,
          name: f.facility_name,
          Capacity: Number(f.capacity),
          capacity: Number(f.capacity),
          Is_Centralized: isCentral,
          type: isCentral ? "Centralised" : "Departmental",
          Department_ID: f.department_id,
          department: isCentral ? "C&M Cell" : (dept ? dept.Department_Name : f.department_id),
          deptShortCode: isCentral ? "C&M" : (dept ? dept.shortCode : f.department_id)
        };
      });
    saveStore("facilities", facs);
  }

  if (uRes.data) {
    saveStore("users", uRes.data.map(u => ({
      User_ID: u.user_id,
      Name: u.name,
      Email: u.email,
      Department_ID: u.department_id,
      Role_ID: u.role_id
    })));
  }

  if (rRes.data) {
    saveStore("requests", rRes.data.map(r => {
      const slot = r.time_display || `${r.start_time} - ${r.end_time}`;
      return {
        ...r,
        id: r.request_id,
        Request_ID: r.request_id,
        User_ID: r.user_id,
        Facility_ID: r.facility_id,
        Booking_Date: r.booking_date || "",
        date: r.booking_date || "",
        Start_Time: r.start_time,
        startTime: r.start_time,
        End_Time: r.end_time,
        endTime: r.end_time,
        eventName: r.event_name,
        Status: r.status,
        submittedAt: r.submitted_at,
        timeDisplay: slot,
        timeSlot: slot,
        facilityName: r.facility_name,
        facilityType: r.facility_type,
        requesterName: r.requester_name,
        currentStage: r.current_stage,
        forwardedTo: r.forwarded_to,
        avSupportAuthority: r.av_support_authority,
        avStatus: r.av_status,
        isOverbookedByPlacement: (r.remarks || "").toLowerCase().includes("placement") || (r.current_stage || "").toLowerCase().includes("overbooked")
      };
    }));
  }

  if (nRes.data) saveStore("notifications", nRes.data);

  window.dispatchEvent(new CustomEvent("fms-sync"));
  return true;
}

async function pullBootstrapFromServer() {
  if (getSupabaseClient()) {
    return syncFromSupabase();
  }
  try {
    const res = await fetch("/api/bootstrap", { cache: "no-store" });
    if (!res.ok) return false;
    const data = await res.json();
    for (const k of ["departments", "facilities", "users", "requests", "notifications"]) {
      if (data[k]) saveStore(k, data[k]);
    }
    window.dispatchEvent(new CustomEvent("fms-sync"));
    return true;
  } catch {
    return false;
  }
}

async function apiAuthenticate(email, password) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const sb = getSupabaseClient();
  if (!sb) {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail, password })
    });
    const data = await res.json();
    return res.ok && data.ok ? { ok: true, user: data.user } : { ok: false, error: data.error || "Invalid email or password." };
  }

  const { data: u } = await sb
    .from("users")
    .select("user_id,name,email,password,department_id,role_id")
    .ilike("email", cleanEmail)
    .maybeSingle();

  if (!u || password !== u.password) {
    return { ok: false, error: "Invalid email or password." };
  }

  await syncFromSupabase();
  const dept = getStoredDepartments().find(d => d.Department_ID === u.department_id);
  let role = "user";
  let routePage = "student-coordinator.html";
  if (u.role_id === "R_FM") {
    role = "fm";
    routePage = "facility-manager.html";
  } else if (u.role_id === "R_HOD") {
    if (cleanEmail === "cm.head@kletech.ac.in") {
      role = "cm";
      routePage = "cm.html";
    } else if (cleanEmail === "infocell@kletech.ac.in") {
      role = "av";
      routePage = "infocell.html";
    } else {
      role = "hod";
      routePage = "hod.html";
    }
  }

  return {
    ok: true,
    user: {
      userId: u.user_id,
      name: u.name,
      email: u.email,
      role,
      roleId: u.role_id,
      deptId: u.department_id,
      dept: dept ? dept.Department_Name : u.department_id,
      deptCode: dept ? dept.shortCode : "",
      isCMHead: cleanEmail === "cm.head@kletech.ac.in",
      routePage
    }
  };
}

function nextRequestId(rows) {
  let maxNum = 0;
  for (const r of rows) {
    const match = String(r.Request_ID || r.id || r.request_id || "").match(/^REQ-(?:FAC-)?(\d+)$/i);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n < 10000 && n > maxNum) maxNum = n;
    }
  }
  return `REQ-${String(maxNum + 1).padStart(3, "0")}`;
}

async function apiCreateBookingRequest(payload) {
  const sb = getSupabaseClient();
  if (!sb) {
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || "Booking failed." };
    await pullBootstrapFromServer();
    return { ok: true, request: data.request };
  }

  await syncFromSupabase();
  const requests = getStoredRequests();
  const facId = payload.facilityId || payload.Facility_ID;
  const fac = getStoredFacilities().find(f => f.id === facId);
  if (!fac) return { ok: false, error: "Facility not found." };
  if (payload.attendees > fac.capacity) return { ok: false, error: `Capacity exceeded: max ${fac.capacity} seats.` };

  const isPlacement = payload.requesterDeptId === "DEPT_PLACEMENT" || payload.isPlacementPriority;
  const isFMDirect = payload.requesterRole === "fm" || payload.requesterRole === "facility_manager" || payload.isFMDirect;
  const canOverride = Boolean(isPlacement || isFMDirect || payload.isOverride);

  const clash = requests.find(r =>
    r.Facility_ID === facId &&
    r.date === payload.date &&
    !["Rejected", "Cancelled"].includes(r.status) &&
    checkIntervalOverlap(payload.startTime, payload.endTime, r.startTime, r.endTime)
  );
  if (clash && !canOverride) {
    return { ok: false, error: `Slot conflict: '${fac.name}' is already booked for '${clash.eventName}' (${clash.timeDisplay}).` };
  }

  const isOverride = Boolean(clash && canOverride);
  const overriddenId = isOverride ? clash.id : (payload.overriddenRequestId || null);
  const { data: idRows } = await sb.from("booking_request").select("request_id");
  const newId = nextRequestId(idRows || requests);
  const ts = formatNowTimestamp();
  const timeDisp = `${minutesToDisplayTime(timeStringToMinutes(payload.startTime))} - ${minutesToDisplayTime(timeStringToMinutes(payload.endTime))}`;

  let status = "Under Review";
  let currentStage = fac.Is_Centralized ? "Pending Facility Manager Review" : `Pending HOD Approval (${fac.department})`;
  let forwardedTo = fac.Is_Centralized ? "Facility Manager (Shashidhar Patil)" : `${fac.deptShortCode || fac.department} HOD`;

  if (isFMDirect) {
    status = "Pending C&M Head";
    currentStage = isOverride ? `Pending C&M Head Final Approval (Administrative Override: ${overriddenId})` : "Pending C&M Head Final Approval";
    forwardedTo = "C&M Head (Er. B. R. Patil)";
  } else if (isOverride) {
    currentStage = `Placement Priority Review (Overriding ${overriddenId})`;
  }

  const remarks = payload.remarks || (isFMDirect
    ? "Direct booking initiated by Facility Manager; forwarded to C&M Head."
    : (isOverride ? `Placement priority booking overriding ${overriddenId}.` : `Submitted at ${ts}`));

  const row = {
    request_id: newId,
    user_id: payload.User_ID || payload.userId || "USR_SC_01",
    facility_id: facId,
    booking_date: payload.date,
    start_time: payload.startTime,
    end_time: payload.endTime,
    purpose: payload.purpose || payload.eventName,
    event_name: payload.eventName || "Campus Event",
    status,
    submitted_at: ts,
    time_display: timeDisp,
    attendees: Number(payload.attendees) || 100,
    facility_name: fac.name,
    facility_type: fac.type,
    requester_name: payload.requesterName,
    current_stage: currentStage,
    forwarded_to: forwardedTo,
    av_support_authority: facId === "FAC_01" ? "InfoCell Coordinator" : `${fac.deptShortCode} Department AV Support`,
    av_status: "Awaiting Approval",
    remarks
  };

  const { error } = await sb.from("booking_request").insert([row]);
  if (error) return { ok: false, error: error.message };

  await syncFromSupabase();
  return { ok: true, request: { ...payload, ...row, id: newId, Request_ID: newId, date: payload.date, facilityName: fac.name, submittedAt: ts, currentStage } };
}

async function apiSubmitDecision(reqId, action, opts = {}) {
  const sb = getSupabaseClient();
  if (!sb) {
    const res = await fetch(`/api/requests/${encodeURIComponent(reqId)}/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...opts })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || "Decision failed." };
    await pullBootstrapFromServer();
    return { ok: true, request: data.request };
  }

  const requests = getStoredRequests();
  const r = requests.find(x => x.id === reqId);
  if (!r) return { ok: false, error: "Request not found." };

  const ts = formatNowTimestamp();
  const isAud = r.Facility_ID === "FAC_01";
  const avAuth = isAud ? "InfoCell Coordinator" : `${r.facilityDeptId || "Department"} AV Support`;
  const confId = opts.cancelConflictingId || r.overriddenRequestId;

  let updates = {};
  let notif = null;

  if (action === "fm_approve") {
    updates = {
      status: "Pending C&M Head",
      current_stage: "Pending C&M Head Final Approval",
      forwarded_to: "C&M Head (Er. B. R. Patil)",
      remarks: confId ? `Verified by Facility Manager (${ts}) overriding ${confId}; forwarded to C&M Head.` : `Verified by Facility Manager (${ts}); forwarded to C&M Head.`
    };
  } else if (action === "cm_sanction" || action === "hod_approve") {
    const msg = `Approved by ${opts.actorName || "Authorized Approver"} (${ts}); routed to ${avAuth}.`;
    updates = {
      status: "Confirmed",
      av_status: isAud ? "Pending InfoCell AV" : "Pending Dept AV Support",
      current_stage: `Approved - Forwarded to ${avAuth} for AV Support`,
      remarks: msg
    };
    notif = { title: `Approved: ${reqId} (${r.facilityName})`, message: msg, type: "Approved" };
  } else if (action.endsWith("_reject")) {
    const msg = `Rejected (${ts}): ${opts.reason || "No remarks"}`;
    updates = { status: "Rejected", current_stage: "Rejected", remarks: msg };
    notif = { title: `Rejected: ${reqId} (${r.facilityName})`, message: msg, type: "Rejected" };
  } else if (action === "infocell_clear" || action === "dept_av_clear") {
    const msg = `AV setup cleared at ${ts} by ${opts.actorName || "AV Team"}.`;
    updates = {
      status: "AV Notified",
      av_status: action === "infocell_clear" ? "InfoCell AV Cleared" : "Dept AV Cleared",
      current_stage: `AV Support Ready (${opts.actorName || "AV Team"})`,
      remarks: msg
    };
    notif = { title: `AV Support Ready: ${reqId} (${r.facilityName})`, message: msg, type: "AV Ready" };
  } else if (action === "cancel") {
    updates = { status: "Rejected", current_stage: "Cancelled by Requester", remarks: `Cancelled at ${ts}.` };
  }

  await sb.from("booking_request").update(updates).eq("request_id", reqId);

  if ((action === "fm_approve" || action === "cm_sanction") && confId) {
    const confReq = requests.find(x => x.id === confId);
    if (confReq && !["Rejected", "Cancelled"].includes(confReq.status)) {
      await sb.from("booking_request").update({
        status: "Rejected",
        current_stage: "Rejected: Overbooked by Placement Cell",
        remarks: `Rejected: Venue allocated to Placement Cell for "${r.eventName || "Placement Drive"}".`
      }).eq("request_id", confId);

      await sb.from("notification").insert([{
        id: `NOTIF_${Date.now()}_conf`,
        title: `Booking Rejected: Overbooked by Placement Cell (${confReq.facilityName})`,
        message: `Your booking for ${confReq.facilityName} on ${confReq.date} (${confReq.timeDisplay}) for '${confReq.eventName}' was rejected for '${r.eventName}'.`,
        type: "Rejected",
        timestamp: ts,
        target_role: confReq.requesterRole || "user",
        target_email: confReq.requesterEmail || "",
        request_id: confId,
        read: false
      }]);
    }
  }

  await sb.from("approval").insert([{
    approval_id: `APP-${Date.now().toString().slice(-5)}`,
    request_id: reqId,
    approver_id: opts.actorUserId || "USR_FM_01",
    decision: action,
    review_date_time: ts,
    approver_name: opts.actorName || "Authorized Approver",
    remarks: updates.remarks || ""
  }]);

  if (notif) {
    await sb.from("notification").insert([{
      id: `NOTIF_${Date.now()}`,
      title: notif.title,
      message: notif.message,
      type: notif.type,
      timestamp: ts,
      target_role: r.requesterRole || "user",
      target_email: r.requesterEmail || "",
      request_id: reqId,
      read: false
    }]);
  }

  await syncFromSupabase();
  return { ok: true, request: { ...r, ...updates } };
}

async function apiMarkNotificationsRead(filter = {}) {
  const sb = getSupabaseClient();
  if (!sb) {
    await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(filter)
    }).catch(() => {});
    return;
  }
  if (filter.email) await sb.from("notification").update({ read: true }).eq("target_email", filter.email.toLowerCase());
  else if (filter.role) await sb.from("notification").update({ read: true }).eq("target_role", filter.role);
  else await sb.from("notification").update({ read: true }).eq("read", false);
  await syncFromSupabase();
}

function requirePortalAuth(allowedRoles) {
  try {
    const user = JSON.parse(sessionStorage.getItem("fms_user") || "null");
    if (!user || (allowedRoles && allowedRoles.length && !allowedRoles.includes(user.role))) {
      window.location.href = "index.html";
      return null;
    }
    return user;
  } catch {
    window.location.href = "index.html";
    return null;
  }
}

function portalLogout() {
  sessionStorage.removeItem("fms_user");
  window.location.href = "index.html";
}

function formatNowTimestamp() {
  const d = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const h = d.getHours();
  const pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}, ${pad(h % 12 || 12)}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${h >= 12 ? "PM" : "AM"}`;
}

function renderTimestampTimelineHtml(r) {
  const sub = r.submittedAt || r.submitted_at || "-";
  const fwd = r.fmReviewedAt || r.cmSanctionedAt || r.hodReviewedAt || r.forwardedAt;
  const avAt = r.avClearedAt || r.avForwardedAt;
  return `
    <div style="font-size:0.75rem; line-height:1.45; color:#334155;">
      <div><b>Submitted:</b> <span style="color:#0f172a; font-weight:700;">${sub}</span></div>
      ${fwd && fwd !== sub ? `<div><b>Processed:</b> <span style="color:#1e40af; font-weight:600;">${fwd}</span></div>` : ""}
      ${avAt ? `<div><b>AV Cleared:</b> <span style="color:#6d28d9; font-weight:600;">${avAt}</span></div>` : ""}
    </div>
  `;
}

function mountRequesterNotifications(navSelector, dashSelector, roleFilter, emailFilter) {
  const nav = document.querySelector(navSelector);
  const dash = document.querySelector(dashSelector);
  if (!nav || !dash) return;

  if (!document.getElementById("notifBellBtn")) {
    const btn = document.createElement("button");
    btn.id = "notifBellBtn";
    btn.type = "button";
    btn.style.cssText = "background:#fffbeb; color:#92400e; border:1px solid #fde68a; padding:7px 14px; border-radius:20px; font-size:0.82rem; font-weight:700; cursor:pointer;";
    btn.innerHTML = `Alerts <span id="notifUnreadBadge" style="background:#dc2626; color:#fff; border-radius:999px; padding:1px 7px; font-size:0.72rem; display:none;">0</span>`;
    btn.onclick = () => {
      const p = document.getElementById("requesterNotifPanel");
      if (p) p.style.display = p.style.display === "none" ? "block" : "none";
    };
    nav.insertBefore(btn, nav.querySelector(".btn-logout") || null);
  }

  if (!document.getElementById("requesterNotifPanel")) {
    const panel = document.createElement("div");
    panel.id = "requesterNotifPanel";
    panel.className = "panel";
    panel.style.cssText = "display:none; border:1.5px solid #fde68a; background:#fffdf5; margin-bottom:20px;";
    panel.innerHTML = `
      <div class="panel-header" style="margin-bottom:12px; padding-bottom:10px;">
        <div>
          <h3 style="margin:0; font-size:1rem;">Booking Notifications</h3>
          <p style="margin:2px 0 0 0; font-size:0.8rem; color:#64748b;">Updates on approvals, rejections, and AV readiness</p>
        </div>
        <button type="button" id="btnMarkNotifsRead" class="btn-sm btn-details">Mark All Read</button>
      </div>
      <div id="requesterNotifList" style="display:flex; flex-direction:column; gap:8px;"></div>
    `;
    const header = dash.querySelector(".dashboard-header");
    dash.insertBefore(panel, header ? header.nextSibling : dash.firstChild);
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

  const mine = getStoredNotifications().filter(n =>
    n.target_role === roleFilter || (emailFilter && (n.target_email || "").toLowerCase() === emailFilter.toLowerCase())
  );
  const unread = mine.filter(n => !n.read).length;
  badgeEl.style.display = unread > 0 ? "inline-block" : "none";
  if (unread > 0) badgeEl.innerText = unread;

  if (!mine.length) {
    panelEl.style.display = "none";
    return;
  }
  panelEl.style.display = "block";
  listEl.innerHTML = mine.slice(0, 6).map(n => {
    const isRej = n.type === "Rejected";
    const bg = n.read ? "#f8fafc" : (isRej ? "#fef2f2" : "#f0fdf4");
    const brd = isRej ? "#fecaca" : (n.read ? "#e2e8f0" : "#86efac");
    return `
      <div style="background:${bg}; border:1px solid ${brd}; border-radius:10px; padding:10px 14px; display:flex; justify-content:space-between; gap:12px;">
        <div>
          <div style="font-size:0.86rem; font-weight:800; color:#0f172a;">
            ${!n.read ? '<span style="display:inline-block;width:8px;height:8px;background:#ef4444;border-radius:50%;margin-right:6px;"></span>' : ""}${n.title}
          </div>
          <div style="font-size:0.8rem; color:#475569; margin-top:2px;">${n.message}</div>
        </div>
        <div style="font-size:0.74rem; color:#64748b; white-space:nowrap;">${n.timestamp || ""}</div>
      </div>
    `;
  }).join("");
}

function showToast(message, type = "info") {
  let box = document.getElementById("toastContainer");
  if (!box) {
    box = document.createElement("div");
    box.id = "toastContainer";
    box.className = "toast-container";
    document.body.appendChild(box);
  }
  const el = document.createElement("div");
  const bg = type === "success" ? "#059669" : (type === "error" ? "#dc2626" : "#1e293b");
  el.style.cssText = `background:${bg}; color:#fff; padding:12px 20px; border-radius:10px; font-weight:700; font-size:0.88rem; box-shadow:0 10px 25px rgba(0,0,0,0.25); pointer-events:auto; max-width:420px;`;
  el.innerText = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

function getStatusBadge(status) {
  if (status === "Confirmed" || status === "AV Notified") return "badge-confirmed";
  if (status === "Pending C&M Head") return "badge-forwarded";
  if (status === "Rejected") return "badge-rejected";
  return "badge-pending";
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = "none";
}

function evaluateVenuesForSlot(venues, requests, date, startTime, endTime, attendees) {
  const available = [];
  const busy = [];
  const underCapacity = [];

  for (const v of venues) {
    if (v.capacity < attendees) {
      underCapacity.push({ venue: v, reason: `Capacity insufficient: Venue accommodates ${v.capacity} seats (${attendees} requested).` });
      continue;
    }

    const clash = requests.find(r =>
      (r.Facility_ID === v.id || (r.facilityName || "").trim().toLowerCase() === v.name.trim().toLowerCase()) &&
      r.date === date &&
      !["Rejected", "Cancelled"].includes(r.status) &&
      checkIntervalOverlap(startTime, endTime, r.startTime, r.endTime)
    );

    if (clash) {
      busy.push({
        venue: v,
        clashId: clash.id,
        clashEvent: clash.Purpose || clash.eventName || "Scheduled Campus Event",
        clashTime: clash.timeDisplay,
        readyTime: minutesToDisplayTime(timeStringToMinutes(clash.endTime)),
        readyDate: date
      });
    } else {
      available.push(v);
    }
  }
  return { available, busy, underCapacity };
}

function timeStringToMinutes(timeStr) {
  if (!timeStr) return 0;
  const s = String(timeStr).trim().toUpperCase();
  const pm = s.includes("PM");
  const am = s.includes("AM");
  const [hh, mm] = s.replace(/[AP]M/, "").trim().split(":");
  let h = parseInt(hh, 10) || 0;
  const m = parseInt(mm, 10) || 0;
  if (pm && h < 12) h += 12;
  if (am && h === 12) h = 0;
  return h * 60 + m;
}

function minutesToDisplayTime(mins) {
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h24 % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h24 >= 12 ? "PM" : "AM"}`;
}

function checkIntervalOverlap(startA, endA, startB, endB) {
  return timeStringToMinutes(startA) < timeStringToMinutes(endB) && timeStringToMinutes(endA) > timeStringToMinutes(startB);
}

function getHODInfoByEmail(email) {
  const u = readStore("users").find(x => (x.Email || "").toLowerCase() === (email || "").toLowerCase() && x.Role_ID === "R_HOD");
  if (!u) return null;
  const dept = getStoredDepartments().find(d => d.Department_ID === u.Department_ID);
  const deptVenues = getStoredFacilities().filter(f => f.Department_ID === u.Department_ID).map(f => f.name);
  return {
    userId: u.User_ID,
    name: u.Name,
    email: u.Email,
    deptId: u.Department_ID,
    dept: dept ? dept.Department_Name : u.Department_ID,
    deptCode: dept ? dept.shortCode : "",
    venue: deptVenues[0] || null,
    deptVenues,
    isCMHead: u.Email.toLowerCase() === "cm.head@kletech.ac.in",
    isCentralHostAVOnly: Boolean(dept && !dept.ownsFacility && deptVenues.length > 0)
  };
}

if (typeof window !== "undefined") {
  syncFromSupabase().then(ok => {
    if (!ok) pullBootstrapFromServer();
  });
  setInterval(pullBootstrapFromServer, 5000);
  window.addEventListener("focus", pullBootstrapFromServer);
}
