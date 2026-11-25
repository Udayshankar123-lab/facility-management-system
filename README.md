# Campus Facility Scheduling and Coordination System
### Transaction-Safe Multi-Tier Facility Booking & Coordination Portal
**KLE Technological University, Hubballi**  
**Department of Computer Science & Engineering**

---

## 👥 Project Team Details
* **Team No:** 8
* **Theme No:** 1
* **Faculty Guide:** Dr. P. G. Sunitha Hiremath / Prof. Priyadarshini Kalwad
* **Team Members:**
  1. Rakshita Patil
  2. Samarth Bellad
  3. Udayshankar Kusagur
  4. Vaishnavika Eresheemi

---

## 🌐 GitHub Repository & Team Collaboration

* **Repository URL:** [https://github.com/Udayshankar123-lab/facility-management-system](https://github.com/Udayshankar123-lab/facility-management-system)
* **Clone URL (HTTPS):**
  ```bash
  git clone https://github.com/Udayshankar123-lab/facility-management-system.git
  ```

### 👥 Team Contribution Guidelines
1. **Clone the project:**
   ```bash
   git clone https://github.com/Udayshankar123-lab/facility-management-system.git
   cd facility-management-system
   ```
2. **Create your feature branch before editing:**
   ```bash
   git checkout -b feature/<your-name>-<feature-description>
   # Examples:
   # git checkout -b feature/rakshita-hod-analytics
   # git checkout -b feature/vaishnavika-validation
   # git checkout -b feature/samarth-notifications
   ```
3. **Commit and push your work:**
   ```bash
   git add .
   git commit -m "feat: add <description of change>"
   git push origin feature/<your-name>-<feature-description>
   ```
4. **Open a Pull Request (PR)** on GitHub for code review before merging into `main`.

---

## 🔐 Dedicated Role Login Credentials & Separate Portals (7 Portals + NFR Suite)

Each stakeholder authenticates via Neo4j (`POST /api/login` on `index.html`) and is routed strictly to their dedicated role portal:

| Role | Designate / Scope | Sample Login Email(s) | Password | Dedicated Destination Page |
| :--- | :--- | :--- | :--- | :--- |
| **Student Coordinator** | Student/club event booking intake across all **11 academic departments**, real-time interval availability checking, FR10 notifications | `sc@kletech.ac.in`, `rakshita@kletech.ac.in`, `vaishnavika@kletech.ac.in`, `samarth@kletech.ac.in` | `SC@kletech2026` | [`student-coordinator.html`](student-coordinator.html) |
| **Authorized Faculty & Staff** | Academic requisitions (FDP, SDP, Conferences, BOS, Ph.D. Viva) across CSE, EEE, E&C, EC(VLSI), A&R, etc. + Sanction Orders & FR10 alerts | `faculty@kletech.ac.in`, `nalini.eee@kletech.ac.in`, `chetan.b@kletech.ac.in`, `vlsi.faculty@kletech.ac.in`, `staff@kletech.ac.in` | `FAC@kletech2026` | [`faculty.html`](faculty.html) |
| **Facility Manager** | Tier-1 review of Centralised facilities (`KLE Tech Auditorium`, central seminar halls) & forwarding to C&M Head with exact timestamps | `facility.manager@kletech.ac.in` | `FM@kletech2026` | [`facility-manager.html`](facility-manager.html) |
| **C&M Head** | Tier-2 executive sanction strictly for Centralised facilities (decoupled from Civil HOD), dispatching FR8/FR9 AV routes | `cm.head@kletech.ac.in` | `CM@kletech2026` | [`cm.html`](cm.html) |
| **Department HODs & Dept AV** | Facility-owning HOD approvals (`Civil`, `CSE`, `E&C`, `Biotech`) + **Department AV Support (FR8)** queue for all non-Auditorium halls (`Civil`, `CSE`, `E&C`, `BT`, `Arch`, `Mech`, `SMSR`) | `hod.civil@kletech.ac.in`, `hod.cse@kletech.ac.in`, `hod.ec@kletech.ac.in`, `hod.bt@kletech.ac.in`, `hod.arch@kletech.ac.in`, `hod.mech@kletech.ac.in`, `hod.smsr@kletech.ac.in` | `HOD@kletech2026` | [`hod.html`](hod.html) |
| **InfoCell Coordinator** | Technical AV clearance (sound, mics, streaming, Job Cards) **strictly for KLE Tech Auditorium (FR9)** | `infocell@kletech.ac.in` | `AV@kletech2026` | [`infocell.html`](infocell.html) |
| **NFR Telemetry** | Performance, RBAC, Concurrency & Live Neo4j Connectivity telemetry | *(Public evaluation suite)* | — | [`nfr-demo.html`](nfr-demo.html) |

---

## 🏫 11 Academic Departments & Campus Facilities Scope

All **11 Academic Departments** are seeded in Neo4j (`:Department`) and selectable across Student Coordinator and Faculty/Staff requisition forms:
`Computer Science & Engineering (CSE)` • `CS(AI)` • `Electronics & Communication (EC)` • `EEE` • `EC(VLSI)` • `Mechanical Engineering` • `Civil Engineering` • `Automation & Robotics (A&R)` • `Architecture` • `Biotechnology (BT)` • `SMSR` *(plus Admin units: Central Campus Administration, Construction & Maintenance, InfoCell)*.

The system governs **9 Official University Facilities** enforcing **FR8 vs FR9 AV Routing**:

1. **Centralised Facilities (FM Review ➔ C&M Head Sanction on `cm.html`):**
   * `FAC_01` **KLE Tech Auditorium** (485 seats) — AV Support: **InfoCell Coordinator (`infocell.html`) [FR9]**
   * `FAC_03` **Architecture Seminar Hall** (167 seats) — AV Support: **Architecture Department AV (`hod.html`) [FR8]**
   * `FAC_04` **SMSR Seminar Hall** (150 seats) — AV Support: **SMSR Department AV (`hod.html`) [FR8]**
   * `FAC_05` **Mechanical Seminar Hall** (120 seats) — AV Support: **Mechanical Department AV (`hod.html`) [FR8]**

2. **Departmental Facilities (Respective HOD Approval ➔ Respective Department AV on `hod.html` [FR8]):**
   * `FAC_02` **New E&C Seminar Hall** (220 seats) — **E&C HOD** & E&C Department AV
   * `FAC_08` **CSE Seminar Hall** (180 seats) — **CSE HOD** & CSE Department AV
   * `FAC_06` **BT Seminar Hall** (100 seats) — **Biotechnology HOD** & BT Department AV
   * `FAC_07` **Civil Seminar Hall** (80 seats) — **Civil HOD** & Civil Department AV
   * `FAC_09` **Civil CAD & Structural Lab** (60 seats) — **Civil HOD** & Civil Department AV

---

## 💻 Running Across 3–4 Laptops with Shared Neo4j Server

1. **Host Laptop (runs Neo4j Server + Python API server):**
   - Install Neo4j (`brew install neo4j`) and set `server.default_listen_address=0.0.0.0` in Neo4j config so Bolt (`7687`) accepts LAN connections.
   - Install Python driver & configure environment:
     ```bash
     pip3 install neo4j
     cp .env.example .env
     python3 server.py
     ```
   - `server.py` automatically seeds `neo4j_schema.cypher` constraints, departments, users, and venues on startup and prints your LAN URL (e.g. `http://10.12.6.65:8080`).

2. **Laptops 2, 3 & 4 (on the same Wi-Fi / Hotspot):**
   - **Zero-install browser access:** Open `http://<HOST_LAPTOP_IP>:8080` directly in Chrome/Safari — every booking, approval, timestamp, and notification syncs live across all laptops via Neo4j.
   - **Optional local server mode:** Pull the repo, set `NEO4J_URI=bolt://<HOST_LAPTOP_IP>:7687` in `.env`, and run `python3 server.py` on each laptop connected to the same host Neo4j graph database.

---

## 📁 Project Structure

```text
facility-management-system/
├── server.py                    # HTTP + Neo4j Graph DB multi-laptop API server (FR1-FR13 atomic locks)
├── neo4j_schema.cypher          # Official Neo4j graph schema, constraints, 14 departments, 19 users, 9 facilities
├── .env.example                 # Environment template (NEO4J_URI, NEO4J_USER, NEO4J_PASSWORD, PORT)
├── shared-store.js              # Client Neo4j API bridge, DSA interval engine, timestamp & FR10 notification helpers
├── index.html                   # Neo4j-backed RBAC Login Gateway (14 quick-demo role profiles)
├── student-coordinator.html     # Student Coordinator Portal (11 depts, FR10 alerts, FR13 overlap prevention)
├── faculty.html                 # Authorized Faculty & Staff Portal (academic requisitions, Sanction Orders)
├── facility-manager.html        # Facility Manager Portal (Centralised review & submission/forward timestamps)
├── cm.html                      # C&M Head Portal (decoupled Centralised executive sanction & FR8/FR9 AV routing)
├── hod.html                     # Multi-Dept HOD & Dept AV Support (FR8) Portal
├── infocell.html                # InfoCell Coordinator Portal (strictly KLE Tech Auditorium AV per FR9)
├── nfr-demo.html                # Non-Functional Requirements telemetry & live Neo4j connectivity check
├── schema.sql                   # SQL DDL/DML reference script (14 departments, 19 users, 9 facilities)
├── Sprint2_Student_Handbook_Team8.md   # Sprint 2 Student Handbook (Markdown workbook)
├── Sprint2_Student_Handbook_Team8.docx # Official University Sprint 2 Handbook (Word Document)
├── src/pages/Dashboard.css      # Shared university crimson design system
└── public/                      # Official KLE Tech logo & campus backdrop
```

---

## 🚀 End-to-End Verification Workflow (FR1–FR13)

1. Open **`http://localhost:8080`** (or **`http://<HOST_IP>:8080`** on Laptops 2–4) and verify the green `🟢 Neo4j Graph DB Connected` indicator.
2. **FR2 & FR13 (Booking & Double-Booking Guard):** Sign in as `sc@kletech.ac.in`, submit a booking for *KLE Tech Auditorium* (`FAC_01`), note the exact `Submitted` timestamp, and confirm overlapping time slots are atomically rejected (`409 Conflict`).
3. **FR3–FR5 & FR9 (Centralised ➔ InfoCell):** Review & forward as `facility.manager@kletech.ac.in` (`facility-manager.html`), sanction as `cm.head@kletech.ac.in` (`cm.html`), and clear AV logistics as `infocell@kletech.ac.in` (`infocell.html`).
4. **FR6–FR8 (Departmental HOD ➔ Department AV Support):** Submit a request for *CSE Seminar Hall* (`FAC_08`), approve as `hod.cse@kletech.ac.in` (`hod.html`), then switch to the **`Department AV Support — FR8`** tab on `hod.html` to confirm FR8 routes non-Auditorium AV setup to CSE Department instead of InfoCell.
5. **FR10 & FR11 (Requester Alerts & Audit):** Log back into `student-coordinator.html` or `faculty.html` to inspect unread Approval/Rejection decision notifications in the header bell & banner.
