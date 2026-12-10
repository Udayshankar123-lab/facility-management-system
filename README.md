# Campus Facility Scheduling and Coordination System

KLE Technological University, Hubballi
Department of Computer Science & Engineering

## Team Details
- Team No: 8
- Theme No: 1
- Faculty Guide: Dr. P. G. Sunitha Hiremath / Prof. Priyadarshini Kalwad
- Members:
  1. Rakshita Patil
  2. Samarth Bellad
  3. Udayshankar Kusagur
  4. Vaishnavika Eresheemi

## Repository Setup

```bash
git clone https://github.com/Udayshankar123-lab/facility-management-system.git
cd facility-management-system
```

Run the local server:

```bash
python3 server.py
```

Then open `http://localhost:8080` in your browser. The terminal also prints your local network IP so other laptops on the same Wi-Fi can connect.

## Portals & Test Accounts

Log in at `index.html`. Each account redirects to its role page:

| Role | Sample Emails | Password | Page |
| --- | --- | --- | --- |
| Student Coordinator / Placement | `sc@kletech.ac.in`, `placement@kletech.ac.in` | `SC@kletech2026` / `PLACE@kletech2026` | `student-coordinator.html` |
| Faculty / Staff | `faculty@kletech.ac.in`, `nalini.eee@kletech.ac.in`, `staff@kletech.ac.in` | `FAC@kletech2026` | `faculty.html` |
| Facility Manager | `facility.manager@kletech.ac.in` | `FM@kletech2026` | `facility-manager.html` |
| C&M Head | `cm.head@kletech.ac.in` | `CM@kletech2026` | `cm.html` |
| Department HODs | `hod.civil@kletech.ac.in`, `hod.ec@kletech.ac.in`, `hod.bt@kletech.ac.in`, `hod.cse@kletech.ac.in` | `HOD@kletech2026` | `hod.html` |
| InfoCell Coordinator | `infocell@kletech.ac.in` | `AV@kletech2026` | `infocell.html` |

## Campus Facilities

Centralised venues (reviewed by Facility Manager, approved by C&M Head):
- KLE Tech Auditorium (`FAC_01`, 485 seats) - AV handled by InfoCell
- Architecture Seminar Hall (`FAC_03`, 170 seats) - AV handled by Architecture dept
- SMSR Seminar Hall (`FAC_04`, 150 seats) - AV handled by SMSR dept
- Mechanical Seminar Hall (`FAC_05`, 120 seats) - AV handled by Mechanical dept

Departmental venues (approved by the department HOD):
- New E&C Seminar Hall (`FAC_02`, 220 seats)
- BT Seminar Hall (`FAC_06`, 100 seats)
- Civil Seminar Hall (`FAC_07`, 80 seats)

## Files

- `server.py` - Python HTTP server and Supabase REST proxy
- `supabase-config.js` - Supabase project URL and anon key
- `supabase_schema.sql` - PostgreSQL tables and seed data for Supabase
- `schema.sql` - Reference SQL schema
- `shared-store.js` - Shared client API helpers, time conflict checks, and notifications
- `index.html` - Login page
- `student-coordinator.html`, `faculty.html`, `facility-manager.html`, `cm.html`, `hod.html`, `infocell.html` - Role portals
- `nfr-demo.html` - Verification and benchmark page
- `src/pages/Dashboard.css` - Shared dashboard styles
- `public/` - University logo and campus image
