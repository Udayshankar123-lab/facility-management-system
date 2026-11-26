#!/usr/bin/env python3
"""
KLE Technological University - Campus Facility Scheduling System
Real-Time Neo4j Database Change Watcher (Live Viva Demonstration)
"""

import sys
import time
from datetime import datetime
from neo4j import GraphDatabase

NEO4J_URI = "bolt://127.0.0.1:7687"
NEO4J_USER = "neo4j"
NEO4J_PASS = "KLE@neo4j2026"

def get_db_snapshot(session):
    # Total counts
    c_reqs = session.run("MATCH (b:BookingRequest) RETURN count(b) AS c").single()["c"]
    c_notifs = session.run("MATCH (n:Notification) RETURN count(n) AS c").single()["c"]
    c_apps = session.run("MATCH (a:Approval) RETURN count(a) AS c").single()["c"]
    
    # All booking requests state map: id -> (status, facility, event, submittedAt)
    reqs_data = session.run("""
        MATCH (u:User)-[:SUBMITS]->(b:BookingRequest)-[:IS_FOR]->(f:Facility)
        RETURN b.requestId AS id,
               b.eventName AS event,
               b.status AS status,
               f.facilityName AS venue,
               b.bookingDate AS date,
               b.timeDisplay AS slot,
               b.submittedAt AS subAt,
               u.name AS requester
        ORDER BY b.submittedAtIso DESC
    """).data()
    
    req_map = {r["id"]: r for r in reqs_data}
    return {
        "counts": (c_reqs, c_notifs, c_apps),
        "requests": req_map
    }

def watch():
    print("=" * 72)
    print("  🟢 NEO4J LIVE DATABASE WATCHER — LISTENING FOR MULTI-LAPTOP WRITES")
    print(f"  Connected to: {NEO4J_URI} (Bolt Protocol)")
    print("  Host IP: 10.247.27.172:8080 (Laptop 1)")
    print("=" * 72)
    print("\n📡 Watcher started. Whenever Laptop 2 or Laptop 3 submits/approves,")
    print("   the exact database change will print here in real time.\n")

    try:
        driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASS))
    except Exception as e:
        print(f"❌ Failed to connect to Neo4j: {e}")
        return

    with driver.session() as s:
        last = get_db_snapshot(s)
        total_reqs, total_notifs, total_apps = last["counts"]
        print(f"Initial State -> Total Requests: {total_reqs} | Approvals: {total_apps} | Notifications: {total_notifs}")
        print("Ready for live actions from other laptops...\n" + "-" * 72)

        while True:
            try:
                time.sleep(1.2)
                curr = get_db_snapshot(s)
                
                # Check for new requests
                old_ids = set(last["requests"].keys())
                new_ids = set(curr["requests"].keys())
                
                added = new_ids - old_ids
                if added:
                    now_str = datetime.now().strftime("%I:%M:%S %p")
                    for aid in sorted(added):
                        r = curr["requests"][aid]
                        print(f"\n🚨 [{now_str}] LIVE WRITE DETECTED: NEW BOOKING INSERTED IN NEO4J!")
                        print(f"   ┌─────────────────────────────────────────────────────────────┐")
                        print(f"   │ Action        : INSERT (:BookingRequest)                    │")
                        print(f"   │ Request ID    : {r['id']:<43} │")
                        print(f"   │ Event Name    : {r['event'][:43]:<43} │")
                        print(f"   │ Venue / Hall  : {r['venue'][:43]:<43} │")
                        print(f"   │ Date & Time   : {r['date']} ({r['slot']}){' ' * max(0, 26 - len(str(r['slot'])))}│")
                        print(f"   │ Status in DB  : {r['status']:<43} │")
                        print(f"   │ Requester     : {r['requester'][:43]:<43} │")
                        print(f"   │ Graph Edges   : (User) ──[:SUBMITS]──> ({r['id']})          │")
                        print(f"   │                 ({r['id']}) ──[:IS_FOR]──> (Facility)       │")
                        print(f"   │ Total in DB   : {curr['counts'][0]} Requests Stored in Graph              │")
                        print(f"   └─────────────────────────────────────────────────────────────┘")

                # Check for status changes (e.g. Under Review -> Confirmed)
                common = old_ids & new_ids
                for cid in common:
                    old_stat = last["requests"][cid]["status"]
                    new_stat = curr["requests"][cid]["status"]
                    if old_stat != new_stat:
                        now_str = datetime.now().strftime("%I:%M:%S %p")
                        r = curr["requests"][cid]
                        print(f"\n⚡ [{now_str}] LIVE WRITE DETECTED: STATUS UPDATED IN NEO4J!")
                        print(f"   ┌─────────────────────────────────────────────────────────────┐")
                        print(f"   │ Action        : UPDATE (:BookingRequest)-[:HAS_APPROVAL]    │")
                        print(f"   │ Target Request: {r['id']} ({r['event'][:30]})")
                        print(f"   │ State Shift   : '{old_stat}' ──▶ '{new_stat}'")
                        print(f"   │ Venue / Hall  : {r['venue']}")
                        print(f"   │ New DB Edge   : (BookingRequest) ──[:HAS_APPROVAL]──>      │")
                        print(f"   │                 (:Approval)                                 │")
                        print(f"   │ Notifications : {curr['counts'][1]} Active Alert Nodes in DB              │")
                        print(f"   └─────────────────────────────────────────────────────────────┘")

                last = curr
            except KeyboardInterrupt:
                print("\nWatcher stopped by user.")
                break
            except Exception as ex:
                time.sleep(2)

    driver.close()

if __name__ == "__main__":
    watch()
