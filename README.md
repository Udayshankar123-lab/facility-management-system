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

## 🔐 Dedicated Role Login Credentials & Separate Portals

Each role has its own **dedicated destination portal page** and **distinct login credentials**. The login page (`index.html`) authenticates the user and routes them strictly to their individual portal:

| Role | Designate / Scope | Login Email Address | Password | Dedicated Destination Page |
| :--- | :--- | :--- | :--- | :--- |
| **Student Coordinator** | Student events, club symposiums & booking requests with real-time interval availability checking | `sc@kletech.ac.in` | `SC@kletech2026` | [`student-coordinator.html`](student-coordinator.html) |
| **Authorized Faculty** | Academic requisitions (FDP, SDP, Conferences, BOS, Ph.D. Viva) with Academic Priority & Printable Sanction Slips | `faculty@kletech.ac.in` | `FAC@kletech2026` | [`faculty.html`](faculty.html) |
| **Facility Manager** | Centralised facilities (KLE Tech Auditorium, Central Halls) operational review & forwarding to C&M Head | `facility.manager@kletech.ac.in` | `FM@kletech2026` | [`facility-manager.html`](facility-manager.html) |
| **Civil HOD & C&M Head** | Dual Jurisdiction: Executive sanction for Centralised Facilities (`Pending C&M Head`) + Civil Department facilities | `hod.civil@kletech.ac.in` | `HOD@kletech2026` | [`hod.html`](hod.html) |
| **Department HODs (CSE, EC, BT)** | Academic approval for respective department venues (CSE Seminar Hall, IoT Lab, BT Hall) | `hod.cse@kletech.ac.in` | `HOD@kletech2026` | [`hod.html`](hod.html) |
| **InfoCell Department Head** | Audio-Visual technical clearances (mics, projectors, PA, streaming) and technician Job Card dispatch | `infocell@kletech.ac.in` | `AV@kletech2026` | [`infocell.html`](infocell.html) |

---

## 🏛️ Campus Facilities Scope (9 University Facilities)

The system manages 9 university facilities categorized into Centralised and Departmental venues:

1. **Centralised Facilities (Reviewed by FM, Sanctioned by Civil HOD / C&M Head):**
   * `FAC_01` **KLE Tech Auditorium** (Capacity: 485)
   * `FAC_02` **Architecture Seminar Hall** (Capacity: 180)
   * `FAC_03` **SMSR Seminar Hall** (Capacity: 120)
   * `FAC_04` **Mechanical Seminar Hall** (Capacity: 150)

2. **Departmental Facilities (Direct HOD Approval):**
   * `FAC_05` **Civil Department Seminar Hall** (Capacity: 100) — Approved by Civil HOD
   * `FAC_06` **Civil CAD & Structural Lab** (Capacity: 60) — Approved by Civil HOD
   * `FAC_07` **CSE Seminar Hall** (Capacity: 120) — Approved by CSE HOD
   * `FAC_08` **New E&C Seminar Hall / IoT Lab** (Capacity: 220) — Approved by E&C HOD
   * `FAC_09` **Biotechnology Seminar Hall** (Capacity: 90) — Approved by BT HOD

---

## 📁 Architecture of Separate Pages

```text
facility-management-system/
├── index.html                   # Role-Based Login Gateway (Routes 6 roles with one-click demo credentials)
├── student-coordinator.html     # Dedicated Student Coordinator Portal (Continuous interval availability check)
├── faculty.html                 # Dedicated Authorized Faculty Portal (Academic priority & printable sanction slips)
├── facility-manager.html        # Dedicated Facility Manager Portal (Operational review for centralised halls)
├── hod.html                     # Dedicated HOD Portal (Dual-jurisdiction: C&M Head + Department HOD queues)
├── infocell.html                # Dedicated InfoCell Portal (AV technical checklist & printable Job Cards)
├── shared-store.js              # Relational database store & DSA engine (Strictly matches 6-entity ER Model)
├── schema.sql                   # Official SQL DDL/DML Script (6 tables, foreign keys, and viva queries)
├── Sprint2_Student_Handbook_Team8.md   # Sprint 2 Student Handbook (Markdown workbook)
├── Sprint2_Student_Handbook_Team8.docx # Official University Sprint 2 Handbook (Word Document)
├── ER_Diagram_Clean.png         # Clean Entity-Relationship Diagram (300 DPI)
├── Relational_Schema_Diagram.png# Relational Table Mapping Diagram
├── preview.png                  # High-res UI preview of Login Screen
├── public/
│   ├── kle2.jpeg                # Official KLE Tech logo
│   └── klebvb.jpeg              # University BVB campus backdrop
└── src/
    ├── App.js                   # React root component
    └── pages/
        ├── Login.jsx            # React Login Component
        ├── StudentCoordinatorDashboard.jsx # React SC Component
        ├── FacilityManagerDashboard.jsx    # React FM Component
        ├── HodDashboard.jsx     # React HOD Component
        └── Dashboard.css        # Shared university crimson design system
```

---

## 🚀 How to Test the End-to-End Workflow

1. Open **`http://localhost:8080`** (or open `index.html` in your browser).
2. **Log in as Student Coordinator:**
   * Email: `sc@kletech.ac.in` | Password: `SC@kletech2026`
   * You are taken to **`student-coordinator.html`**.
   * Click **"➕ Raise Booking Request"** and submit a request for the *KLE Tech Auditorium*.
   * Click **Logout**.
3. **Log in as Facility Manager:**
   * Email: `facility.manager@kletech.ac.in` | Password: `FM@kletech2026`
   * You are taken to **`facility-manager.html`**.
   * You will see the Student Coordinator's new request in the pending queue!
   * Click **"Approve & Forward ➔"** to escalate it.
   * Click **Logout**.
4. **Log in as HOD:**
   * Email: `hod.cse@kletech.ac.in` | Password: `HOD@kletech2026`
   * You are taken to **`hod.html`**.
   * View pending CSE departmental lab and seminar hall requests, and grant final academic sign-off with **"✓ Approve (Final)"**.
