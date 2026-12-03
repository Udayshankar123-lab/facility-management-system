#!/usr/bin/env python3
"""
KLE Technological University - Campus Facility Scheduling & Coordination System
Centralized Multi-Laptop Server backed by Supabase Cloud PostgreSQL & Realtime
Supports FR1-FR13, All 11 Academic Departments, FR8/FR9 AV Split, Requester Notifications & Live Sync.
"""
import http.server
import socketserver
import json
import os
import re
import socket
import threading
import urllib.request
import urllib.error
from datetime import datetime
from urllib.parse import urlparse, parse_qs, quote

PORT = int(os.environ.get("PORT", "8080"))
DATA_FILE = "fms_shared_data.json"
DEFAULT_SUPABASE_URL = "https://fnbzrandwigizzebzrql.supabase.co"
DEFAULT_SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZuYnpyYW5kd2lnaXp6ZWJ6cnFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5ODQ5NTIsImV4cCI6MjExMTU2MDk1Mn0.E7WSs4u09kWbBD4y2V2wKOroy9FuCd6n22cnkDVaB7U"

_LOCK = threading.Lock()


def load_dotenv(path=".env"):
    if not os.path.exists(path):
        return
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and k not in os.environ:
                os.environ[k] = v


def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


def now_timestamps():
    now = datetime.now()
    return now.strftime("%d %b %Y, %I:%M:%S %p"), now.isoformat(timespec="seconds")


def parse_minutes(time_str):
    if not time_str:
        return 0
    s = str(time_str).strip().upper()
    is_pm = "PM" in s
    is_am = "AM" in s
    clean = re.sub(r"[AP]M", "", s).strip()
    parts = clean.split(":")
    hours = int(parts[0]) if parts and parts[0].isdigit() else 0
    mins = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 0
    if is_pm and hours < 12:
        hours += 12
    if is_am and hours == 12:
        hours = 0
    return hours * 60 + mins


