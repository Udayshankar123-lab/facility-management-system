# Campus Facility Scheduling and Coordination System

KLE Technological University, Hubballi - Department of Computer Science & Engineering

## Team Details
- Team No: 8 | Theme No: 1
- Guides: Dr. P. G. Sunitha Hiremath, Prof. Priyadarshini Kalwad
- Members: Rakshita Patil, Samarth Bellad, Udayshankar Kusagur, Vaishnavika Eresheemi

## Setup & Run

```bash
git clone https://github.com/Udayshankar123-lab/facility-management-system.git
cd facility-management-system
python3 server.py
```

Open `http://localhost:8080` in your browser. Database tables and user accounts are stored in Supabase (configured via `supabase-config.js` and `supabase_schema.sql`).

## Role Portals

- `index.html` - Login page (authenticates against the `users` table in Supabase)
- `student-coordinator.html` - Event booking requests, live slot availability, booking history
- `faculty.html` - Faculty venue requisition and sanction slip view
- `facility-manager.html` - First-level review of centralised venues and direct booking to C&M Head
- `cm.html` - Final sanction for centralised venues
- `hod.html` - Department venue approval and department AV queue
- `infocell.html` - KLE Tech Auditorium AV setup clearance

## Campus Venues

- Centralised (`C&M Cell`): KLE Tech Auditorium (485), Architecture Seminar Hall (170), SMSR Seminar Hall (150), Mechanical Seminar Hall (120)
- Departmental: New E&C Seminar Hall (220), BT Seminar Hall (100), Civil Seminar Hall (80)
