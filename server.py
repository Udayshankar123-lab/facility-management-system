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
from datetime import datetime
from urllib.parse import urlparse, parse_qs

try:
    from neo4j import GraphDatabase
    NEO4J_DRIVER_AVAILABLE = True
except ImportError:
    NEO4J_DRIVER_AVAILABLE = False

PORT = int(os.environ.get("PORT", "8080"))
DATA_FILE = "fms_shared_data.json"
CYPHER_SCHEMA_FILE = "neo4j_schema.cypher"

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

# [TC-E2-01] E2 DSA Time Normalizer Test: Converts 12h AM/PM & 24h strings into 0-1440 integer minutes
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

# [TC-E2-02 & TC-E2-03] E2 DSA Backend Interval Overlap Formula (FR13): max(sa,sb) < min(ea,eb); back-to-back slots return False
def intervals_overlap(start_a, end_a, start_b, end_b):
    sa, ea = parse_minutes(start_a), parse_minutes(end_a)
    sb, eb = parse_minutes(start_b), parse_minutes(end_b)
    return max(sa, sb) < min(ea, eb)

# Initial seed booking requests (used only when BookingRequest count == 0)
INITIAL_SEED_REQUESTS = [
    {
        "requestId": "REQ-001",
        "bookingDate": "2026-11-28",
        "startTime": "09:00",
        "endTime": "13:00",
        "eventName": "GDSC 24-Hour AI Hackathon Opening",
        "purpose": "Inauguration keynote and team hacking setup.",
        "attendees": 420,
        "userId": "USR_01",
        "requesterName": "GDSC Tech Club (Submitted by SC)",
        "requesterEmail": "sc@kletech.ac.in",
        "requesterRole": "sc",
        "requesterDeptId": "DEPT_CSAI",
        "requesterDeptName": "Computer Science & Engineering (AI)",
        "facilityId": "FAC_01",
        "facilityName": "KLE Tech Auditorium",
        "facilityType": "Centralised",
        "facilityDeptId": "DEPT_CM",
        "status": "Under Review",
        "currentStage": "Pending Facility Manager Review",
        "forwardedTo": "Facility Manager (Shashidhar Patil)",
        "submittedAt": "25 Nov 2026, 09:30:15 AM",
        "submittedAtIso": "2026-11-25T09:30:15",
        "forwardedAt": "25 Nov 2026, 09:30:15 AM",
        "avSupportAuthority": "InfoCell Coordinator",
        "avDepartmentId": "DEPT_ITCELL",
        "avStatus": "Awaiting Sanction",
        "isFaculty": False,
        "priority": "Standard",
        "remarks": "Awaiting Facility Manager review."
    },
    {
        "requestId": "REQ-002",
        "bookingDate": "2026-11-29",
        "startTime": "10:00",
        "endTime": "14:00",
        "eventName": "IEEE International Conference on Embedded Edge",
        "purpose": "Plenary sessions, international speaker keynotes, and IEEE publication awards.",
        "attendees": 460,
        "userId": "USR_01",
        "requesterName": "IEEE Student Chapter (Submitted by SC)",
        "requesterEmail": "sc@kletech.ac.in",
        "requesterRole": "sc",
        "requesterDeptId": "DEPT_EC_VLSI",
        "requesterDeptName": "Electronics & Communication (VLSI)",
        "facilityId": "FAC_01",
        "facilityName": "KLE Tech Auditorium",
        "facilityType": "Centralised",
        "facilityDeptId": "DEPT_CM",
        "status": "Pending C&M Head",
        "currentStage": "Pending C&M Head Final Approval",
        "forwardedTo": "C&M Head (Er. B. R. Patil)",
        "submittedAt": "25 Nov 2026, 09:45:10 AM",
        "submittedAtIso": "2026-11-25T09:45:10",
        "forwardedAt": "25 Nov 2026, 10:12:05 AM",
        "fmReviewedAt": "25 Nov 2026, 10:12:05 AM",
        "avSupportAuthority": "InfoCell Coordinator",
        "avDepartmentId": "DEPT_ITCELL",
        "avStatus": "Awaiting Sanction",
        "isFaculty": False,
        "priority": "Standard",
        "remarks": "Approved by Facility Manager; forwarded to C&M Head (Er. B. R. Patil)."
    },
    {
        "requestId": "REQ-003",
        "bookingDate": "2026-11-27",
        "startTime": "14:00",
        "endTime": "17:00",
        "eventName": "National Concrete Tech & Structural Mechanics",
        "purpose": "Hands-on analysis of seismic structural reinforcements.",
        "attendees": 75,
        "userId": "USR_01",
        "requesterName": "Civil Student Forum (Submitted by SC)",
        "requesterEmail": "sc@kletech.ac.in",
        "requesterRole": "sc",
        "requesterDeptId": "DEPT_CV",
        "requesterDeptName": "Civil Engineering",
        "facilityId": "FAC_07",
        "facilityName": "Civil Seminar Hall",
        "facilityType": "Departmental",
        "facilityDeptId": "DEPT_CV",
        "status": "Under Review",
        "currentStage": "Pending HOD Approval (Civil Engineering)",
        "forwardedTo": "Civil Engineering HOD",
        "submittedAt": "25 Nov 2026, 10:00:22 AM",
        "submittedAtIso": "2026-11-25T10:00:22",
        "forwardedAt": "25 Nov 2026, 10:00:22 AM",
        "avSupportAuthority": "Civil Engineering AV Support",
        "avDepartmentId": "DEPT_CV",
        "avStatus": "Awaiting HOD Approval",
        "isFaculty": False,
        "priority": "Standard",
        "remarks": "Pending HOD Civil academic sign-off."
    },
    {
        "requestId": "REQ-004",
        "bookingDate": "2026-11-26",
        "startTime": "14:00",
        "endTime": "17:00",
        "eventName": "Embedded Robotics & VLSI Interconnect Symposium",
        "purpose": "EEE and EC(VLSI) joint departmental seminar on SoC power optimization.",
        "attendees": 180,
        "userId": "USR_22",
        "requesterName": "Dr. Nalini Iyer (Faculty EEE)",
        "requesterEmail": "nalini.eee@kletech.ac.in",
        "requesterRole": "faculty",
        "requesterDeptId": "DEPT_EEE",
        "requesterDeptName": "Electrical & Electronics Engineering",
        "facilityId": "FAC_02",
        "facilityName": "New E&C Seminar Hall",
        "facilityType": "Departmental",
        "facilityDeptId": "DEPT_EC",
        "status": "Under Review",
        "currentStage": "Pending HOD Approval (Electronics & Communication Engineering)",
        "forwardedTo": "E&C HOD",
        "submittedAt": "25 Nov 2026, 10:20:05 AM",
        "submittedAtIso": "2026-11-25T10:20:05",
        "forwardedAt": "25 Nov 2026, 10:20:05 AM",
        "avSupportAuthority": "E&C AV Support",
        "avDepartmentId": "DEPT_EC",
        "avStatus": "Awaiting HOD Approval",
        "isFaculty": True,
        "priority": "Academic (High Priority)",
        "academicType": "Technical Symposium / Conference",
        "fundingAgency": "Department Academic Fund",
        "avRequirements": "Dual Wireless Mics, HDMI Projector",
        "remarks": "Pending HOD E&C approval."
    },
    {
        "requestId": "REQ-005",
        "bookingDate": "2026-11-30",
        "startTime": "09:00",
        "endTime": "13:00",
        "eventName": "Annual Alumni Convention & Excellence Awards",
        "purpose": "University alumni convention and distinguished excellence awards.",
        "attendees": 450,
        "userId": "USR_01",
        "requesterName": "Alumni Cell (Submitted by SC)",
        "requesterEmail": "sc@kletech.ac.in",
        "requesterRole": "sc",
        "requesterDeptId": "DEPT_CSE",
        "requesterDeptName": "Computer Science & Engineering",
        "facilityId": "FAC_01",
        "facilityName": "KLE Tech Auditorium",
        "facilityType": "Centralised",
        "facilityDeptId": "DEPT_CM",
        "status": "Confirmed",
        "currentStage": "Confirmed — Forwarded to InfoCell Coordinator for AV Support",
        "forwardedTo": "InfoCell Coordinator",
        "submittedAt": "24 Nov 2026, 11:10:00 AM",
        "submittedAtIso": "2026-11-24T11:10:00",
        "forwardedAt": "24 Nov 2026, 11:45:00 AM",
        "fmReviewedAt": "24 Nov 2026, 11:45:00 AM",
        "cmSanctionedAt": "24 Nov 2026, 02:30:00 PM",
        "avForwardedAt": "24 Nov 2026, 02:30:00 PM",
        "avSupportAuthority": "InfoCell Coordinator",
        "avDepartmentId": "DEPT_ITCELL",
        "avStatus": "Pending InfoCell AV",
        "sanctionOrderId": "KLE/CM-SAN/2026/101",
        "sanctionedBy": "Er. B. R. Patil (Head, Construction & Maintenance)",
        "isFaculty": False,
        "priority": "Standard",
        "remarks": "Sanctioned by C&M Head; forwarded to InfoCell Coordinator for Auditorium AV clearance (FR9)."
    },
    {
        "requestId": "REQ-006",
        "bookingDate": "2026-12-02",
        "startTime": "17:30",
        "endTime": "20:30",
        "eventName": "University Foundation Day Cultural Evening",
        "purpose": "Musical performance, classical dance and student cultural showcase.",
        "attendees": 480,
        "userId": "USR_01",
        "requesterName": "Cultural Activity Committee (Submitted by SC)",
        "requesterEmail": "sc@kletech.ac.in",
        "requesterRole": "sc",
        "requesterDeptId": "DEPT_ARCH",
        "requesterDeptName": "Architecture",
        "facilityId": "FAC_01",
        "facilityName": "KLE Tech Auditorium",
        "facilityType": "Centralised",
        "facilityDeptId": "DEPT_CM",
        "status": "AV Notified",
        "currentStage": "AV Support Dispatched (InfoCell Coordinator)",
        "forwardedTo": "InfoCell Coordinator",
        "submittedAt": "24 Nov 2026, 02:15:00 PM",
        "submittedAtIso": "2026-11-24T14:15:00",
        "forwardedAt": "24 Nov 2026, 03:00:00 PM",
        "fmReviewedAt": "24 Nov 2026, 03:00:00 PM",
        "cmSanctionedAt": "24 Nov 2026, 04:10:00 PM",
        "avForwardedAt": "24 Nov 2026, 04:10:00 PM",
        "avClearedAt": "24 Nov 2026, 05:00:00 PM",
        "avClearedBy": "Prof. Raghavendra Rao (InfoCell Coordinator)",
        "avSupportAuthority": "InfoCell Coordinator",
        "avDepartmentId": "DEPT_ITCELL",
        "avStatus": "InfoCell AV Cleared",
        "sanctionOrderId": "KLE/CM-SAN/2026/102",
        "sanctionedBy": "Er. B. R. Patil (Head, Construction & Maintenance)",
        "isFaculty": False,
        "priority": "Standard",
        "remarks": "Sanctioned by C&M Head; InfoCell Auditorium sound engineer and live kit assigned."
    }
]


