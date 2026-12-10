const STORAGE_PREFIX = "fms_v8_";

const DEFAULT_DEPARTMENTS = [
  { Department_ID: "DEPT_CSE", Department_Name: "Computer Science & Engineering", shortCode: "CSE", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_CSAI", Department_Name: "Computer Science & Engineering (AI)", shortCode: "CS(AI)", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_EC", Department_Name: "Electronics & Communication Engineering", shortCode: "EC", ownsFacility: true, isAcademic: true },
  { Department_ID: "DEPT_EEE", Department_Name: "Electrical & Electronics Engineering", shortCode: "EEE", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_EC_VLSI", Department_Name: "Electronics & Communication (VLSI)", shortCode: "EC(VLSI)", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_ME", Department_Name: "Mechanical Engineering", shortCode: "MECH", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_CV", Department_Name: "Civil Engineering", shortCode: "CIVIL", ownsFacility: true, isAcademic: true },
  { Department_ID: "DEPT_AR", Department_Name: "Automation and Robotics", shortCode: "A&R", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_ARCH", Department_Name: "Architecture", shortCode: "ARCH", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_BT", Department_Name: "Biotechnology", shortCode: "BT", ownsFacility: true, isAcademic: true },
  { Department_ID: "DEPT_SMSR", Department_Name: "School of Management Studies & Research (SMSR)", shortCode: "SMSR", ownsFacility: false, isAcademic: true },
  { Department_ID: "DEPT_CM", Department_Name: "C&M Cell", shortCode: "C&M", ownsFacility: true, isAcademic: false },
  { Department_ID: "DEPT_ITCELL", Department_Name: "InfoCell & Audio-Visual Support", shortCode: "INFOCELL", ownsFacility: false, isAcademic: false },
  { Department_ID: "DEPT_PLACEMENT", Department_Name: "Placement Cell", shortCode: "PLACEMENT", ownsFacility: false, isAcademic: true, isPriorityDept: true },
  { Department_ID: "DEPT_OTHER", Department_Name: "Other / Outside Department", shortCode: "OTHER", ownsFacility: false, isAcademic: true }
];

let _supabaseClient = null;
let _realtimeJoined = false;

function readCached(key, fallback = []) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeCached(key, value) {
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
}

function getStoredDepartments() {
  const list = readCached("departments", null);
  if (list && list.length) return list;
  writeCached("departments", DEFAULT_DEPARTMENTS);
  return DEFAULT_DEPARTMENTS;
}

function getAcademicDepartments() {
  return getStoredDepartments().filter(d => d.isAcademic !== false);
}

function getStoredUsers() {
  return readCached("users", []);
}

function getStoredFacilities() {
  return readCached("facilities", []);
}

function getStoredVenues() {
  return getStoredFacilities();
}

function getStoredRequests() {
  return readCached("requests", []).map(r => {
    const d = r.date || r.Booking_Date || r.booking_date || r.bookingDate || "";
    if (d) {
      r.date = r.Booking_Date = r.booking_date = r.bookingDate = d;
    }
    if (!r.timeDisplay && (r.startTime || r.Start_Time)) {
      r.timeDisplay = `${minutesToDisplayTime(timeStringToMinutes(r.Start_Time || r.startTime))} - ${minutesToDisplayTime(timeStringToMinutes(r.End_Time || r.endTime))}`;
      r.timeSlot = r.timeDisplay;
    }
    return r;
  });
}

function saveStoredRequests(requests) {
  writeCached("requests", requests);
}

function getStoredApprovals() {
  return readCached("approvals", []);
}

function getStoredNotifications() {
  return readCached("notifications", []);
}

function saveStoredNotifications(notifs) {
  writeCached("notifications", notifs);
}

function isSupabaseConfigured() {
  const cfg = (typeof window !== "undefined" && window.SUPABASE_CONFIG) || {};
  return Boolean(cfg.url && cfg.anonKey && cfg.url.startsWith("http"));
}

function getSupabaseClient() {
  if (_supabaseClient) return _supabaseClient;
  if (!isSupabaseConfigured()) return null;
  if (typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") {
    const cfg = window.SUPABASE_CONFIG;
    _supabaseClient = window.supabase.createClient(cfg.url, cfg.anonKey);
    if (!_realtimeJoined) {
      _realtimeJoined = true;
      const ch = _supabaseClient.channel("fms-live");
      ["facility", "department", "users", "booking_request", "approval", "notification"].forEach(tbl => {
        ch.on("postgres_changes", { event: "*", schema: "public", table: tbl }, () => {
          syncFromSupabase();
        });
      });
      ch.subscribe();
    }
    return _supabaseClient;
  }
  return null;
}

async function syncFromSupabase() {
  const sb = getSupabaseClient();
  if (!sb) return false;
  try {
    const [dRes, fRes, uRes, rRes, aRes, nRes] = await Promise.all([
      sb.from("department").select("*"),
      sb.from("facility").select("*"),
      sb.from("users").select("user_id,name,email,department_id,role_id"),
      sb.from("booking_request").select("*").order("submitted_at", { ascending: false }),
      sb.from("approval").select("*"),
      sb.from("notification").select("*").order("timestamp", { ascending: false })
    ]);

    let deptList = getStoredDepartments();
    if (!dRes.error && dRes.data && dRes.data.length) {
      const orderIds = DEFAULT_DEPARTMENTS.map(x => x.Department_ID);
      deptList = [...dRes.data]
        .sort((a, b) => {
          const ia = orderIds.indexOf(a.department_id);
          const ib = orderIds.indexOf(b.department_id);
          return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        })
        .map(d => {
          const ref = DEFAULT_DEPARTMENTS.find(x => x.Department_ID === d.department_id) || {};
          return {
            Department_ID: d.department_id,
            Department_Name: d.department_name,
            shortCode: d.short_code || ref.shortCode || d.department_id,
            ownsFacility: Boolean(d.owns_facility),
            isAcademic: ref.isAcademic !== undefined ? ref.isAcademic : !["DEPT_CM", "DEPT_ITCELL"].includes(d.department_id),
            isPriorityDept: d.department_id === "DEPT_PLACEMENT"
          };
        });
      writeCached("departments", deptList);
    }

    if (!fRes.error && fRes.data && fRes.data.length) {
      const facs = [...fRes.data]
        .sort((a, b) => a.facility_id.localeCompare(b.facility_id))
        .map(f => {
          const deptObj = deptList.find(d => d.Department_ID === f.department_id);
          const isCentral = Boolean(f.is_centralized);
          const deptName = isCentral ? "C&M Cell" : (deptObj ? deptObj.Department_Name : f.department_id);
          const deptShort = isCentral ? "C&M" : (deptObj ? deptObj.shortCode : f.department_id);
          return {
            Facility_ID: f.facility_id,
            id: f.facility_id,
            Facility_Name: f.facility_name,
            name: f.facility_name,
            Capacity: Number(f.capacity),
            capacity: Number(f.capacity),
            Category: f.category || "Seminar Hall",
            Is_Centralized: isCentral,
            is_centralized: isCentral,
            type: isCentral ? "Centralised" : "Departmental",
            Manager_ID: f.manager_id,
            Department_ID: f.department_id,
            Infocell_ID: f.infocell_id,
            department: deptName,
            deptShortCode: deptShort,
            avSupportType: f.facility_id === "FAC_01" ? "InfoCell Coordinator" : `${deptShort} Department AV`
          };
        });
      writeCached("facilities", facs);
    }

    if (!uRes.error && uRes.data) {
      writeCached("users", uRes.data.map(u => ({
        User_ID: u.user_id,
        Name: u.name,
        Email: u.email,
        Department_ID: u.department_id,
        Role_ID: u.role_id
      })));
    }

    if (!rRes.error && rRes.data) {
      writeCached("requests", rRes.data.map(r => {
        const bDate = r.booking_date || "";
        const timeDisp = r.time_display || `${r.start_time} - ${r.end_time}`;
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
          Submitted_At: r.submitted_at,
          submittedAt: r.submitted_at,
          timeDisplay: timeDisp,
          timeSlot: timeDisp,
          attendees: r.attendees,
          facilityName: r.facility_name,
          facilityType: r.facility_type,
          requesterName: r.requester_name,
          currentStage: r.current_stage,
          forwardedTo: r.forwarded_to,
          avSupportAuthority: r.av_support_authority,
          avStatus: r.av_status,
          remarks: r.remarks,
          isOverbookedByPlacement: (r.remarks || "").toLowerCase().includes("placement") || (r.current_stage || "").toLowerCase().includes("overbooked")
        };
      }));
    }

    if (!aRes.error && aRes.data) {
      writeCached("approvals", aRes.data.map(a => ({
        ...a,
        id: a.approval_id,
        Approval_ID: a.approval_id,
        Request_ID: a.request_id,
        reviewDateTime: a.review_date_time,
        approverName: a.approver_name
      })));
    }

    if (!nRes.error && nRes.data) {
      writeCached("notifications", nRes.data);
    }

    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new CustomEvent("fms-sync"));
    return true;
  } catch (err) {
    console.warn("Supabase sync failed:", err);
    return false;
  }
}