def minutes_to_display(total_mins):
    h = (total_mins // 60) % 24
    m = total_mins % 60
    ampm = "PM" if h >= 12 else "AM"
    h12 = h % 12 or 12
    return f"{h12:02d}:{m:02d} {ampm}"


def intervals_overlap(start_a, end_a, start_b, end_b):
    sa, ea = parse_minutes(start_a), parse_minutes(end_a)
    sb, eb = parse_minutes(start_b), parse_minutes(end_b)
    return max(sa, sb) < min(ea, eb)


def normalize_facility(fd, dept_map=None):
    is_c = bool(fd.get("is_centralized", fd.get("isCentralized", fd.get("Is_Centralized", False))))
    fid = fd.get("facility_id") or fd.get("facilityId") or fd.get("Facility_ID") or fd.get("id")
    fname = fd.get("facility_name") or fd.get("facilityName") or fd.get("Facility_Name") or fd.get("name")
    cap = int(fd.get("capacity", fd.get("Capacity", 0)) or 0)
    dept_id = fd.get("department_id") or fd.get("departmentId") or fd.get("Department_ID") or "DEPT_CM"
    dept_info = (dept_map or {}).get(dept_id, {})
    dept_name = "C&M Cell" if is_c else (dept_info.get("department_name") or fd.get("department") or dept_id)
    dept_code = "C&M" if is_c else (dept_info.get("short_code") or fd.get("deptShortCode") or dept_id)
    return {
        "Facility_ID": fid,
        "Facility_Name": fname,
        "Capacity": cap,
        "Category": fd.get("category") or fd.get("Category") or "Seminar Hall",
        "Is_Centralized": is_c,
        "Manager_ID": fd.get("manager_id") or fd.get("managerId") or "USR_FM_01",
        "Department_ID": dept_id,
        "Infocell_ID": fd.get("infocell_id") or fd.get("avCoordinatorId") or "USR_AV_01",
        "avSupportType": fd.get("avSupportType") or ("InfoCell Coordinator" if fid == "FAC_01" else f"{dept_code} Department AV"),
        "id": fid,
        "name": fname,
        "type": "Centralised" if is_c else "Departmental",
        "capacity": cap,
        "department": dept_name,
        "deptShortCode": dept_code
    }


def normalize_approval(a):
    aid = a.get("approval_id") or a.get("approvalId") or a.get("Approval_ID")
    rid = a.get("request_id") or a.get("requestId") or a.get("Request_ID")
    rv_dt = a.get("review_date_time") or a.get("reviewDateTime") or a.get("Review_Date_Time") or ""
    return {
        "Approval_ID": aid,
        "Request_ID": rid,
        "Approver_ID": a.get("approver_id") or a.get("approverId") or "",
        "Approver_Name": a.get("approver_name") or a.get("approverName") or "",
        "Decision": a.get("decision") or a.get("Decision") or "",
        "Remarks": a.get("remarks") or a.get("Remarks") or "",
        "Review_Date_Time": rv_dt,
        "Approval_Date_Time": rv_dt
    }


def normalize_booking(b):
    out = dict(b)
    req_id = b.get("request_id") or b.get("requestId") or b.get("Request_ID") or b.get("id")
    b_date = b.get("booking_date") or b.get("bookingDate") or b.get("Booking_Date") or b.get("date")
    s_t = b.get("start_time") or b.get("startTime") or b.get("Start_Time")
    e_t = b.get("end_time") or b.get("endTime") or b.get("End_Time")
    t_disp = b.get("time_display") or b.get("timeDisplay") or f"{minutes_to_display(parse_minutes(s_t))} - {minutes_to_display(parse_minutes(e_t))}"
    sub_at = b.get("submitted_at") or b.get("submittedAt") or b.get("Submitted_At") or ""
    fac_id = b.get("facility_id") or b.get("facilityId") or b.get("Facility_ID")

    out.update({
        "Request_ID": req_id,
        "id": req_id,
        "Booking_Date": b_date,
        "date": b_date,
        "booking_date": b_date,
        "bookingDate": b_date,
        "Start_Time": s_t,
        "startTime": s_t,
        "End_Time": e_t,
        "endTime": e_t,
        "timeDisplay": t_disp,
        "timeSlot": t_disp,
        "eventName": b.get("event_name") or b.get("eventName") or b.get("purpose") or "",
        "Purpose": b.get("purpose") or b.get("Purpose") or b.get("eventName") or "",
        "purpose": b.get("purpose") or b.get("Purpose") or b.get("eventName") or "",
        "status": b.get("status") or b.get("Status") or "Under Review",
        "Status": b.get("status") or b.get("Status") or "Under Review",
        "Submitted_At": sub_at,
        "submittedAt": sub_at,
        "User_ID": b.get("user_id") or b.get("userId") or b.get("User_ID") or "USR_SC_01",
        "Facility_ID": fac_id,
        "facilityId": fac_id,
        "facilityName": b.get("facility_name") or b.get("facilityName") or "",
        "facilityType": b.get("facility_type") or b.get("facilityType") or "",
        "requesterName": b.get("requester_name") or b.get("requesterName") or "",
        "currentStage": b.get("current_stage") or b.get("currentStage") or "",
        "forwardedTo": b.get("forwarded_to") or b.get("forwardedTo") or "",
        "avSupportAuthority": b.get("av_support_authority") or b.get("avSupportAuthority") or "",
        "avStatus": b.get("av_status") or b.get("avStatus") or "Awaiting Approval",
        "remarks": b.get("remarks") or ""
    })
    return out


class SupabaseDatabase:
    def __init__(self):
        self.url = (os.environ.get("SUPABASE_URL") or DEFAULT_SUPABASE_URL).rstrip("/")
        self.key = os.environ.get("SUPABASE_ANON_KEY") or DEFAULT_SUPABASE_KEY
        self.connected = False
        self.last_error = None
        self.connect()

    def _rest(self, method, path, body=None):
        headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation"
        }
        data = json.dumps(body).encode("utf-8") if body is not None else None
        req = urllib.request.Request(f"{self.url}/rest/v1/{path}", data=data, headers=headers, method=method)
        with urllib.request.urlopen(req, timeout=8) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else []

    def connect(self):
        try:
            self._rest("GET", "role?select=role_id&limit=1")
            self.connected = True
            self.last_error = None
            return True
        except Exception as e:
            self.connected = False
            self.last_error = str(e)
            return False

    def get_health(self):
        if not self.connected:
            self.connect()
        return {
            "connected": self.connected,
            "supabaseConnected": self.connected,
            "db": "supabase" if self.connected else "json-fallback",
            "provider": "Supabase Cloud PostgreSQL + Realtime",
            "url": self.url,
            "error": self.last_error
        }

    def _load_local_snapshot(self):
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        return {"roles": [], "departments": [], "users": [], "facilities": [], "requests": [], "approvals": [], "notifications": []}

    def _save_local_snapshot(self, snap):
        with open(DATA_FILE, "w", encoding="utf-8") as f:
            json.dump(snap, f, indent=2)

    def get_bootstrap(self):
        if not self.connected and not self.connect():
            return self._load_local_snapshot()
        try:
            roles = self._rest("GET", "role?select=*&order=role_id.asc")
            depts = self._rest("GET", "department?select=*")
            dept_map = {d["department_id"]: d for d in depts}
            users_raw = self._rest("GET", "users?select=user_id,name,email,department_id,role_id&order=user_id.asc")
            facs_raw = self._rest("GET", "facility?select=*&order=facility_id.asc")
            reqs_raw = self._rest("GET", "booking_request?select=*&order=submitted_at.desc")
            apps_raw = self._rest("GET", "approval?select=*&order=review_date_time.desc")
            notifs_raw = self._rest("GET", "notification?select=*&order=timestamp.desc")

            return {
                "db": "supabase",
                "roles": [{"Role_ID": r["role_id"], "Role_Name": r["role_name"]} for r in roles],
                "departments": [{
                    "Department_ID": d["department_id"],
                    "Department_Name": d["department_name"],
                    "shortCode": d.get("short_code", ""),
                    "ownsFacility": bool(d.get("owns_facility", False)),
                    "isAcademic": d["department_id"] not in ("DEPT_CM", "DEPT_ITCELL")
                } for d in depts],
                "users": users_raw,
                "facilities": [normalize_facility(f, dept_map) for f in facs_raw],
                "requests": [normalize_booking(r) for r in reqs_raw],
                "approvals": [normalize_approval(a) for a in apps_raw],
                "notifications": notifs_raw
            }
        except Exception as e:
            self.last_error = str(e)
            return self._load_local_snapshot()

    def authenticate(self, email_or_alias, password):
        raw = (email_or_alias or "").strip().lower()
        alias_map = {
            "admin": "facility.manager@kletech.ac.in",
            "admin@kletech.ac.in": "facility.manager@kletech.ac.in",
            "cm": "cm.head@kletech.ac.in",
            "cm@kletech.ac.in": "cm.head@kletech.ac.in",
            "faculty": "faculty@kletech.ac.in",
            "sc": "sc@kletech.ac.in",
            "student": "sc@kletech.ac.in",
            "hod": "hod.civil@kletech.ac.in",
            "infocell": "infocell@kletech.ac.in",
            "infocell.head@kletech.ac.in": "infocell@kletech.ac.in",
            "anitha.n@kletech.ac.in": "faculty@kletech.ac.in",
            "placement": "placement@kletech.ac.in",
            "placement@kletech.ac.in": "placement@kletech.ac.in",
        }
        email = alias_map.get(raw, raw)
        demo_pwds = {
            "R_USER": ["SC@kletech2026", "FAC@kletech2026", "PLACE@kletech2026", "KLE@sc123", "KLE@faculty123", "Admin@1234"],
            "R_FM": ["Admin@1234", "FM@kletech2026"],
            "R_HOD": ["KLE@hod123", "HOD@kletech2026", "CM@kletech2026", "AV@kletech2026", "Admin@1234"],
        }

        if not self.connected:
            self.connect()
        if not self.connected:
            return None

        rows = self._rest("GET", f"users?select=*&email=eq.{quote(email, safe='')}")
        if not rows:
            return None
        u = rows[0]
        role_id = u.get("role_id", "R_USER")
        valid_pwds = [u.get("password", "")] + demo_pwds.get(role_id, [])
        if password not in valid_pwds:
            return None

        depts = self._rest("GET", f"department?select=*&department_id=eq.{quote(u['department_id'], safe='')}")
        dept_obj = depts[0] if depts else {}

        role_slug = "user"
        route_page = "student-coordinator.html"
        if role_id == "R_FM":
            role_slug = "fm"
            route_page = "facility-manager.html"
        elif role_id == "R_HOD":
            role_slug = "head"
            if email == "cm.head@kletech.ac.in":
                route_page = "cm.html"
            elif email == "infocell@kletech.ac.in":
                route_page = "infocell.html"
            else:
                route_page = "hod.html"

        return {
            "userId": u["user_id"],
            "name": u["name"],
            "email": u["email"],
            "role": role_slug,
            "roleId": role_id,
            "deptId": u["department_id"],
            "dept": dept_obj.get("department_name", u["department_id"]),
            "deptCode": dept_obj.get("short_code", ""),
            "isCMHead": email == "cm.head@kletech.ac.in",
            "routePage": route_page
        }

    def _next_request_id(self, existing_rows):
        existing_ids = set()
        max_num = 0
        for r in existing_rows:
            rid = str(r.get("request_id") or r.get("Request_ID") or r.get("id") or "").strip()
            if rid:
                existing_ids.add(rid.upper())
            m = re.match(r"^REQ-(?:FAC-)?(\d+)$", rid, re.IGNORECASE)
            if m:
                n = int(m.group(1))
                if n < 10000 and n > max_num:
                    max_num = n
        next_num = max_num + 1
        candidate = f"REQ-{next_num:03d}"
        while candidate.upper() in existing_ids:
            next_num += 1
            candidate = f"REQ-{next_num:03d}"
        return candidate

    def create_booking(self, payload):
        with _LOCK:
            if not self.connected and not self.connect():
                return {"error": "Supabase database is currently unavailable.", "code": 503}

            fac_id = payload.get("facilityId") or payload.get("Facility_ID")
            fac_rows = self._rest("GET", f"facility?select=*&facility_id=eq.{quote(str(fac_id), safe='')}")
            if not fac_rows:
                return {"error": "Selected facility not found in database.", "code": 404}
            fac = fac_rows[0]

            attendees = int(payload.get("attendees", 0) or 0)
            if attendees <= 0:
                return {"error": "Attendees must be greater than zero.", "code": 400}
            if attendees > int(fac["capacity"]):
                return {"error": f"Capacity exceeded: {fac['facility_name']} holds {fac['capacity']} seats ({attendees} requested).", "code": 400}

            b_date = payload.get("date") or payload.get("bookingDate") or payload.get("Booking_Date")
            start_t = payload.get("startTime") or payload.get("Start_Time")
            end_t = payload.get("endTime") or payload.get("End_Time")
            if not b_date or not start_t or not end_t:
                return {"error": "Date, Start Time, and End Time are required.", "code": 400}
            if parse_minutes(end_t) <= parse_minutes(start_t):
                return {"error": "End Time must be strictly after Start Time.", "code": 400}

            is_placement = bool(payload.get("requesterDeptId") == "DEPT_PLACEMENT" or payload.get("isPlacementPriority"))
            is_fm_direct = bool(payload.get("requesterRole") in ("fm", "facility_manager") or payload.get("isFMDirect"))
            can_override = bool(is_placement or is_fm_direct or payload.get("isOverride"))

            existing_for_fac = self._rest(
                "GET",
                f"booking_request?select=*&facility_id=eq.{quote(str(fac_id), safe='')}&booking_date=eq.{quote(str(b_date), safe='')}"
            )
            clashing_req = None
            for ex in existing_for_fac:
                if ex.get("status") in ("Rejected", "Cancelled"):
                    continue
                if intervals_overlap(start_t, end_t, ex["start_time"], ex["end_time"]):
                    clashing_req = ex
                    if not can_override:
                        return {
                            "error": f"Double-Booking Prevented (FR13): '{fac['facility_name']}' already has '{ex.get('event_name')}' booked for {ex.get('time_display') or ex['start_time'] + ' - ' + ex['end_time']} on {b_date}.",
                            "code": 409,
                            "conflict": normalize_booking(ex)
                        }
                    break

            all_ids = self._rest("GET", "booking_request?select=request_id")
            req_id = self._next_request_id(all_ids)
            ts_disp, _ = now_timestamps()

            is_central = bool(fac.get("is_centralized"))
            dept_id = fac["department_id"]
            depts = self._rest("GET", f"department?select=*&department_id=eq.{quote(dept_id, safe='')}")
            dept_name = depts[0]["department_name"] if depts else dept_id
            dept_code = depts[0].get("short_code", dept_id) if depts else dept_id

            status = "Pending C&M Head" if is_fm_direct else "Under Review"
            if is_fm_direct:
                overridden_id = clashing_req.get("request_id") if clashing_req else payload.get("overriddenRequestId")
                current_stage = f"Pending C&M Head Final Approval (Administrative Override: {overridden_id})" if (clashing_req and overridden_id) else "Pending C&M Head Final Approval"
                forwarded_to = "C&M Head (Er. B. R. Patil)"
            elif is_central:
                current_stage = "Pending Facility Manager Review"
                forwarded_to = "Facility Manager (Shashidhar Patil)"
            else:
                current_stage = f"Pending HOD Approval ({dept_name})"
                forwarded_to = f"{dept_code} HOD"

            if is_placement and clashing_req:
                overridden_id = clashing_req.get("request_id") or payload.get("overriddenRequestId")
                current_stage = f"Placement Priority Review (Overriding {overridden_id})"

            av_authority = "InfoCell Coordinator" if fac_id == "FAC_01" else f"{dept_code} Department AV Support"
            time_disp = f"{minutes_to_display(parse_minutes(start_t))} - {minutes_to_display(parse_minutes(end_t))}"
            user_id = payload.get("userId") or payload.get("User_ID") or "USR_SC_01"

            row = {
                "request_id": req_id,
                "user_id": user_id,
                "facility_id": fac_id,
                "booking_date": b_date,
                "start_time": start_t,
                "end_time": end_t,
                "purpose": payload.get("purpose", "").strip() or payload.get("eventName", "").strip(),
                "event_name": payload.get("eventName", "").strip() or "Campus Event",
                "status": status,
                "submitted_at": ts_disp,
                "time_display": time_disp,
                "attendees": attendees,
                "facility_name": fac["facility_name"],
                "facility_type": "Centralised" if is_central else "Departmental",
                "requester_name": payload.get("requesterName", "Campus Requester").strip(),
                "current_stage": current_stage,
                "forwarded_to": forwarded_to,
                "av_support_authority": av_authority,
                "av_status": "Awaiting Approval",
                "remarks": payload.get("remarks") or (
                    "Direct booking initiated by Facility Manager; forwarded directly to C&M Head for sanction."
                    if is_fm_direct else f"Submitted at {ts_disp}; forwarded to {forwarded_to}."
                )
            }
            inserted = self._rest("POST", "booking_request", [row])
            out = normalize_booking(inserted[0] if inserted else row)
            out["isPlacementPriority"] = is_placement
            out["isOverride"] = bool((is_placement or is_fm_direct) and clashing_req)
            out["overriddenRequestId"] = clashing_req.get("request_id") if ((is_placement or is_fm_direct) and clashing_req) else payload.get("overriddenRequestId")
            return {"code": 201, "request": out}

    def apply_decision(self, req_id, payload):
        with _LOCK:
            if not self.connected and not self.connect():
                return {"error": "Supabase database is currently unavailable.", "code": 503}

            rows = self._rest("GET", f"booking_request?select=*&request_id=eq.{quote(req_id, safe='')}")
            if not rows:
                return {"error": f"Booking request {req_id} not found.", "code": 404}
            b = rows[0]
            fac_id = b["facility_id"]
            fac_rows = self._rest("GET", f"facility?select=*&facility_id=eq.{quote(fac_id, safe='')}")
            fac = fac_rows[0] if fac_rows else {}
            dept_id = fac.get("department_id", "DEPT_CM")
            depts = self._rest("GET", f"department?select=*&department_id=eq.{quote(dept_id, safe='')}")
            dept_name = depts[0]["department_name"] if depts else dept_id
            dept_code = depts[0].get("short_code", dept_id) if depts else dept_id

            action = payload.get("action")
            reason = (payload.get("reason") or payload.get("remarks") or "").strip()
            actor_name = (payload.get("actorName") or "Authorized Reviewer").strip()
            actor_id = payload.get("actorUserId") or payload.get("actorId") or "USR_FM_01"
            ts_disp, _ = now_timestamps()

            if action in ("cm_sanction", "hod_approve"):
                clashes = self._rest(
                    "GET",
                    f"booking_request?select=*&facility_id=eq.{quote(fac_id, safe='')}&booking_date=eq.{quote(b['booking_date'], safe='')}"
                )
                for ex in clashes:
                    if ex["request_id"] != req_id and ex["status"] in ("Confirmed", "AV Notified"):
                        if intervals_overlap(b["start_time"], b["end_time"], ex["start_time"], ex["end_time"]):
                            return {
                                "error": f"Conflict Guard (FR13): Cannot approve because '{ex.get('event_name')}' ({ex.get('time_display')}) is already Confirmed for {b['facility_name']} on {b['booking_date']}.",
                                "code": 409
                            }

            updates = {}
            notif = None
            approval_decision = None

            if action == "fm_approve":
                updates = {
                    "status": "Pending C&M Head",
                    "current_stage": "Pending C&M Head Final Approval",
                    "forwarded_to": "C&M Head (Er. B. R. Patil)",
                    "remarks": f"Verified by Facility Manager ({ts_disp}); forwarded to C&M Head."
                }
                approval_decision = "Forwarded to C&M Head"
                actor_id = payload.get("actorUserId") or "USR_FM_01"
                notif = {
                    "type": "Forwarded",
                    "title": f"Forwarded to C&M Head: {req_id}",
                    "message": f"'{b['event_name']}' ({b['facility_name']}) cleared FM review at {ts_disp} and forwarded to C&M Head."
                }
            elif action == "fm_reject":
                updates = {
                    "status": "Rejected",
                    "current_stage": "Rejected by Facility Manager",
                    "remarks": f"Rejected by Facility Manager ({ts_disp}): {reason or 'Capacity/Operational clash'}"
                }
                approval_decision = "Rejected"
                notif = {
                    "type": "Rejected",
                    "title": f"Booking Rejected: {req_id} ({b['facility_name']})",
                    "message": f"Rejected by Facility Manager at {ts_disp}. Reason: {reason or 'Operational constraint'}."
                }
            elif action == "cm_sanction":
                av_authority = "InfoCell Coordinator" if fac_id == "FAC_01" else f"{dept_code} Department AV Support"
                av_status = "Pending InfoCell AV" if fac_id == "FAC_01" else "Pending Dept AV Support"
                updates = {
                    "status": "Confirmed",
                    "av_support_authority": av_authority,
                    "av_status": av_status,
                    "forwarded_to": av_authority,
                    "current_stage": f"Sanctioned — Forwarded to {av_authority} for AV Support",
                    "remarks": f"Sanctioned by C&M Head ({ts_disp}). Forwarded to {av_authority}."
                }
                approval_decision = "Approved"
                actor_id = payload.get("actorUserId") or "USR_CM_01"
                notif = {
                    "type": "Approved",
                    "title": f"Booking Sanctioned: {req_id} ({b['facility_name']})",
                    "message": f"Sanctioned at {ts_disp}. AV support routed to {av_authority}."
                }
            elif action == "cm_reject":
                updates = {
                    "status": "Rejected",
                    "current_stage": "Rejected by C&M Head",
                    "remarks": f"Rejected by C&M Head ({ts_disp}): {reason or 'Reserved for institutional priority.'}"
                }
                approval_decision = "Rejected"
                notif = {
                    "type": "Rejected",
                    "title": f"Booking Rejected: {req_id} ({b['facility_name']})",
                    "message": f"Rejected by C&M Head at {ts_disp}. Reason: {reason or 'Executive decision'}."
                }
            elif action == "hod_approve":
                av_authority = f"{dept_code} Department AV Support"
                updates = {
                    "status": "Confirmed",
                    "av_support_authority": av_authority,
                    "av_status": "Pending Dept AV Support",
                    "forwarded_to": f"{dept_name} AV Support",
                    "current_stage": f"Approved by {dept_code} HOD — Forwarded to {dept_code} Dept AV Support",
                    "remarks": f"Academic approval granted by {actor_name} ({ts_disp}); forwarded to {dept_name} for AV support."
                }
                approval_decision = "Approved"
                notif = {
                    "type": "Approved",
                    "title": f"Booking Approved: {req_id} ({b['facility_name']})",
                    "message": f"Approved by {actor_name} at {ts_disp}. Routed to {dept_name} AV support."
                }
            elif action == "hod_reject":
                updates = {
                    "status": "Rejected",
                    "current_stage": f"Rejected by {dept_code} HOD",
                    "remarks": f"Rejected by {actor_name} ({ts_disp}): {reason or 'Scheduled departmental academic activity.'}"
                }
                approval_decision = "Rejected"
                notif = {
                    "type": "Rejected",
                    "title": f"Booking Rejected: {req_id} ({b['facility_name']})",
                    "message": f"Rejected by {actor_name} at {ts_disp}. Reason: {reason or 'Academic conflict'}."
                }
            elif action == "infocell_clear":
                if fac_id != "FAC_01":
                    return {"error": f"Only KLE Tech Auditorium bookings route to InfoCell. '{b['facility_name']}' AV is handled by {dept_name}.", "code": 400}
                updates = {
                    "status": "AV Notified",
                    "av_status": "InfoCell AV Cleared",
                    "current_stage": "AV Support Dispatched (InfoCell Coordinator)",
                    "remarks": f"Auditorium AV technical clearance granted by {actor_name} at {ts_disp}."
                }
                approval_decision = "AV Notified"
                notif = {
                    "type": "AV Ready",
                    "title": f"Auditorium AV Ready: {req_id}",
                    "message": f"InfoCell Coordinator dispatched sound, PA, and projection team for '{b['event_name']}' at {ts_disp}."
                }
            elif action == "dept_av_clear":
                if fac_id == "FAC_01":
                    return {"error": "KLE Tech Auditorium AV is cleared by InfoCell Coordinator.", "code": 400}
                updates = {
                    "status": "AV Notified",
                    "av_status": "Dept AV Cleared",
                    "current_stage": f"AV Support Ready ({dept_code} Department)",
                    "remarks": f"Department AV setup cleared by {actor_name} at {ts_disp}."
                }
                approval_decision = "AV Notified"
                notif = {
                    "type": "AV Ready",
                    "title": f"Dept AV Setup Ready: {req_id} ({b['facility_name']})",
                    "message": f"{dept_name} AV team confirmed projector/mics readiness for '{b['event_name']}' at {ts_disp}."
                }
            elif action == "cancel":
                updates = {
                    "status": "Rejected",
                    "current_stage": "Cancelled by Requester",
                    "remarks": f"Cancelled by requester at {ts_disp}."
                }
                approval_decision = "Cancelled"
            else:
                return {"error": f"Unknown decision action: {action}", "code": 400}

            updated_rows = self._rest("PATCH", f"booking_request?request_id=eq.{quote(req_id, safe='')}", updates)

            cancel_conf_id = payload.get("cancelConflictingId")
            if action in ("fm_approve", "cm_sanction") and cancel_conf_id:
                conf_updates = {
                    "status": "Rejected",
                    "current_stage": "Rejected: Overbooked by Placement Cell",
                    "remarks": f"Rejected: Venue overbooked and reallocated to Placement Cell for '{b.get('event_name', 'Placement Drive')} - {req_id}'."
                }
                self._rest("PATCH", f"booking_request?request_id=eq.{quote(cancel_conf_id, safe='')}", conf_updates)
                self._rest("POST", "notification", [{
                    "id": f"NOTIF-{int(datetime.now().timestamp() * 1000) % 100000:05d}-CANC",
                    "request_id": cancel_conf_id,
                    "target_role": "user",
                    "target_email": "",
                    "type": "Rejection",
                    "title": f"Booking Rejected: Overbooked by Placement Cell ({b.get('facility_name')})",
                    "message": f"Your booking for {b.get('facility_name')} has been REJECTED because the venue was overbooked by the Placement Cell for '{b.get('event_name')}'. Please choose an alternate venue or slot.",
                    "timestamp": ts_disp,
                    "read": False
                }])

            if approval_decision:
                self._rest("POST", "approval", [{
                    "approval_id": f"APP-{int(datetime.now().timestamp() * 1000) % 100000:05d}",
                    "request_id": req_id,
                    "approver_id": actor_id,
                    "approver_name": actor_name,
                    "decision": approval_decision,
                    "remarks": updates.get("remarks", ""),
                    "review_date_time": ts_disp
                }])

            if notif:
                self._rest("POST", "notification", [{
                    "id": f"NOTIF-{int(datetime.now().timestamp() * 1000) % 1000000:06d}",
                    "request_id": req_id,
                    "target_role": "user",
                    "target_email": "",
                    "type": notif["type"],
                    "title": notif["title"],
                    "message": notif["message"],
                    "timestamp": ts_disp,
                    "read": False
                }])

            return {"code": 200, "request": normalize_booking(updated_rows[0] if updated_rows else {**b, **updates})}

    def mark_notifications_read(self, role=None, email=None, notif_id=None):
        if not self.connected:
            return
        try:
            if notif_id:
                self._rest("PATCH", f"notification?id=eq.{quote(notif_id, safe='')}", {"read": True})
            elif email:
                self._rest("PATCH", f"notification?target_email=eq.{quote(email.lower(), safe='')}", {"read": True})
            elif role:
                self._rest("PATCH", f"notification?target_role=eq.{quote(role, safe='')}", {"read": True})
            else:
                self._rest("PATCH", "notification?read=eq.false", {"read": True})
        except Exception:
            pass


