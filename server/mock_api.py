"""
Throwaway local API for the invoice UI. No real DB, just stuff kept in memory.
Run with: python server/mock_api.py
Listens on http://localhost:4000
"""

import json
import random
import re
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse

PORT = 4000

STORE = {
    "name": "Northbridge Retail Co.",
    "address": "4th Floor, Orbit Business Park, Pune, MH 411001",
    "gstin": "27ABCDE1234F1Z5",
    "email": "billing@northbridgeretail.in",
    "phone": "+91 20 4567 8899",
}

TEMPLATES = [
    {
        "id": "classic",
        "name": "Classic",
        "description": "Traditional layout, bold header, simple table.",
        "accent": "#2f5d50",
        "font": "Georgia, 'Times New Roman', serif",
    },
    {
        "id": "modern",
        "name": "Modern Slate",
        "description": "Dark header bar with a clean two-column grid.",
        "accent": "#1f2933",
        "font": "'Segoe UI', Helvetica, Arial, sans-serif",
    },
    {
        "id": "minimal",
        "name": "Minimal Mono",
        "description": "Monospace, single accent rule, lots of whitespace.",
        "accent": "#8a5a44",
        "font": "'Courier New', Courier, monospace",
    },
]

ORDERS = [
    {
        "id": "ORD-1001",
        "customer": {
            "name": "Ritika Sharma",
            "email": "ritika.sharma@example.com",
            "phone": "+91 98200 11223",
            "address": "12, Palm Residency, Andheri West, Mumbai, MH 400058",
        },
        "paymentStatus": "Paid",
        "items": [
            {"name": "Wireless Mouse", "qty": 2, "price": 799},
            {"name": "Mechanical Keyboard", "qty": 1, "price": 3001},
        ],
    },
    {
        "id": "ORD-1002",
        "customer": {
            "name": "Arjun Mehta",
            "email": "arjun.mehta@example.com",
            "phone": "+91 90112 44556",
            "address": "203 Lakeview Apartments, Whitefield, Bengaluru, KA 560066",
        },
        "paymentStatus": "Pending",
        "items": [
            {"name": "Office Chair", "qty": 1, "price": 6499},
        ],
    },
    {
        "id": "ORD-1003",
        "customer": {
            "name": "Sneha Iyer",
            "email": "sneha.iyer@example.com",
            "phone": "+91 89991 22334",
            "address": "45 Green Park, T Nagar, Chennai, TN 600017",
        },
        "paymentStatus": "Failed",
        "items": [
            {"name": "USB-C Hub", "qty": 3, "price": 899},
            {"name": "Laptop Stand", "qty": 1, "price": 1299},
        ],
    },
    {
        "id": "ORD-1004",
        "customer": {
            "name": "Karan Verma",
            "email": "karan.verma@example.com",
            "phone": "+91 99887 65432",
            "address": "78 Sector 21, Rohini, New Delhi, DL 110085",
        },
        "paymentStatus": "Paid",
        "items": [
            {"name": "27in Monitor", "qty": 2, "price": 12999},
        ],
    },
    {
        "id": "ORD-1005",
        "customer": {
            "name": "Priya Nair",
            "email": "priya.nair@example.com",
            "phone": "+91 91234 56780",
            "address": "9 Marine Drive, Kochi, KL 682031",
        },
        "paymentStatus": "Pending",
        "items": [
            {"name": "Desk Lamp", "qty": 1, "price": 1199},
            {"name": "Notebook Set", "qty": 4, "price": 249},
        ],
    },
    {
        "id": "ORD-1006",
        "customer": {
            "name": "Rohit Desai",
            "email": "rohit.desai@example.com",
            "phone": "+91 98765 43210",
            "address": "56 Model Colony, Shivaji Nagar, Pune, MH 411016",
        },
        "paymentStatus": "Paid",
        "items": [
            {"name": "Bluetooth Speaker", "qty": 1, "price": 2599},
            {"name": "Phone Case", "qty": 2, "price": 399},
        ],
    },
    {
        "id": "ORD-1007",
        "customer": {
            "name": "Ananya Bose",
            "email": "ananya.bose@example.com",
            "phone": "+91 97654 32109",
            "address": "14 Salt Lake Sector V, Kolkata, WB 700091",
        },
        "paymentStatus": "Failed",
        "items": [
            {"name": "Gaming Headset", "qty": 1, "price": 4299},
        ],
    },
]

INVOICES = {}
_invoice_counter = 1


def order_totals(order):
    subtotal = sum(item["qty"] * item["price"] for item in order["items"])
    tax = round(subtotal * 0.18, 2)
    total = round(subtotal + tax, 2)
    return subtotal, tax, total


def find_order(order_id):
    for o in ORDERS:
        if o["id"] == order_id:
            return o
    return None


def find_template(template_id):
    for t in TEMPLATES:
        if t["id"] == template_id:
            return t
    return None


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        print("[mock-api]", fmt % args)

    def _send(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        path = urlparse(self.path).path
        time.sleep(random.uniform(0.25, 0.6))  # fake some network latency

        if path == "/api/orders":
            summary = []
            for o in ORDERS:
                _, _, total = order_totals(o)
                summary.append({
                    "id": o["id"],
                    "customer": o["customer"]["name"],
                    "total": total,
                    "paymentStatus": o["paymentStatus"],
                })
            self._send(200, summary)
            return

        if path == "/api/invoice/templates":
            self._send(200, TEMPLATES)
            return

        match = re.match(r"^/api/invoice/([\w-]+)$", path)
        if match:
            invoice_id = match.group(1)
            invoice = INVOICES.get(invoice_id)
            if invoice is None:
                self._send(404, {"error": "Invoice not found"})
            else:
                self._send(200, invoice)
            return

        self._send(404, {"error": "Not found"})

    def do_POST(self):
        path = urlparse(self.path).path
        if path != "/api/invoice":
            self._send(404, {"error": "Not found"})
            return

        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length else b""
        try:
            body = json.loads(raw or "{}")
        except json.JSONDecodeError:
            self._send(400, {"error": "Malformed JSON body"})
            return

        order_id = body.get("orderId")
        template_id = body.get("templateId")
        payment_method = body.get("paymentMethod")

        order = find_order(order_id) if order_id else None
        template = find_template(template_id) if template_id else None

        if not order:
            self._send(400, {"error": "orderId is missing or unknown"})
            return
        if not template:
            self._send(400, {"error": "templateId is missing or unknown"})
            return
        if not payment_method:
            self._send(400, {"error": "paymentMethod is required"})
            return

        time.sleep(0.4)

        global _invoice_counter
        invoice_id = f"INV-{_invoice_counter}"
        _invoice_counter += 1

        subtotal, tax, total = order_totals(order)
        invoice = {
            "id": invoice_id,
            "orderId": order["id"],
            "date": body.get("date"),
            "paymentMethod": payment_method,
            "notes": body.get("notes", ""),
            "store": STORE,
            "customer": order["customer"],
            "items": order["items"],
            "subtotal": subtotal,
            "tax": tax,
            "total": total,
            "template": template,
        }
        INVOICES[invoice_id] = invoice
        self._send(201, invoice)


if __name__ == "__main__":
    server = HTTPServer(("localhost", PORT), Handler)
    print(f"mock api running on http://localhost:{PORT}")
    server.serve_forever()
