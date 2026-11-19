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

## 🔐 Dedicated Role Login Credentials & Separate Pages

Each role has its own **dedicated destination page** and **distinct login credentials**. The login page (`index.html`) authenticates the user and routes them strictly to their individual portal:

| Role | Designate / Scope | Login Email Address | Password | Dedicated Destination Page |
| :--- | :--- | :--- | :--- | :--- |
| **Student Coordinator** | Student events, club activities & booking requests | `sc@kletech.ac.in` | `SC@kletech2026` | [`student-coordinator.html`](student-coordinator.html) |
| **Facility Manager** | Centralised facilities (KLE Tech Auditorium, Central Halls) | `facility.manager@kletech.ac.in` | `FM@kletech2026` | [`facility-manager.html`](facility-manager.html) |
| **Head of Department (HOD)** | Departmental facilities (CSE Labs, Department Seminar Hall) | `hod.cse@kletech.ac.in` | `HOD@kletech2026` | [`hod.html`](hod.html) |

---

## 📁 Architecture of Separate Pages

```text
facility-management-system/
├── index.html                   # Dedicated Login Page (Authenticates & routes to specific portal)
├── student-coordinator.html     # Dedicated Student Coordinator Page (Request booking, DSA conflict check)
├── facility-manager.html        # Dedicated Facility Manager Page (Centralised Tier-1 review & forward)
├── hod.html                     # Dedicated HOD Page (Departmental single-tier academic approval)
├── shared-store.js              # Relational database store & DSA engine (Strictly matches ER Diagram)
├── schema.sql                   # Official SQL DDL/DML Script (6 tables, foreign keys, and viva queries)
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