DB = None


class FMSHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def _send_json(self, code, data):
        body = json.dumps(data, indent=2).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        length = int(self.headers.get("Content-Length", 0))
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            info = DB.get_health()
            info["hostIp"] = get_local_ip()
            info["port"] = PORT
            self._send_json(200, info)
            return

        if path == "/api/bootstrap":
            self._send_json(200, DB.get_bootstrap())
            return

        if path == "/api/sync":
            boot = DB.get_bootstrap()
            self._send_json(200, {
                "db": boot.get("db", "supabase"),
                "requests": boot.get("requests", []),
                "approvals": boot.get("approvals", []),
                "notifications": boot.get("notifications", []),
                "departments": boot.get("departments", []),
                "facilities": boot.get("facilities", [])
            })
            return

        if path == "/api/notifications":
            qs = parse_qs(parsed.query)
            role = (qs.get("role") or [None])[0]
            email = (qs.get("email") or [None])[0]
            boot = DB.get_bootstrap()
            notifs = boot.get("notifications", [])
            if role or email:
                notifs = [
                    n for n in notifs
                    if (role and n.get("target_role") == role)
                    or (email and (n.get("target_email") or "").lower() == email.lower())
                ]
            self._send_json(200, {"notifications": notifs})
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        try:
            payload = self._read_json()
        except Exception as e:
            self._send_json(400, {"error": f"Invalid JSON payload: {e}"})
            return

        if path == "/api/login":
            email = payload.get("email", "")
            password = payload.get("password", "")
            user = DB.authenticate(email, password)
            if not user:
                self._send_json(401, {"ok": False, "error": "Invalid institutional email or password."})
                return
            self._send_json(200, {"ok": True, "user": user, "db": "supabase"})
            return

        if path == "/api/requests":
            res = DB.create_booking(payload)
            code = res.pop("code", 200)
            self._send_json(code, res)
            return

        m = re.match(r"^/api/requests/([^/]+)/decision$", path)
        if m:
            req_id = m.group(1)
            res = DB.apply_decision(req_id, payload)
            code = res.pop("code", 200)
            self._send_json(code, res)
            return

        if path == "/api/notifications/read":
            DB.mark_notifications_read(
                role=payload.get("role"),
                email=payload.get("email"),
                notif_id=payload.get("notificationId")
            )
            self._send_json(200, {"ok": True})
            return

        if path == "/api/sync":
            try:
                DB._save_local_snapshot(payload)
                self._send_json(200, {"status": "synced", "db": "supabase" if DB.connected else "json-fallback"})
            except Exception as e:
                self._send_json(500, {"error": str(e)})
            return

        super().do_POST()


if __name__ == "__main__":
    project_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(project_dir)
    load_dotenv()
    DB = SupabaseDatabase()

    local_ip = get_local_ip()

    print("=" * 72)
    print("  KLE TECHNOLOGICAL UNIVERSITY - CAMPUS FACILITY SCHEDULING SYSTEM")
    print("  MULTI-LAPTOP LIVE SYNC SERVER (BACKED BY SUPABASE CLOUD DATABASE)")
    print("=" * 72)
    print("  • Database Engine   : SUPABASE POSTGRESQL + REALTIME WEBSOCKETS")
    print(f"  • Project URL       : {DB.url}")
    print(f"  • Host App URL      : http://localhost:{PORT}")
    print(f"  • LAN Multi-Laptop  : http://{local_ip}:{PORT}")
    print("=" * 72)

    socketserver.ThreadingTCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("", PORT), FMSHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
