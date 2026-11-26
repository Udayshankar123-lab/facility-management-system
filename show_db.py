#!/usr/bin/env python3
"""
KLE Technological University - Campus Facility Scheduling System
Live Neo4j Database Inspector (For Project Review / Viva Demonstration)
"""

import sys
from neo4j import GraphDatabase

NEO4J_URI = "bolt://127.0.0.1:7687"
NEO4J_USER = "neo4j"
NEO4J_PASS = "KLE@neo4j2026"

def inspect_database():
    print("=" * 72)
    print("  KLE TECH FACILITY SYSTEM — LIVE NEO4J DATABASE INSPECTION")
    print(f"  Connected to: {NEO4J_URI} (Graph Engine: neo4j)")
    print("=" * 72)

    try:
        driver = GraphDatabase.driver(NEO4J_URI, auth=(NEO4J_USER, NEO4J_PASS))
    except Exception as e:
        print(f"❌ Failed to connect to Neo4j: {e}")
        return

    with driver.session() as s:
        # 1. Total Entity Node Counts
        dept_cnt = s.run("MATCH (d:Department) RETURN count(d) AS c").single()["c"]
        user_cnt = s.run("MATCH (u:User) RETURN count(u) AS c").single()["c"]
        fac_cnt  = s.run("MATCH (f:Facility) RETURN count(f) AS c").single()["c"]
        req_cnt  = s.run("MATCH (b:BookingRequest) RETURN count(b) AS c").single()["c"]
        app_cnt  = s.run("MATCH (a:Approval) RETURN count(a) AS c").single()["c"]
        not_cnt  = s.run("MATCH (n:Notification) RETURN count(n) AS c").single()["c"]

        print("\n📊 1. LIVE GRAPH NODE COUNTS IN NEO4J:")
        print(f"   • Departments   : {dept_cnt}")
        print(f"   • Users         : {user_cnt}")
        print(f"   • Facilities    : {fac_cnt}")
        print(f"   • Bookings (Req): {req_cnt}")
        print(f"   • Approvals     : {app_cnt}")
        print(f"   • Notifications : {not_cnt}")

        # 2. Most Recent Booking Request
        latest = s.run("""
            MATCH (u:User)-[:SUBMITS]->(b:BookingRequest)-[:IS_FOR]->(f:Facility)
            RETURN b.requestId AS reqId,
                   b.eventName AS event,
                   f.facilityName AS venue,
                   b.bookingDate AS date,
                   b.timeDisplay AS timeSlot,
                   b.status AS status,
                   b.submittedAt AS submittedAt,
                   b.currentStage AS stage,
                   u.name AS requester,
                   u.email AS requesterEmail,
                   f.facilityId AS facId,
                   b.attendees AS attendees
            ORDER BY b.submittedAtIso DESC, b.requestId DESC
            LIMIT 1
        """).data()

        print("\n🔥 2. MOST RECENT BOOKING STORED IN NEO4J (LATEST WRITE):")
        if latest:
            r = latest[0]
            print(f"   ┌─────────────────────────────────────────────────────────────┐")
            print(f"   │ Request ID    : {r['reqId']:<43} │")
            print(f"   │ Event Name    : {r['event'][:43]:<43} │")
            print(f"   │ Facility/Venue: {r['venue'][:43]:<43} │")
            print(f"   │ Date & Slot   : {r['date']} ({r['timeSlot']}){' ' * max(0, 26 - len(str(r['timeSlot'])))}│")
            print(f"   │ Attendees     : {str(r['attendees']) + ' seats requested':<43} │")
            print(f"   │ Current Status: {r['status']:<43} │")
            print(f"   │ Workflow Stage: {r['stage'][:43]:<43} │")
            print(f"   │ Submitted At  : {r['submittedAt']:<43} │")
            print(f"   │ Requester     : {r['requester'][:43]:<43} │")
            print(f"   │ Graph Edges   : (User:{r['requester'][:15]}) ──[:SUBMITS]──> │")
            print(f"   │                 (BookingRequest:{r['reqId']}) ──[:IS_FOR]──> │")
            print(f"   │                 (Facility:{r['venue'][:20]})                │")
            print(f"   └─────────────────────────────────────────────────────────────┘")
        else:
            print("   (No booking requests found in database)")

        # 3. Table of All Stored Booking Requests
        all_reqs = s.run("""
            MATCH (u:User)-[:SUBMITS]->(b:BookingRequest)-[:IS_FOR]->(f:Facility)
            RETURN b.requestId AS id,
                   b.eventName AS event,
                   f.facilityName AS venue,
                   b.bookingDate AS date,
                   b.timeDisplay AS slot,
                   b.status AS status,
                   b.submittedAt AS subAt
            ORDER BY b.bookingDate ASC, b.startTime ASC
        """).data()

        print(f"\n📋 3. ALL STORED BOOKING REQUESTS IN NEO4J ({len(all_reqs)} Total):")
        header = f"   {'REQ ID':<10} | {'DATE':<10} | {'SLOT':<21} | {'STATUS':<15} | {'FACILITY'}"
        print(header)
        print("   " + "-" * len(header))
        for item in all_reqs:
            print(f"   {item['id']:<10} | {item['date']:<10} | {str(item['slot']):<21} | {item['status']:<15} | {item['venue']}")

    driver.close()
    print("\n" + "=" * 72 + "\n")

if __name__ == "__main__":
    inspect_database()