async function pullBootstrapFromServer() {
  if (isSupabaseConfigured()) {
    const ok = await syncFromSupabase();
    if (ok) return true;
  }
  if (window.location.protocol.startsWith("http")) {
    try {
      const res = await fetch("/api/bootstrap", { cache: "no-store" });
      if (!res.ok) return false;
      const data = await res.json();
      if (data.departments) writeCached("departments", data.departments);
      if (data.facilities) writeCached("facilities", data.facilities);
      if (data.users) writeCached("users", data.users);
      if (data.requests) writeCached("requests", data.requests);
      if (data.approvals) writeCached("approvals", data.approvals);
      if (data.notifications) writeCached("notifications", data.notifications);
      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("fms-sync"));
      return true;
    } catch (e) {}
  }
  return false;
}

function buildUserSession(u, deptObj) {
  const emailLower = (u.email || "").toLowerCase();
  let roleSlug = "user";
  let routePage = "student-coordinator.html";
  if (u.role_id === "R_FM") {
    roleSlug = "fm";
    routePage = "facility-manager.html";
  } else if (u.role_id === "R_HOD") {
    if (emailLower === "cm.head@kletech.ac.in") {
      roleSlug = "cm";
      routePage = "cm.html";
    } else if (emailLower === "infocell@kletech.ac.in") {
      roleSlug = "av";
      routePage = "infocell.html";
    } else {
      roleSlug = "hod";
      routePage = "hod.html";
    }
  }
  return {
    userId: u.user_id,
    name: u.name,
    email: u.email,
    role: roleSlug,
    roleId: u.role_id,
    deptId: u.department_id,
    dept: deptObj ? deptObj.Department_Name : u.department_id,
    deptCode: deptObj ? deptObj.shortCode : "",
    isCMHead: emailLower === "cm.head@kletech.ac.in",
    routePage
  };
}