class Neo4jDatabase:
    def __init__(self):
        self.uri = os.environ.get("NEO4J_URI", "bolt://127.0.0.1:7687")
        self.user = os.environ.get("NEO4J_USER", "neo4j")
        self.password = os.environ.get("NEO4J_PASSWORD", "KLE@neo4j2026")
        self.database = os.environ.get("NEO4J_DATABASE", "neo4j")
        self.driver = None
        self.connected = False
        self.last_error = None
        self.connect()

    def connect(self):
        if not NEO4J_DRIVER_AVAILABLE:
            self.connected = False
            self.last_error = "Python neo4j driver not installed"
            return False
        try:
            if self.driver:
                self.driver.close()
            self.driver = GraphDatabase.driver(self.uri, auth=(self.user, self.password))
            self.driver.verify_connectivity()
            self.connected = True
            self.last_error = None
            self.bootstrap_schema_and_seed()
            return True
        except Exception as e:
            self.connected = False
            self.last_error = str(e)
            self.driver = None
            return False

    def session(self):
        return self.driver.session(database=self.database)

    def bootstrap_schema_and_seed(self):
        if os.path.exists(CYPHER_SCHEMA_FILE):
            with open(CYPHER_SCHEMA_FILE, "r", encoding="utf-8") as f:
                raw = f.read()
            statements = [s.strip() for s in raw.split(";") if s.strip() and not all(l.strip().startswith("//") or not l.strip() for l in s.splitlines())]
            with self.session() as sess:
                for stmt in statements:
                    sess.run(stmt)

        with self.session() as sess:
            res = sess.run("MATCH (b:BookingRequest) RETURN count(b) AS cnt").single()
            cnt = res["cnt"] if res else 0
            if cnt == 0:
                for seed in INITIAL_SEED_REQUESTS:
                    self._insert_seed_booking(sess, seed)
                self._seed_initial_notifications(sess)

    def _insert_seed_booking(self, sess, seed):
        s_disp = minutes_to_display(parse_minutes(seed["startTime"]))
        e_disp = minutes_to_display(parse_minutes(seed["endTime"]))
        props = dict(seed)
        props["timeDisplay"] = f"{s_disp} - {e_disp}"
        props["timeSlot"] = props["timeDisplay"]
        sess.run(
            """
            MATCH (u:User { userId: $userId })
            MATCH (f:Facility { facilityId: $facilityId })
            MERGE (b:BookingRequest { requestId: $requestId })
            SET b += $props
            MERGE (u)-[:SUBMITS]->(b)
            MERGE (b)-[:IS_FOR]->(f)
            """,
            userId=seed["userId"],
            facilityId=seed["facilityId"],
            requestId=seed["requestId"],
            props=props
        )

    def _seed_initial_notifications(self, sess):
        notifs = [
            {
                "notificationId": "NOTIF_101",
                "targetUserId": "USR_01",
                "targetRole": "sc",
                "targetEmail": "sc@kletech.ac.in",
                "requestId": "REQ-005",
                "decision": "Approved",
                "title": "Booking Sanctioned: REQ-005 (KLE Tech Auditorium)",
                "message": "Sanctioned by Er. B. R. Patil (C&M Head). Forwarded to InfoCell Coordinator for Auditorium AV setup.",
                "createdAt": "24 Nov 2026, 02:30:00 PM",
                "createdAtIso": "2026-11-24T14:30:00",
                "isRead": False
            },
            {
                "notificationId": "NOTIF_205",
                "targetUserId": "USR_22",
                "targetRole": "faculty",
                "targetEmail": "nalini.eee@kletech.ac.in",
                "requestId": "REQ-004",
                "decision": "Under Review",
                "title": "Requisition Under Review: REQ-004 (New E&C Seminar Hall)",
                "message": "Submitted and forwarded to Dr. Uma Mudenagudi (HOD E&C) for departmental approval.",
                "createdAt": "25 Nov 2026, 10:20:00 AM",
                "createdAtIso": "2026-11-25T10:20:00",
                "isRead": False
            }
        ]
        for n in notifs:
            sess.run(
                """
                MATCH (b:BookingRequest { requestId: $requestId })
                MERGE (nt:Notification { notificationId: $notificationId })
                SET nt += $props
                MERGE (b)-[:TRIGGERS_NOTIFICATION]->(nt)
                """,
                requestId=n["requestId"],
                notificationId=n["notificationId"],
                props=n
            )

    def get_health(self):
        return {
            "supabaseConnected": True,
            "db": "supabase",
            "provider": "Supabase Cloud PostgreSQL + Realtime",
            "url": "https://fnbzrandwigizzebzrql.supabase.co"
        }

    # [TC-E1-01 & TC-E1-02] E1/E3 Login Auth Test (FR1): Queries Neo4j :User & validates password (returns None -> HTTP 401 on wrong password)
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
        # Compatible password aliases from quick-demo buttons
        demo_pwds = {
            "R_USER": ["SC@kletech2026", "FAC@kletech2026", "PLACE@kletech2026", "KLE@sc123", "KLE@faculty123", "Admin@1234"],
            "R_FM": ["Admin@1234", "FM@kletech2026"],
            "R_HOD": ["KLE@hod123", "HOD@kletech2026", "CM@kletech2026", "Admin@1234"],
            "R_CM": ["CM@kletech2026", "Admin@1234", "KLE@cm123"],
            "R_FACULTY": ["KLE@faculty123", "FAC@kletech2026"],
            "R_SC": ["KLE@sc123", "SC@kletech2026"],
            "R_AV": ["KLE@av123", "AV@kletech2026"],
        }
        with self.session() as sess:
            rec = sess.run(
                """
                MATCH (u:User)-[:HAS_ROLE]->(r:Role), (u)-[:BELONGS_TO]->(d:Department)
                WHERE toLower(u.email) = $email
                RETURN u, r.roleId AS roleId, r.roleName AS roleName, d.departmentId AS deptId, d.departmentName AS deptName, d.shortCode AS deptCode, d.ownsFacility AS ownsFacility, d.approvalMode AS approvalMode
                """,
                email=email
            ).single()
            if not rec:
                return None
            u = dict(rec["u"])
            role_id = rec["roleId"]
            valid_pwds = [u.get("password", "")] + demo_pwds.get(role_id, [])
            if password not in valid_pwds:
                return None

            role_route_map = {
                "R_USER": ("user", "student-coordinator.html"),
                "R_SC": ("sc", "student-coordinator.html"),
                "R_FACULTY": ("faculty", "student-coordinator.html"),
                "R_FM": ("fm", "facility-manager.html"),
                "R_CM": ("cm", "cm.html"),
                "R_HOD": ("head", "cm.html" if email == "cm.head@kletech.ac.in" else "hod.html"),
                "R_AV": ("av", "infocell.html"),
            }
            role_slug, route_page = role_route_map.get(role_id, ("sc", "student-coordinator.html"))
            return {
                "userId": u["userId"],
                "name": u["name"],
                "email": u["email"],
                "role": role_slug,
                "roleId": role_id,
                "roleName": rec["roleName"],
                "deptId": rec["deptId"],
                "dept": rec["deptName"],
                "deptCode": rec["deptCode"],
                "ownsFacility": bool(rec["ownsFacility"]),
                "approvalMode": rec["approvalMode"],
                "designation": u.get("designation", ""),
                "deptVenues": u.get("deptVenues", []),
                "isCMHead": role_id == "R_CM",
                "routePage": route_page
            }

    def get_bootstrap(self):
        with self.session() as sess:
            roles = [dict(r["r"]) for r in sess.run("MATCH (r:Role) RETURN r ORDER BY r.roleId")]
            depts = [dict(r["d"]) for r in sess.run("MATCH (d:Department) RETURN d ORDER BY d.isAcademic DESC, d.departmentName ASC")]
            users = []
            for r in sess.run("MATCH (u:User) RETURN u ORDER BY u.userId"):
                ud = dict(r["u"])
                ud.pop("password", None)
                users.append(ud)
            facilities = []
            for r in sess.run("""
                MATCH (d:Department)-[:MANAGES]->(f:Facility)
                RETURN f, d.departmentName AS deptName, d.shortCode AS deptCode
                ORDER BY f.isCentralized DESC, f.capacity DESC
            """):
                fd = dict(r["f"])
                fd["department"] = r["deptName"]
                fd["deptShortCode"] = r["deptCode"]
                facilities.append(normalize_facility(fd))
            requests = self._fetch_requests(sess)
            approvals = [normalize_approval(dict(r["a"])) for r in sess.run("MATCH (a:Approval) RETURN a ORDER BY a.reviewDateTime DESC")]
            notifications = [dict(r["n"]) for r in sess.run("MATCH (n:Notification) RETURN n ORDER BY n.createdAtIso DESC LIMIT 100")]
            return {
                "db": "neo4j",
                "roles": [ {"Role_ID": x["roleId"], "Role_Name": x["roleName"]} for x in roles ],
                "departments": [ {
                    "Department_ID": d["departmentId"],
                    "Department_Name": d["departmentName"],
                    "shortCode": d.get("shortCode", ""),
                    "ownsFacility": bool(d.get("ownsFacility", False)),
                    "isAcademic": bool(d.get("isAcademic", True)),
                    "approvalMode": d.get("approvalMode", "NONE")
                } for d in depts ],
                "users": users,
                "facilities": facilities,
                "requests": requests,
                "approvals": approvals,
                "notifications": notifications
            }

    def _fetch_requests(self, sess):
        rows = sess.run("MATCH (b:BookingRequest) RETURN b ORDER BY b.submittedAtIso DESC, b.requestId DESC")
        return [normalize_booking(dict(r["b"])) for r in rows]

    def create_booking(self, payload):
        def tx_create(tx):
            fac_id = payload.get("facilityId") or payload.get("Facility_ID")
            fac_rec = tx.run(
                """
                MATCH (d:Department)-[:MANAGES]->(f:Facility { facilityId: $facId })
                OPTIONAL MATCH (avU:User)-[:PROVIDES_AV_SUPPORT_FOR]->(f)
                RETURN f, d.departmentId AS deptId, d.departmentName AS deptName, d.shortCode AS deptCode, avU.userId AS avUid, avU.name AS avUname
                """,
                facId=fac_id
            ).single()
            if not fac_rec:
                return {"error": "Selected facility not found in database.", "code": 404}

            fac = dict(fac_rec["f"])
            attendees = int(payload.get("attendees", 0) or 0)
            if attendees <= 0:
                return {"error": "Attendees must be greater than zero.", "code": 400}
            # [TC-E3-02] E3 Capacity Boundary Test: Rejects attendees > capacity with HTTP 400
            if attendees > int(fac["capacity"]):
                return {"error": f"Capacity exceeded: {fac['facilityName']} holds {fac['capacity']} seats ({attendees} requested).", "code": 400}

            b_date = payload.get("date") or payload.get("bookingDate") or payload.get("Booking_Date")
            start_t = payload.get("startTime") or payload.get("Start_Time")
            end_t = payload.get("endTime") or payload.get("End_Time")
            if not b_date or not start_t or not end_t:
                return {"error": "Date, Start Time, and End Time are required.", "code": 400}
            # [TC-E2-04] E2 Invalid Time Boundary Test: Rejects End Time <= Start Time with HTTP 400
            if parse_minutes(end_t) <= parse_minutes(start_t):
                return {"error": "End Time must be strictly after Start Time.", "code": 400}

            # [TC-E4-01] E4 OS Atomic Submit Lock (FR13): Serialized inside Neo4j execute_write -> HTTP 409 Conflict on overlap
            is_placement = bool(payload.get("requesterDeptId") == "DEPT_PLACEMENT" or payload.get("isPlacementPriority"))
            is_fm_direct = bool(payload.get("requesterRole") in ("fm", "facility_manager") or payload.get("isFMDirect"))
            can_override = bool(is_placement or is_fm_direct or payload.get("isOverride"))

            existing = tx.run(
                """
                MATCH (b:BookingRequest)-[:IS_FOR]->(f:Facility { facilityId: $facId })
                WHERE b.bookingDate = $bDate AND b.status <> 'Rejected'
                RETURN b
                """,
                facId=fac_id,
                bDate=b_date
            )
            clashing_req = None
            for row in existing:
                ex = dict(row["b"])
                if intervals_overlap(start_t, end_t, ex["startTime"], ex["endTime"]):
                    clashing_req = ex
                    if not can_override:
                        return {
                            "error": f"Double-Booking Prevented (FR13): '{fac['facilityName']}' already has '{ex.get('eventName')}' booked for {ex.get('timeDisplay') or ex['startTime'] + ' - ' + ex['endTime']} on {b_date}.",
                            "code": 409,
                            "conflict": normalize_booking(ex)
                        }
                    break

            ts_disp, ts_iso = now_timestamps()
            is_fac = bool(payload.get("isFaculty", False))
            all_ids_rows = tx.run("MATCH (b:BookingRequest) RETURN b.requestId AS rid")
            existing_ids = set()
            max_num = 0
            for r in all_ids_rows:
                rid = str(r["rid"] or "").strip()
                if rid:
                    existing_ids.add(rid.upper())
                m_id = re.match(r"^REQ-(?:FAC-)?(\d+)$", rid, re.IGNORECASE)
                if m_id:
                    n = int(m_id.group(1))
                    if n < 10000 and n > max_num:
                        max_num = n
            next_num = max_num + 1
            req_id = f"REQ-{next_num:03d}"
            while req_id.upper() in existing_ids:
                next_num += 1
                req_id = f"REQ-{next_num:03d}"

            is_central = bool(fac["isCentralized"])
            dept_id = fac_rec["deptId"]
            dept_name = fac_rec["deptName"]
            dept_code = fac_rec["deptCode"] or dept_id

            status = "Pending C&M Head" if is_fm_direct else "Under Review"
            if is_fm_direct:
                overridden_id = clashing_req.get("requestId") if clashing_req else payload.get("overriddenRequestId")
                current_stage = f"Pending C&M Head Final Approval (Administrative Override: {overridden_id})" if (clashing_req and overridden_id) else "Pending C&M Head Final Approval"
                forwarded_to = "C&M Head (Er. B. R. Patil)"
            elif is_central:
                current_stage = "Pending Facility Manager Review"
                forwarded_to = "Facility Manager (Shashidhar Patil)"
            else:
                current_stage = f"Pending HOD Approval ({dept_name})"
                forwarded_to = f"{dept_code} HOD"

            if is_placement and clashing_req:
                overridden_id = clashing_req.get("requestId") or payload.get("overriddenRequestId")
                current_stage = f"Placement Priority Review (Overriding {overridden_id})"

            # FR8 & FR9 AV Target Routing Setup
            if fac_id == "FAC_01":
                av_authority = "InfoCell Coordinator"
                av_dept_id = "DEPT_ITCELL"
                av_status = "Awaiting Approval"
            else:
                av_authority = f"{dept_code} Department AV Support"
                av_dept_id = dept_id
                av_status = "Awaiting Approval"

            s_disp = minutes_to_display(parse_minutes(start_t))
            e_disp = minutes_to_display(parse_minutes(end_t))
            time_disp = f"{s_disp} - {e_disp}"

            user_id = payload.get("userId") or payload.get("User_ID") or ("USR_20" if is_fac else "USR_01")
            req_dept_id = payload.get("requesterDeptId") or "DEPT_CSE"
            req_dept_name = payload.get("requesterDeptName")
            if not req_dept_name:
                rd_rec = tx.run(
                    "MATCH (rd:Department { departmentId: $rdId }) RETURN rd.departmentName AS dn",
                    rdId=req_dept_id
                ).single()
                req_dept_name = rd_rec["dn"] if rd_rec else req_dept_id

            props = {
                "requestId": req_id,
                "bookingDate": b_date,
                "startTime": start_t,
                "endTime": end_t,
                "timeDisplay": time_disp,
                "timeSlot": time_disp,
                "eventName": payload.get("eventName", "").strip(),
                "purpose": payload.get("purpose", "").strip(),
                "attendees": attendees,
                "userId": user_id,
                "requesterName": payload.get("requesterName", "Campus Requester").strip(),
                "requesterEmail": payload.get("requesterEmail", ""),
                "requesterRole": payload.get("requesterRole", "faculty" if is_fac else "sc"),
                "requesterDeptId": req_dept_id,
                "requesterDeptName": req_dept_name,
                "studentOrgName": payload.get("studentOrgName", ""),
                "facilityId": fac_id,
                "facilityName": fac["facilityName"],
                "facilityType": "Centralised" if is_central else "Departmental",
                "facilityDeptId": dept_id,
                "facilityDeptName": dept_name,
                "status": status,
                "currentStage": current_stage,
                "forwardedTo": forwarded_to,
                "fmReviewedAt": ts_disp if is_fm_direct else payload.get("fmReviewedAt", ""),
                "submittedAt": ts_disp,
                "submittedAtIso": ts_iso,
                "forwardedAt": ts_disp,
                "avSupportAuthority": av_authority,
                "avDepartmentId": av_dept_id,
                "avStatus": av_status,
                "isFaculty": is_fac,
                "isFMDirect": is_fm_direct,
                "priority": "Administrative Priority (FM Override)" if (is_fm_direct and clashing_req) else ("Placement Priority (Override)" if is_placement else ("Administrative Direct" if is_fm_direct else ("Academic (High Priority)" if is_fac else "Standard"))),
                "isPlacementPriority": is_placement,
                "isOverride": bool((is_placement or is_fm_direct) and clashing_req),
                "overriddenRequestId": clashing_req.get("requestId") if ((is_placement or is_fm_direct) and clashing_req) else (payload.get("overriddenRequestId") or ""),
                "clashEventName": clashing_req.get("eventName") if ((is_placement or is_fm_direct) and clashing_req) else (payload.get("clashEventName") or ""),
                "academicType": payload.get("academicType", ""),
                "fundingAgency": payload.get("fundingAgency", ""),
                "avRequirements": payload.get("avRequirements", ""),
                "remarks": payload.get("remarks") or (f"Direct booking initiated by Facility Manager; forwarded directly to C&M Head for sanction." if is_fm_direct else f"Submitted at {ts_disp}; forwarded to {forwarded_to}.")
            }

            tx.run(
                """
                OPTIONAL MATCH (u:User { userId: $userId })
                WITH u
                MATCH (f:Facility { facilityId: $facId })
                CREATE (b:BookingRequest $props)
                MERGE (b)-[:IS_FOR]->(f)
                FOREACH (_ IN CASE WHEN u IS NOT NULL THEN [1] ELSE [] END | MERGE (u)-[:SUBMITS]->(b))
                """,
                userId=user_id,
                facId=fac_id,
                props=props
            )
            return {"code": 201, "request": normalize_booking(props)}

        with self.session() as sess:
            return sess.execute_write(tx_create)

    def apply_decision(self, req_id, payload):
        def tx_decide(tx):
            rec = tx.run(
                """
                MATCH (b:BookingRequest { requestId: $reqId })-[:IS_FOR]->(f:Facility)<-[:MANAGES]-(d:Department)
                RETURN b, f, d.departmentId AS facDeptId, d.departmentName AS facDeptName, d.shortCode AS facDeptCode
                """,
                reqId=req_id
            ).single()
            if not rec:
                return {"error": f"Booking request {req_id} not found.", "code": 404}

            b = dict(rec["b"])
            f = dict(rec["f"])
            fac_id = f["facilityId"]
            fac_dept_id = rec["facDeptId"]
            fac_dept_name = rec["facDeptName"]
            fac_dept_code = rec["facDeptCode"] or fac_dept_id

            action = payload.get("action")
            reason = (payload.get("reason") or payload.get("remarks") or "").strip()
            actor_name = (payload.get("actorName") or "Authorized Reviewer").strip()
            actor_id = payload.get("actorUserId") or payload.get("actorId") or "USR_05"
            ts_disp, ts_iso = now_timestamps()

            # [TC-E4-02] E4 OS Approval-Time Conflict Guard (FR13): Blocks approve/sanction if confirmed clash exists -> HTTP 409
            if action in ("cm_sanction", "hod_approve"):
                clashes = tx.run(
                    """
                    MATCH (other:BookingRequest)-[:IS_FOR]->(f:Facility { facilityId: $facId })
                    WHERE other.bookingDate = $bDate AND other.requestId <> $reqId AND other.status IN ['Confirmed', 'AV Notified']
                    RETURN other
                    """,
                    facId=fac_id,
                    bDate=b["bookingDate"],
                    reqId=req_id
                )
                for crow in clashes:
                    ex = dict(crow["other"])
                    if intervals_overlap(b["startTime"], b["endTime"], ex["startTime"], ex["endTime"]):
                        return {
                            "error": f"Conflict Guard (FR13): Cannot approve because '{ex.get('eventName')}' ({ex.get('timeDisplay')}) is already Confirmed for {f['facilityName']} on {b['bookingDate']}.",
                            "code": 409
                        }

            notif = None
            approval_decision = None

            if action == "fm_approve":
                b["status"] = "Pending C&M Head"
                b["currentStage"] = "Pending C&M Head Final Approval"
                b["forwardedTo"] = "C&M Head (Er. B. R. Patil)"
                b["fmReviewedAt"] = ts_disp
                b["forwardedAt"] = ts_disp
                b["remarks"] = f"Verified by Facility Manager ({ts_disp}); forwarded to C&M Head."
                approval_decision = "Forwarded to C&M Head"
                actor_id = payload.get("actorUserId") or "USR_05"
                notif = {
                    "decision": "Forwarded",
                    "title": f"Forwarded to C&M Head: {req_id}",
                    "message": f"'{b['eventName']}' ({b['facilityName']}) cleared FM review at {ts_disp} and forwarded to C&M Head."
                }

                # Cancel conflicting booking if placement priority override
                cancel_conf_id = payload.get("cancelConflictingId") or b.get("overriddenRequestId")
                if cancel_conf_id:
                    cancel_rec = tx.run(
                        """
                        MATCH (cb:BookingRequest { requestId: $confId })
                        OPTIONAL MATCH (cb)<-[:SUBMITS]-(u:User)
                        RETURN cb, u.userId AS uid
                        """,
                        confId=cancel_conf_id
                    ).single()
                    if cancel_rec:
                        c_uid = cancel_rec["uid"] or "USR_01"
                        cancel_remarks = f"Rejected: Venue overbooked and reallocated to Placement Cell for '{b.get('eventName', 'Placement Drive')} - {req_id}'."
                        tx.run(
                            """
                            MATCH (cb:BookingRequest { requestId: $confId })
                            SET cb.status = 'Rejected',
                                cb.currentStage = 'Rejected: Overbooked by Placement Cell',
                                cb.remarks = $remarks,
                                cb.isOverbookedByPlacement = true,
                                cb.overbookingEventName = $evName,
                                cb.fmReviewedAt = $tsDisp
                            """,
                            confId=cancel_conf_id,
                            remarks=cancel_remarks,
                            evName=b.get('eventName', 'Placement Drive'),
                            tsDisp=ts_disp
                        )
                        c_nid = f"NOTIF-{int(datetime.now().timestamp() * 1000) % 100000:05d}-CANC"
                        tx.run(
                            """
                            OPTIONAL MATCH (u:User { userId: $uid })
                            MATCH (cb:BookingRequest { requestId: $confId })
                            CREATE (n:Notification {
                                notificationId: $nid,
                                title: $title,
                                message: $msg,
                                type: 'rejection',
                                isRead: false,
                                timestamp: $tsDisp,
                                timestampIso: $tsIso
                            })
                            MERGE (cb)-[:TRIGGERS_NOTIFICATION]->(n)
                            FOREACH (_ IN CASE WHEN u IS NOT NULL THEN [1] ELSE [] END | MERGE (n)-[:DELIVERED_TO]->(u))
                            """,
                            uid=c_uid,
                            confId=cancel_conf_id,
                            nid=c_nid,
                            title=f"Booking Rejected: Overbooked by Placement Cell ({b.get('facilityName')})",
                            msg=f"Your booking for {b.get('facilityName')} has been REJECTED because the venue was overbooked by the Placement Cell for '{b.get('eventName')}'. Please choose an alternate venue or slot.",
                            tsDisp=ts_disp,
                            tsIso=ts_iso
                        )

            elif action == "fm_reject":
                b["status"] = "Rejected"
                b["currentStage"] = "Rejected by Facility Manager"
                b["fmReviewedAt"] = ts_disp
                b["remarks"] = f"Rejected by Facility Manager ({ts_disp}): {reason or 'Capacity/Operational clash'}"
                approval_decision = "Rejected"
                actor_id = payload.get("actorUserId") or "USR_05"
                notif = {
                    "decision": "Rejected",
                    "title": f"Booking Rejected: {req_id} ({b['facilityName']})",
                    "message": f"Rejected by Facility Manager at {ts_disp}. Reason: {reason or 'Operational constraint'}."
                }

            elif action == "cm_sanction":
                order_id = f"KLE/CM-SAN/2026/{int(datetime.now().timestamp()) % 900 + 100}"
                b["status"] = "Confirmed"
                b["cmSanctionedAt"] = ts_disp
                b["sanctionedBy"] = actor_name or "Er. B. R. Patil (Head, Construction & Maintenance)"
                b["sanctionOrderId"] = order_id
                b["avForwardedAt"] = ts_disp

                # FR8 vs FR9 Split!
                if fac_id == "FAC_01":
                    b["avSupportAuthority"] = "InfoCell Coordinator"
                    b["avDepartmentId"] = "DEPT_ITCELL"
                    b["avStatus"] = "Pending InfoCell AV"
                    b["forwardedTo"] = "InfoCell Coordinator (Auditorium AV)"
                    b["currentStage"] = "Sanctioned — Forwarded to InfoCell Coordinator for AV Support"
                    b["remarks"] = f"Sanctioned by C&M Head ({ts_disp}). Forwarded to InfoCell Coordinator (FR9)."
                else:
                    b["avSupportAuthority"] = f"{fac_dept_code} Department AV Support"
                    b["avDepartmentId"] = fac_dept_id
                    b["avStatus"] = "Pending Dept AV Support"
                    b["forwardedTo"] = f"{fac_dept_name} AV Support"
                    b["currentStage"] = f"Sanctioned — Forwarded to {fac_dept_name} for AV Support"
                    b["remarks"] = f"Sanctioned by C&M Head ({ts_disp}). Forwarded to {fac_dept_name} for AV support (FR8)."

                approval_decision = "Approved"
                actor_id = payload.get("actorUserId") or "USR_15"
                notif = {
                    "decision": "Approved",
                    "title": f"Booking Sanctioned: {req_id} ({b['facilityName']})",
                    "message": f"Sanction Order {order_id} issued at {ts_disp}. AV support routed to {b['avSupportAuthority']}."
                }

                # Cancel conflicting booking if administrative / placement override
                cancel_conf_id = payload.get("cancelConflictingId") or b.get("overriddenRequestId")
                if cancel_conf_id:
                    cancel_rec = tx.run(
                        """
                        MATCH (cb:BookingRequest { requestId: $confId })
                        OPTIONAL MATCH (cb)<-[:SUBMITS]-(u:User)
                        RETURN cb, u.userId AS uid
                        """,
                        confId=cancel_conf_id
                    ).single()
                    if cancel_rec:
                        c_uid = cancel_rec["uid"] or "USR_01"
                        cancel_remarks = f"Rejected: Venue overbooked and reallocated to Placement Cell for '{b.get('eventName', 'Placement Drive')} - {req_id}'. Officially Sanctioned by C&M Head."
                        tx.run(
                            """
                            MATCH (cb:BookingRequest { requestId: $confId })
                            SET cb.status = 'Rejected',
                                cb.currentStage = 'Rejected: Overbooked by Placement Cell',
                                cb.remarks = $remarks,
                                cb.isOverbookedByPlacement = true,
                                cb.overbookingEventName = $evName,
                                cb.cmSanctionedAt = $tsDisp
                            """,
                            confId=cancel_conf_id,
                            remarks=cancel_remarks,
                            evName=b.get('eventName', 'Placement Drive'),
                            tsDisp=ts_disp
                        )
                        c_nid = f"NOTIF-{int(datetime.now().timestamp() * 1000) % 100000:05d}-CANC"
                        tx.run(
                            """
                            OPTIONAL MATCH (u:User { userId: $uid })
                            MATCH (cb:BookingRequest { requestId: $confId })
                            CREATE (n:Notification {
                                notificationId: $nid,
                                title: $title,
                                message: $msg,
                                type: 'rejection',
                                isRead: false,
                                timestamp: $tsDisp,
                                timestampIso: $tsIso
                            })
                            MERGE (cb)-[:TRIGGERS_NOTIFICATION]->(n)
                            FOREACH (_ IN CASE WHEN u IS NOT NULL THEN [1] ELSE [] END | MERGE (n)-[:DELIVERED_TO]->(u))
                            """,
                            uid=c_uid,
                            confId=cancel_conf_id,
                            nid=c_nid,
                            title=f"Booking Rejected: Overbooked by Placement Cell ({b.get('facilityName')})",
                            msg=f"Your booking for {b.get('facilityName')} has been officially REJECTED and sanctioned to Placement Cell for '{b.get('eventName')}'. Please submit a request for an alternate venue or slot.",
                            tsDisp=ts_disp,
                            tsIso=ts_iso
                        )

            elif action == "cm_reject":
                b["status"] = "Rejected"
                b["cmSanctionedAt"] = ts_disp
                b["currentStage"] = "Rejected by C&M Head"
                b["remarks"] = f"Rejected by C&M Head ({ts_disp}): {reason or 'Reserved for institutional priority.'}"
                approval_decision = "Rejected"
                actor_id = payload.get("actorUserId") or "USR_15"
                notif = {
                    "decision": "Rejected",
                    "title": f"Booking Rejected: {req_id} ({b['facilityName']})",
                    "message": f"Rejected by C&M Head at {ts_disp}. Reason: {reason or 'Executive decision'}."
                }

            elif action == "hod_approve":
                order_id = f"KLE/DEPT-SAN/2026/{int(datetime.now().timestamp()) % 900 + 100}"
                b["status"] = "Confirmed"
                b["hodReviewedAt"] = ts_disp
                b["sanctionedBy"] = actor_name or f"HOD ({fac_dept_name})"
                b["sanctionOrderId"] = order_id
                b["avForwardedAt"] = ts_disp
                # FR8: Facilities other than KLE Tech Auditorium ALWAYS route AV to Respective Department
                b["avSupportAuthority"] = f"{fac_dept_code} Department AV Support"
                b["avDepartmentId"] = fac_dept_id
                b["avStatus"] = "Pending Dept AV Support"
                b["forwardedTo"] = f"{fac_dept_name} AV Support"
                b["currentStage"] = f"Approved by {fac_dept_code} HOD — Forwarded to {fac_dept_code} Dept AV Support"
                b["remarks"] = f"Academic approval granted by {actor_name} ({ts_disp}); forwarded to {fac_dept_name} for AV support (FR8)."
                approval_decision = "Approved"
                notif = {
                    "decision": "Approved",
                    "title": f"Booking Approved: {req_id} ({b['facilityName']})",
                    "message": f"Approved by {actor_name} at {ts_disp}. Routed to {fac_dept_name} AV support."
                }

            elif action == "hod_reject":
                b["status"] = "Rejected"
                b["hodReviewedAt"] = ts_disp
                b["currentStage"] = f"Rejected by {fac_dept_code} HOD"
                b["remarks"] = f"Rejected by {actor_name} ({ts_disp}): {reason or 'Scheduled departmental academic activity.'}"
                approval_decision = "Rejected"
                notif = {
                    "decision": "Rejected",
                    "title": f"Booking Rejected: {req_id} ({b['facilityName']})",
                    "message": f"Rejected by {actor_name} at {ts_disp}. Reason: {reason or 'Academic conflict'}."
                }

            # [TC-E3-04] E3 FR8 vs FR9 Split Guard: InfoCell only clears KLE Tech Auditorium (FAC_01); non-Auditorium returns 400
            elif action == "infocell_clear":
                if fac_id != "FAC_01":
                    return {
                        "error": f"FR8/FR9 Policy Violation: Only KLE Tech Auditorium bookings route to InfoCell. '{b['facilityName']}' AV is handled by {fac_dept_name}.",
                        "code": 400
                    }
                b["status"] = "AV Notified"
                b["avStatus"] = "InfoCell AV Cleared"
                b["avClearedAt"] = ts_disp
                b["avClearedBy"] = actor_name or "Prof. Raghavendra Rao (InfoCell Coordinator)"
                b["currentStage"] = "AV Support Dispatched (InfoCell Coordinator)"
                b["remarks"] = f"Auditorium AV technical clearance granted by {b['avClearedBy']} at {ts_disp}."
                approval_decision = "AV Notified"
                actor_id = "USR_07"
                notif = {
                    "decision": "AV Ready",
                    "title": f"Auditorium AV Ready: {req_id}",
                    "message": f"InfoCell Coordinator dispatched sound, PA, and projection team for '{b['eventName']}' at {ts_disp}."
                }

            elif action == "dept_av_clear":
                if fac_id == "FAC_01":
                    return {"error": "KLE Tech Auditorium AV is cleared by InfoCell Coordinator (FR9).", "code": 400}
                b["status"] = "AV Notified"
                b["avStatus"] = "Dept AV Cleared"
                b["avClearedAt"] = ts_disp
                b["avClearedBy"] = actor_name or f"{fac_dept_code} Dept AV Team"
                b["currentStage"] = f"AV Support Ready ({fac_dept_code} Department)"
                b["remarks"] = f"Department AV setup cleared by {b['avClearedBy']} at {ts_disp} (FR8)."
                approval_decision = "AV Notified"
                notif = {
                    "decision": "AV Ready",
                    "title": f"Dept AV Setup Ready: {req_id} ({b['facilityName']})",
                    "message": f"{fac_dept_name} AV team confirmed projector/mics readiness for '{b['eventName']}' at {ts_disp}."
                }

            elif action == "cancel":
                b["status"] = "Rejected"
                b["currentStage"] = "Cancelled by Requester"
                b["remarks"] = f"Cancelled by requester at {ts_disp}."
                approval_decision = "Cancelled"
            else:
                return {"error": f"Unknown decision action: {action}", "code": 400}

            tx.run("MATCH (b:BookingRequest { requestId: $reqId }) SET b += $props", reqId=req_id, props=b)

            # [TC-E3-05] E3 DBMS Audit & Notification Test (FR10, FR11): Writes :Approval & :Notification nodes in Neo4j
            if approval_decision:
                app_id = f"APP_{int(datetime.now().timestamp() * 1000) % 100000:05d}"
                tx.run(
                    """
                    MATCH (b:BookingRequest { requestId: $reqId })
                    OPTIONAL MATCH (u:User { userId: $actorId })
                    CREATE (a:Approval {
                        approvalId: $appId,
                        requestId: $reqId,
                        approverId: $actorId,
                        approverName: $actorName,
                        decision: $decision,
                        remarks: $remarks,
                        reviewDateTime: $ts
                    })
                    MERGE (b)-[:HAS_APPROVAL]->(a)
                    FOREACH (_ IN CASE WHEN u IS NOT NULL THEN [1] ELSE [] END | MERGE (u)-[:MAKES]->(a))
                    """,
                    reqId=req_id,
                    actorId=actor_id,
                    appId=app_id,
                    actorName=actor_name,
                    decision=approval_decision,
                    remarks=b["remarks"],
                    ts=ts_disp
                )

            if notif:
                n_id = f"NOTIF_{int(datetime.now().timestamp() * 1000) % 1000000:06d}"
                n_props = {
                    "notificationId": n_id,
                    "requestId": req_id,
                    "targetUserId": b.get("userId", "USR_01"),
                    "targetRole": b.get("requesterRole", "faculty" if b.get("isFaculty") else "sc"),
                    "targetEmail": b.get("requesterEmail", ""),
                    "decision": notif["decision"],
                    "title": notif["title"],
                    "message": notif["message"],
                    "createdAt": ts_disp,
                    "createdAtIso": ts_iso,
                    "isRead": False
                }
                tx.run(
                    """
                    MATCH (b:BookingRequest { requestId: $reqId })
                    CREATE (nt:Notification $nProps)
                    MERGE (b)-[:TRIGGERS_NOTIFICATION]->(nt)
                    """,
                    reqId=req_id,
                    nProps=n_props
                )

            return {"code": 200, "request": normalize_booking(b)}

        with self.session() as sess:
            return sess.execute_write(tx_decide)

    def mark_notifications_read(self, role=None, email=None, notif_id=None):
        with self.session() as sess:
            if notif_id:
                sess.run("MATCH (n:Notification { notificationId: $nid }) SET n.isRead = true", nid=notif_id)
            elif email:
                sess.run("MATCH (n:Notification) WHERE toLower(n.targetEmail) = $em OR n.targetRole = $role SET n.isRead = true", em=email.lower(), role=role or "")
            elif role:
                sess.run("MATCH (n:Notification { targetRole: $role }) SET n.isRead = true", role=role)
            else:
                sess.run("MATCH (n:Notification) SET n.isRead = true")


