#!/usr/bin/env python3
"""
KLE Technological University - Campus Facility Scheduling System
Multi-Laptop Centralized Sync Server (Zero External Dependencies)
Runs on Python 3 standard library.
"""
import http.server
import socketserver
import json
import os
import socket

PORT = 8080
DATA_FILE = "fms_shared_data.json"

def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

class FMSHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Enable CORS for multi-device network requests
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        if self.path == '/api/sync':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, 'rb') as f:
                    self.wfile.write(f.read())
            else:
                self.wfile.write(b'{}')
            return
        super().do_GET()

    def do_POST(self):
        if self.path == '/api/sync':
            length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(length)
            try:
                data = json.loads(body.decode('utf-8'))
                with open(DATA_FILE, 'w', encoding='utf-8') as f:
                    json.dump(data, f, indent=2)
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "synced", "size": len(body)}).encode('utf-8'))
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(str(e).encode('utf-8'))
            return
        super().do_POST()

if __name__ == '__main__':
    # Ensure working directory is project directory
    project_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(project_dir)

    local_ip = get_local_ip()
    print("=" * 65)
    print("  KLE TECHNOLOGICAL UNIVERSITY - CAMPUS FACILITY SCHEDULING")
    print("  MULTI-LAPTOP DEMONSTRATION SERVER")
    print("=" * 65)
    print(f"  • Running on Host Laptop: http://localhost:{PORT}")
    print(f"  • Connect Other Laptops/Phones to the SAME Wi-Fi / Hotspot")
    print(f"  • On Laptop 2, 3, 4 open Chrome & navigate to:")
    print(f"      👉 http://{local_ip}:{PORT}")
    print("=" * 65)
    
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), FMSHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")