async function apiAuthenticate(email, password) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const sb = getSupabaseClient();
  if (sb) {
    const { data: u, error } = await sb
      .from("users")
      .select("user_id,name,email,password,department_id,role_id")
      .ilike("email", cleanEmail)
      .maybeSingle();

    if (error || !u) return { ok: false, error: "Invalid email or password." };
    if (password !== u.password) return { ok: false, error: "Invalid password." };

    await syncFromSupabase();
    const deptObj = getStoredDepartments().find(d => d.Department_ID === u.department_id);
    return { ok: true, user: buildUserSession(u, deptObj) };
  }

  try {
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail, password })
    });
    const data = await res.json();
    if (res.ok && data.ok) return { ok: true, user: data.user };
    return { ok: false, error: data.error || "Invalid email or password." };
  } catch (e) {
    return { ok: false, error: "Unable to reach authentication service." };
  }
}

function getNextSequentialRequestId(requestsList) {
  const existing = new Set();
  let maxNum = 0;
  for (const r of (requestsList || [])) {
    const rid = String(r.Request_ID || r.id || r.request_id || "").trim();
    if (rid) existing.add(rid.toUpperCase());
    const m = rid.match(/^REQ-(?:FAC-)?(\d+)$/i);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n < 10000 && n > maxNum) maxNum = n;
    }
  }
  let nextNum = maxNum + 1;
  let candidate = `REQ-${String(nextNum).padStart(3, "0")}`;
  while (existing.has(candidate.toUpperCase())) {
    nextNum++;
    candidate = `REQ-${String(nextNum).padStart(3, "0")}`;
  }
  return candidate;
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
    if (!res.ok) return { ok: false, status: res.status, error: data.error || "Booking failed." };
    await pullBootstrapFromServer();
    return { ok: true, request: data.request };
  }

  await syncFromSupabase();
  const requests = getStoredRequests();
  const facId = payload.facilityId || payload.Facility_ID;
  const fac = getStoredFacilities().find(f => (f.Facility_ID || f.id) === facId);
  if (!fac) return { ok: false, error: "Facility not found." };
  if (payload.attendees > fac.Capacity) return { ok: false, error: `Capacity exceeded: max ${fac.Capacity} seats.` };

  const isPlacement = payload.requesterDeptId === "DEPT_PLACEMENT" || payload.isPlacementPriority;
  const isFMDirect = payload.requesterRole === "fm" || payload.requesterRole === "facility_manager" || payload.isFMDirect;
  const canOverride = Boolean(isPlacement || isFMDirect || payload.isOverride);

  const clash = requests.find(r =>
    (r.Facility_ID || r.facilityId) === facId &&
    (r.Booking_Date || r.date) === payload.date &&
    !["Rejected", "Cancelled"].includes(r.status) &&
    checkIntervalOverlap(payload.startTime, payload.endTime, r.startTime || r.Start_Time, r.endTime || r.End_Time)
  );
  if (clash && !canOverride) {
    return { ok: false, status: 409, error: `Slot conflict: '${fac.Facility_Name}' is already booked for '${clash.eventName}' (${clash.timeDisplay}).` };
  }

  const isOverride = Boolean(clash && canOverride);
  const overriddenReqId = isOverride ? (clash.id || clash.Request_ID) : (payload.overriddenRequestId || null);
  const clashTitle = isOverride ? (clash.eventName || "Existing Booking") : (payload.clashEventName || "");

  const { data: idRows } = await sb.from("booking_request").select("request_id");
  const newId = getNextSequentialRequestId(idRows || requests);
  const ts = formatNowTimestamp();
  const isCent = Boolean(fac.Is_Centralized);
  const timeDisp = `${minutesToDisplayTime(timeStringToMinutes(payload.startTime))} - ${minutesToDisplayTime(timeStringToMinutes(payload.endTime))}`;
  const isAud = facId === "FAC_01";

  let status = "Under Review";
  let currentStage = isCent ? "Pending Facility Manager Review" : `Pending HOD Approval (${fac.department})`;
  let forwardedTo = isCent ? "Facility Manager (Shashidhar Patil)" : `${fac.deptShortCode || fac.department} HOD`;

  if (isFMDirect) {
    status = "Pending C&M Head";
    currentStage = isOverride ? `Pending C&M Head Final Approval (Administrative Override: ${overriddenReqId})` : "Pending C&M Head Final Approval";
    forwardedTo = "C&M Head (Er. B. R. Patil)";
  } else if (isOverride) {
    currentStage = `Placement Priority Review (Overriding ${overriddenReqId})`;
  }

  let remarks = payload.remarks;
  if (!remarks) {
    if (isFMDirect) {
      remarks = isOverride
        ? `Direct booking with administrative override (${overriddenReqId}: "${clashTitle}") forwarded to C&M Head.`
        : "Direct booking initiated by Facility Manager; forwarded to C&M Head.";
    } else if (isOverride) {
      remarks = `Placement priority booking overriding ${overriddenReqId} ("${clashTitle}").`;
    } else {
      remarks = isPlacement ? `Placement Drive requisition submitted at ${ts}.` : `Submitted at ${ts}`;
    }
  }

  const avAuthority = isAud ? "InfoCell Coordinator" : `${fac.deptShortCode || fac.department} Department AV Support`;
  const row = {
    request_id: newId,
    user_id: payload.User_ID || payload.userId || "USR_SC_01",
    facility_id: facId,
    booking_date: payload.date,
    start_time: payload.startTime,
    end_time: payload.endTime,
    purpose: payload.purpose || payload.Purpose || payload.eventName,
    event_name: payload.eventName || "Campus Event",
    status,
    submitted_at: ts,
    time_display: timeDisp,
    attendees: Number(payload.attendees) || 100,
    facility_name: fac.Facility_Name,
    facility_type: isCent ? "Centralised" : "Departmental",
    requester_name: payload.requesterName,
    current_stage: currentStage,
    forwarded_to: forwardedTo,
    av_support_authority: avAuthority,
    av_status: "Awaiting Approval",
    remarks
  };

  const { error } = await sb.from("booking_request").insert([row]);
  if (error) return { ok: false, error: error.message };

  await syncFromSupabase();
  return {
    ok: true,
    request: {
      ...payload,
      ...row,
      id: newId,
      Request_ID: newId,
      date: payload.date,
      Booking_Date: payload.date,
      timeDisplay: timeDisp,
      timeSlot: timeDisp,
      facilityName: fac.Facility_Name,
      facilityType: row.facility_type,
      submittedAt: ts,
      currentStage,
      forwardedTo,
      overriddenRequestId: overriddenReqId
    }
  };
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
    if (!res.ok) return { ok: false, status: res.status, error: data.error || "Decision failed." };
    await pullBootstrapFromServer();
    return { ok: true, request: data.request };
  }

  const requests = getStoredRequests();
  const r = requests.find(x => (x.id || x.Request_ID) === reqId);
  if (!r) return { ok: false, error: "Request not found." };

  const ts = formatNowTimestamp();
  const facId = r.Facility_ID || r.facilityId;
  const isAud = facId === "FAC_01";
  let status = r.status;
  let currentStage = r.currentStage;
  let forwardedTo = r.forwardedTo;
  let avStatus = r.avStatus;
  let remarks = r.remarks;
  let notif = null;

  if (action === "fm_approve") {
    status = "Pending C&M Head";
    currentStage = "Pending C&M Head Final Approval";
    forwardedTo = "C&M Head (Er. B. R. Patil)";
    const confId = opts.cancelConflictingId || r.overriddenRequestId;
    remarks = confId
      ? `Verified by Facility Manager (${ts}) with Placement override (cancelling ${confId}); forwarded to C&M Head.`
      : `Verified by Facility Manager (${ts}); forwarded to C&M Head.`;
  } else if (action === "cm_sanction" || action === "hod_approve") {
    status = "Confirmed";
    const avAuth = isAud ? "InfoCell Coordinator" : `${r.facilityDeptId || "Department"} AV Support`;
    avStatus = isAud ? "Pending InfoCell AV" : "Pending Dept AV Support";
    currentStage = `Approved - Forwarded to ${avAuth} for AV Support`;
    remarks = `Approved by ${opts.actorName || "Authorized Approver"} (${ts}); routed to ${avAuth}.`;
    notif = { title: `Approved: ${reqId} (${r.facilityName})`, message: remarks, type: "Approved" };
  } else if (action.endsWith("_reject")) {
    status = "Rejected";
    currentStage = "Rejected";
    remarks = `Rejected (${ts}): ${opts.reason || "No remarks"}`;
    notif = { title: `Rejected: ${reqId} (${r.facilityName})`, message: remarks, type: "Rejected" };
  } else if (action === "infocell_clear" || action === "dept_av_clear") {
    status = "AV Notified";
    avStatus = action === "infocell_clear" ? "InfoCell AV Cleared" : "Dept AV Cleared";
    currentStage = `AV Support Ready (${opts.actorName || "AV Team"})`;
    remarks = `AV setup cleared at ${ts} by ${opts.actorName || "AV Team"}.`;
    notif = { title: `AV Support Ready: ${reqId} (${r.facilityName})`, message: remarks, type: "AV Ready" };
  } else if (action === "cancel") {
    status = "Rejected";
    currentStage = "Cancelled by Requester";
    remarks = `Cancelled at ${ts}.`;
  }

  await sb.from("booking_request").update({
    status,
    current_stage: currentStage,
    forwarded_to: forwardedTo,
    av_status: avStatus,
    remarks
  }).eq("request_id", reqId);

  const confId = opts.cancelConflictingId || r.overriddenRequestId;
  if ((action === "fm_approve" || action === "cm_sanction") && confId) {
    const confReq = requests.find(x => (x.id || x.Request_ID) === confId);
    if (confReq && !["Rejected", "Cancelled"].includes(confReq.status)) {
      const confRemarks = `Rejected: Venue overbooked and reallocated to Placement Cell for "${r.eventName || "Placement Drive"}".`;
      await sb.from("booking_request").update({
        status: "Rejected",
        current_stage: "Rejected: Overbooked by Placement Cell",
        remarks: confRemarks
      }).eq("request_id", confId);

      await sb.from("notification").insert([{
        id: `NOTIF_${Date.now()}_conf`,
        title: `Booking Rejected: Overbooked by Placement Cell (${confReq.facilityName})`,
        message: `Your booking for ${confReq.facilityName} on ${confReq.date || ""} (${confReq.timeDisplay || ""}) for '${confReq.eventName}' was rejected for '${r.eventName}'. Please select another slot.`,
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
    approver_id: opts.actorUserId || opts.approverId || "USR_FM_01",
    decision: action,
    review_date_time: ts,
    approver_name: opts.actorName || opts.approverName || "Authorized Approver",
    remarks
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
  return { ok: true, request: { ...r, status, Status: status, currentStage, forwardedTo, avStatus, remarks } };
}

async function apiMarkNotificationsRead(filter = {}) {
  const sb = getSupabaseClient();
  if (sb) {
    if (filter.email) await sb.from("notification").update({ read: true }).eq("target_email", filter.email.toLowerCase());
    else if (filter.role) await sb.from("notification").update({ read: true }).eq("target_role", filter.role);
    else await sb.from("notification").update({ read: true }).eq("read", false);
    await syncFromSupabase();
    return;
  }
  await fetch("/api/notifications/read", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(filter)
  }).catch(() => {});
}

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

function portalLogout() {
  sessionStorage.removeItem("fms_user");
  window.location.href = "index.html";
}

function formatNowTimestamp() {
  const d = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let h = d.getHours();
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  const pad = n => String(n).padStart(2, "0");
  return `${pad(d.getDate())} ${months[d.getMonth()]} ${d.getFullYear()}, ${pad(h)}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${ampm}`;
}

function renderTimestampTimelineHtml(r) {
  const sub = r.submittedAt || r.Submitted_At || "-";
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

function mountDbStatusPill() {
  return;
}

function mountRequesterNotifications(navSelector, dashSelector, roleFilter, emailFilter) {
  const nav = document.querySelector(navSelector);
  const dash = document.querySelector(dashSelector);
  if (!nav || !dash) return;

  if (!document.getElementById("notifBellBtn")) {
    const btn = document.createElement("button");
    btn.id = "notifBellBtn";
    btn.type = "button";
    btn.style.cssText = "position:relative; background:#fffbeb; color:#92400e; border:1px solid #fde68a; padding:7px 14px; border-radius:20px; font-size:0.82rem; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:6px;";
    btn.innerHTML = `Alerts <span id="notifUnreadBadge" style="background:#dc2626; color:#fff; border-radius:999px; padding:1px 7px; font-size:0.72rem; display:none;">0</span>`;
    btn.onclick = () => {
      const panel = document.getElementById("requesterNotifPanel");
      if (panel) panel.style.display = panel.style.display === "none" ? "block" : "none";
    };
    nav.insertBefore(btn, nav.querySelector(".btn-logout") || null);
  }

  if (!document.getElementById("requesterNotifPanel")) {
    const panel = document.createElement("div");
    panel.id = "requesterNotifPanel";
    panel.className = "panel";
    panel.style.cssText = "display:block; border:1.5px solid #fde68a; background:#fffdf5; margin-bottom:20px;";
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

  const mine = getStoredNotifications().filter(n =>
    (n.target_role || n.targetRole) === roleFilter ||
    (emailFilter && (n.target_email || n.targetEmail || "").toLowerCase() === emailFilter.toLowerCase())
  );
  const unread = mine.filter(n => !(n.read || n.isRead)).length;
  badgeEl.style.display = unread > 0 ? "inline-block" : "none";
  if (unread > 0) badgeEl.innerText = unread;

  if (mine.length === 0) {
    panelEl.style.display = "none";
    return;
  }
  panelEl.style.display = "block";
  listEl.innerHTML = mine.slice(0, 6).map(n => {
    const isRead = Boolean(n.read || n.isRead);
    const isRej = (n.type || n.decision) === "Rejected";
    const bg = isRead ? "#f8fafc" : (isRej ? "#fef2f2" : "#f0fdf4");
    const brd = isRej ? "#fecaca" : (isRead ? "#e2e8f0" : "#86efac");
    return `
      <div style="background:${bg}; border:1px solid ${brd}; border-radius:10px; padding:10px 14px; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
        <div>
          <div style="font-size:0.86rem; font-weight:800; color:#0f172a;">
            ${!isRead ? '<span style="display:inline-block;width:8px;height:8px;background:#ef4444;border-radius:50%;margin-right:6px;"></span>' : ""}
            ${n.title}
          </div>
          <div style="font-size:0.8rem; color:#475569; margin-top:2px;">${n.message}</div>
        </div>
        <div style="font-size:0.74rem; color:#64748b; white-space:nowrap; font-weight:600;">${n.timestamp || n.createdAt || ""}</div>
      </div>
    `;
  }).join("");
}

function showToast(message, type = "info") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  const bg = type === "success" ? "#059669" : (type === "error" ? "#dc2626" : "#1e293b");
  toast.style.cssText = `background:${bg}; color:#ffffff; padding:12px 20px; border-radius:10px; font-weight:700; font-size:0.88rem; box-shadow:0 10px 25px rgba(0,0,0,0.25); opacity:0; transform:translateY(-10px); transition:all 0.3s ease; pointer-events:auto; max-width:420px;`;
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = "1"; toast.style.transform = "translateY(0)"; }, 10);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-10px)";
    setTimeout(() => toast.remove(), 300);
  }, 4200);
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

