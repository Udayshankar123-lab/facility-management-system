let realtimeChannel = null;
let bootstrapPromise = null;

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

function getStoredDepartments() { return readStore("departments"); }
function getAcademicDepartments() { return readStore("departments").filter(d => d.isAcademic !== false); }
function getStoredFacilities() { return readStore("facilities"); }
function getStoredRequests() { return readStore("requests"); }
function getStoredNotifications() { return readStore("notifications"); }

function startRealtimeSync() {
  if (realtimeChannel) return;
  const cfg = window.SUPABASE_CONFIG;
  if (!cfg || !cfg.url || !cfg.anonKey || !window.supabase) return;

  const client = window.supabase.createClient(cfg.url, cfg.anonKey);
  realtimeChannel = client.channel("fms-live");
  for (const tbl of ["facility", "department", "users", "booking_request", "notification"]) {
    realtimeChannel.on("postgres_changes", { event: "*", schema: "public", table: tbl }, () => pullBootstrapFromServer());
  }
  realtimeChannel.subscribe();
}

async function pullBootstrapFromServer() {
  startRealtimeSync();
  if (bootstrapPromise) return bootstrapPromise;
  bootstrapPromise = (async () => {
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
    } finally {
      bootstrapPromise = null;
    }
  })();
  return bootstrapPromise;
}

async function apiJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {})
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

async function apiAuthenticate(email, password) {
  const { ok, data } = await apiJson("/api/login", {
    email: (email || "").trim().toLowerCase(),
    password
  });
  if (!ok || !data.ok) {
    return { ok: false, error: data.error || "Invalid email or password." };
  }
  await pullBootstrapFromServer();
  return { ok: true, user: data.user };
}

async function apiCreateBookingRequest(payload) {
  const { ok, data } = await apiJson("/api/requests", payload);
  if (!ok) return { ok: false, error: data.error || "Booking failed." };
  await pullBootstrapFromServer();
  return { ok: true, request: data.request };
}

async function apiSubmitDecision(reqId, action, opts = {}) {
  const { ok, data } = await apiJson(`/api/requests/${encodeURIComponent(reqId)}/decision`, { action, ...opts });
  if (!ok) return { ok: false, error: data.error || "Decision failed." };
  await pullBootstrapFromServer();
  return { ok: true, request: data.request };
}

async function apiMarkNotificationsRead(filter = {}) {
  await apiJson("/api/notifications/read", filter).catch(() => {});
  await pullBootstrapFromServer();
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
    btn.className = "btn btn-sm";
    btn.style.cssText = "background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; position:relative; font-weight:800;";
    btn.innerHTML = 'Alerts <span id="notifUnreadBadge" style="display:none; background:#dc2626; color:#fff; border-radius:99px; padding:1px 6px; font-size:0.7rem; margin-left:4px;">0</span>';
    btn.onclick = () => {
      const panel = document.getElementById("requesterNotifPanel");
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    nav.insertBefore(btn, nav.firstChild);
  }

  if (!document.getElementById("requesterNotifPanel")) {
    const panel = document.createElement("div");
    panel.id = "requesterNotifPanel";
    panel.className = "card";
    panel.style.cssText = "margin-bottom:20px; border:1px solid #cbd5e1; display:none;";
    panel.innerHTML = `
      <div class="card-header" style="background:#f8fafc;">
        <h3 style="margin:0; font-size:1rem;">Booking Decision Notifications</h3>
        <button id="markAllNotifsReadBtn" type="button" class="btn btn-sm" style="background:#e2e8f0; color:#334155;">Mark All Read</button>
      </div>
      <div class="card-body" id="requesterNotifList" style="padding:14px 20px; display:flex; flex-direction:column; gap:10px;"></div>
    `;
    dash.insertBefore(panel, dash.firstChild);
    document.getElementById("markAllNotifsReadBtn").onclick = async () => {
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
  pullBootstrapFromServer();
  setInterval(pullBootstrapFromServer, 5000);
  window.addEventListener("focus", pullBootstrapFromServer);
}