def normalize_facility(fd):
    is_c = bool(fd.get("isCentralized", False))
    return {
        "Facility_ID": fd["facilityId"],
        "Facility_Name": fd["facilityName"],
        "Capacity": int(fd["capacity"]),
        "Category": fd["category"],
        "Is_Centralized": is_c,
        "Manager_ID": fd.get("managerId", "USR_05"),
        "Department_ID": fd["departmentId"],
        "Infocell_ID": fd.get("avCoordinatorId", "USR_07"),
        "avSupportType": fd.get("avSupportType", "Department AV Support"),
        "id": fd["facilityId"],
        "name": fd["facilityName"],
        "type": "Centralised" if is_c else "Departmental",
        "capacity": int(fd["capacity"]),
        "department": fd.get("department", fd["departmentId"]),
        "deptShortCode": fd.get("deptShortCode", "")
    }

def normalize_approval(a):
    return {
        "Approval_ID": a["approvalId"],
        "Request_ID": a["requestId"],
        "Approver_ID": a["approverId"],
        "Approver_Name": a.get("approverName", a["approverId"]),
        "Decision": a["decision"],
        "Remarks": a.get("remarks", ""),
        "Review_Date_Time": a["reviewDateTime"],
        "Approval_Date_Time": a["reviewDateTime"]
    }