function populateDeptDropdown(selectId, includeAll = true) {
  const sel = document.getElementById(selectId);
  if (!sel) return;
  const depts = getAcademicDepartments();
  sel.innerHTML = depts.map(d => `<option value="${d.Department_ID}">${d.Department_Name}</option>`).join("");
  if (includeAll && depts.some(d => d.Department_ID === "DEPT_CSE")) {
    sel.value = "DEPT_CSE";
  }
}

function evaluateVenuesForSlot(venues, requests, date, startTime, endTime, attendees) {
  const available = [];
  const busy = [];
  const underCapacity = [];

  venues.forEach(v => {
    const vCap = v.Capacity !== undefined ? v.Capacity : v.capacity;
    const vName = v.Facility_Name || v.name;
    const vId = v.Facility_ID || v.id;

    if (vCap < attendees) {
      underCapacity.push({
        venue: v,
        reason: `Capacity insufficient: Venue accommodates ${vCap} seats (${attendees} requested).`
      });
      return;
    }

    const venueBookings = requests.filter(r => {
      const rFacId = r.Facility_ID || r.facilityId;
      const rFacName = r.Facility_Name || r.facilityName;
      const rDate = r.Booking_Date || r.date;
      const rStatus = r.Status || r.status;
      const match = (rFacId && vId && rFacId === vId) || (rFacName && vName && rFacName.trim().toLowerCase() === vName.trim().toLowerCase());
      return match && rDate === date && rStatus !== "Rejected";
    });

    let clash = null;
    for (const b of venueBookings) {
      const bStart = b.Start_Time || b.startTime || (b.timeSlot ? b.timeSlot.split(" - ")[0] : null);
      const bEnd = b.End_Time || b.endTime || (b.timeSlot ? b.timeSlot.split(" - ")[1] : null);
      if (bStart && bEnd && checkIntervalOverlap(startTime, endTime, bStart, bEnd)) {
        clash = b;
        break;
      }
    }

    if (clash) {
      const bEnd = clash.End_Time || clash.endTime || (clash.timeSlot ? clash.timeSlot.split(" - ")[1] : endTime);
      busy.push({
        venue: v,
        clashId: clash.Request_ID || clash.requestId || clash.id,
        clashEvent: clash.Purpose || clash.eventName || "Scheduled Campus Event",
        clashTime: clash.timeDisplay || clash.timeSlot || `${clash.startTime || ""} - ${bEnd}`,
        readyTime: minutesToDisplayTime(timeStringToMinutes(bEnd)),
        readyDate: date
      });
    } else {
      available.push(v);
    }
  });

  return { available, busy, underCapacity };
}

// Convert time string like "02:30 PM" to minutes from midnight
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
  return Math.max(timeStringToMinutes(startA), timeStringToMinutes(startB)) < Math.min(timeStringToMinutes(endA), timeStringToMinutes(endB));
}

function getHODInfoByEmail(email) {
  const users = getStoredUsers();
  const depts = getStoredDepartments();
  const facs = getStoredFacilities();
  const u = users.find(x => (x.Email || "").toLowerCase() === (email || "").toLowerCase() && x.Role_ID === "R_HOD");
  if (!u) return null;
  const dept = depts.find(d => d.Department_ID === u.Department_ID);
  const deptVenues = facs.filter(f => f.Department_ID === u.Department_ID).map(f => f.Facility_Name || f.name);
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
  if (isSupabaseConfigured()) {
    getSupabaseClient();
    syncFromSupabase();
  }
  pullBootstrapFromServer();
  setInterval(pullBootstrapFromServer, 4000);
  window.addEventListener("focus", pullBootstrapFromServer);
}