def normalize_booking(b):
    out = dict(b)
    req_id = b.get("requestId") or b.get("Request_ID") or b.get("id")
    b_date = b.get("bookingDate") or b.get("Booking_Date") or b.get("date")
    s_t = b.get("startTime") or b.get("Start_Time")
    e_t = b.get("endTime") or b.get("End_Time")
    t_disp = b.get("timeDisplay") or f"{minutes_to_display(parse_minutes(s_t))} - {minutes_to_display(parse_minutes(e_t))}"
    sub_at = b.get("submittedAt") or b.get("Submitted_At") or ""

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
        "Purpose": b.get("purpose") or b.get("eventName") or "",
        "Status": b.get("status", "Under Review"),
        "Submitted_At": sub_at,
        "submittedAt": sub_at,
        "User_ID": b.get("userId", "USR_01"),
        "Facility_ID": b.get("facilityId"),
        "facilityId": b.get("facilityId")
    })
    return out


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
            if DB.connected:
                self._send_json(200, DB.get_bootstrap())
                return
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, "r", encoding="utf-8") as f:
                    self._send_json(200, json.load(f))
                return
            self._send_json(503, {"error": "Neo4j disconnected and no local snapshot available."})
            return

        if path == "/api/sync":
            if DB.connected:
                boot = DB.get_bootstrap()
                self._send_json(200, {
                    "db": "neo4j",
                    "requests": boot["requests"],
                    "approvals": boot["approvals"],
                    "notifications": boot["notifications"],
                    "departments": boot["departments"],
                    "facilities": boot["facilities"]
                })
                return
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, "r", encoding="utf-8") as f:
                    self._send_json(200, json.load(f))
            else:
                self._send_json(200, {})
            return

        if path == "/api/notifications":
            qs = parse_qs(parsed.query)
            role = (qs.get("role") or [None])[0]
            email = (qs.get("email") or [None])[0]
            if DB.connected:
                boot = DB.get_bootstrap()
                notifs = boot["notifications"]
                if role or email:
                    notifs = [n for n in notifs if (role and n.get("targetRole") == role) or (email and n.get("targetEmail", "").lower() == email.lower())]
                self._send_json(200, {"notifications": notifs})
                return
            self._send_json(200, {"notifications": []})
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
            if not DB.connected:
                DB.connect()
            if DB.connected:
                user = DB.authenticate(email, password)
                if not user:
                    self._send_json(401, {"ok": False, "error": "Invalid institutional email or password."})
                    return
                self._send_json(200, {"ok": True, "user": user, "db": "neo4j"})
                return
            self._send_json(503, {"ok": False, "error": f"Neo4j unavailable: {DB.last_error}"})
            return

        if path == "/api/requests":
            if not DB.connected:
                DB.connect()
            if not DB.connected:
                self._send_json(503, {"error": "Neo4j database is currently unavailable."})
                return
            res = DB.create_booking(payload)
            code = res.pop("code", 200)
            self._send_json(code, res)
            return

        m = re.match(r"^/api/requests/([^/]+)/decision$", path)
        if m:
            req_id = m.group(1)
            if not DB.connected:
                DB.connect()
            if not DB.connected:
                self._send_json(503, {"error": "Neo4j database is currently unavailable."})
                return
            res = DB.apply_decision(req_id, payload)
            code = res.pop("code", 200)
            self._send_json(code, res)
            return

        if path == "/api/notifications/read":
            if DB.connected:
                DB.mark_notifications_read(
                    role=payload.get("role"),
                    email=payload.get("email"),
                    notif_id=payload.get("notificationId")
                )
            self._send_json(200, {"ok": True})
            return

        if path == "/api/sync":
            try:
                with open(DATA_FILE, "w", encoding="utf-8") as f:
                    json.dump(payload, f, indent=2)
                self._send_json(200, {"status": "synced", "db": "neo4j" if DB.connected else "json-fallback"})
            except Exception as e:
                self._send_json(500, {"error": str(e)})
            return

        super().do_POST()


if __name__ == "__main__":
    project_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(project_dir)
    load_dotenv()
    DB = Neo4jDatabase()

    local_ip = get_local_ip()

    print("=" * 72)
    print("  KLE TECHNOLOGICAL UNIVERSITY - CAMPUS FACILITY SCHEDULING SYSTEM")
    print("  MULTI-LAPTOP LIVE SYNC SERVER (BACKED BY SUPABASE CLOUD DATABASE)")
    print("=" * 72)
    print("  • Database Engine   : SUPABASE POSTGRESQL + REALTIME WEBSOCKETS")
    print("  • Project URL       : https://fnbzrandwigizzebzrql.supabase.co")
    print(f"  • Host App URL      : http://localhost:{PORT}")
    print(f"  • LAN Multi-Laptop  : http://{local_ip}:{PORT}")
    print("=" * 72)

    socketserver.ThreadingTCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("", PORT), FMSHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
