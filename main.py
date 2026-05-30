from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
import sqlite3

# ─── CONFIG ───────────────────────────────────────────────
SECRET_KEY = "radha-billing-secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 43200

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# ─── DATABASE ─────────────────────────────────────────────
def get_db():
    conn = sqlite3.connect("billing.db")
    conn.execute("PRAGMA journal_mode=WAL")
    conn.row_factory = sqlite3.Row
    return conn

# ─── AUTH ─────────────────────────────────────────────────
def create_token(data: dict):
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    data.update({"exp": expire})
    return jwt.encode(data, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        return username
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

@app.post("/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    db = get_db()
    user = db.execute(
        "SELECT * FROM users WHERE username = ?", (form_data.username,)
    ).fetchone()
    if not user or not pwd_context.verify(form_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = create_token({"sub": user["username"], "role": user["role"]})
    return {"access_token": token, "token_type": "bearer", "role": user["role"]}

# ─── MODELS ───────────────────────────────────────────────
class Product(BaseModel):
    code: str
    name: str
    mrp: float
    offer_percent: float = 50
    pieces_per_unit: int = 1
    unit_label: Optional[str] = None
    category: Optional[str] = None

class Customer(BaseModel):
    name: str
    phone: str
    city: Optional[str] = None

class InvoiceItem(BaseModel):
    product_id: int
    qty: int

class InvoiceRequest(BaseModel):
    customer_id: int
    salesperson: str
    biller: str
    items: List[InvoiceItem]
    add_discount: float = 0
    packing_charges: float = 0

# ─── PRODUCTS ─────────────────────────────────────────────
@app.get("/products")
def get_products(user=Depends(get_current_user)):
    db = get_db()
    rows = db.execute("SELECT * FROM products").fetchall()
    return [dict(r) for r in rows]

@app.get("/products/{code}")
def get_product_by_code(code: str, user=Depends(get_current_user)):
    db = get_db()
    row = db.execute("SELECT * FROM products WHERE code = ?", (code,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return dict(row)

@app.post("/products")
def add_product(p: Product, user=Depends(get_current_user)):
    db = get_db()
    try:
        db.execute(
            "INSERT INTO products (code, name, mrp, offer_percent, pieces_per_unit, unit_label, category) VALUES (?,?,?,?,?,?,?)",
            (p.code, p.name, p.mrp, p.offer_percent, p.pieces_per_unit, p.unit_label, p.category)
        )
        db.execute(
            "INSERT INTO stock (product_id, opening_qty, sold_qty, balance_qty, updated_at) SELECT product_id, 0, 0, 0, ? FROM products WHERE code = ?",
            (datetime.now().isoformat(), p.code)
        )
        db.commit()
        return {"message": "Product added"}
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="Product code already exists")

@app.put("/products/{product_id}")
def update_product(product_id: int, p: Product, user=Depends(get_current_user)):
    db = get_db()
    db.execute(
        "UPDATE products SET code=?, name=?, mrp=?, offer_percent=?, pieces_per_unit=?, unit_label=?, category=? WHERE product_id=?",
        (p.code, p.name, p.mrp, p.offer_percent, p.pieces_per_unit, p.unit_label, p.category, product_id)
    )
    db.commit()
    return {"message": "Product updated"}

@app.delete("/products/{product_id}")
def delete_product(product_id: int, user=Depends(get_current_user)):
    db = get_db()
    db.execute("DELETE FROM products WHERE product_id = ?", (product_id,))
    db.commit()
    return {"message": "Product deleted"}

# ─── CUSTOMERS ────────────────────────────────────────────
@app.get("/customers")
def get_customers(user=Depends(get_current_user)):
    db = get_db()
    rows = db.execute("SELECT * FROM customers").fetchall()
    return [dict(r) for r in rows]

@app.get("/customers/search/{phone}")
def search_customer(phone: str, user=Depends(get_current_user)):
    db = get_db()
    row = db.execute("SELECT * FROM customers WHERE phone = ?", (phone,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Customer not found")
    return dict(row)

@app.post("/customers")
def add_customer(c: Customer, user=Depends(get_current_user)):
    db = get_db()
    # Check if phone already exists
    existing = db.execute("SELECT * FROM customers WHERE phone = ?", (c.phone,)).fetchone()
    if existing:
        return dict(existing)
    now = datetime.now()
    cid = f"C-{now.month}-{str(now.year)[-2:]}"
    db.execute(
        "INSERT INTO customers (name, phone, city, cid_no) VALUES (?,?,?,?)",
        (c.name, c.phone, c.city, cid)
    )
    db.commit()
    row = db.execute("SELECT * FROM customers WHERE phone = ?", (c.phone,)).fetchone()
    return dict(row)

# ─── INVOICES ─────────────────────────────────────────────
@app.post("/invoice")
def create_invoice(req: InvoiceRequest, user=Depends(get_current_user)):
    db = get_db()
    now = datetime.now()

    # Auto invoice number
    last = db.execute("SELECT MAX(invoice_no) as last FROM invoices").fetchone()
    invoice_no = (last["last"] or 1000) + 1

    # Insert invoice header
    cursor = db.execute(
        "INSERT INTO invoices (invoice_no, date, time, customer_id, salesperson, biller) VALUES (?,?,?,?,?,?)",
        (invoice_no, now.strftime("%Y-%m-%d"), now.strftime("%H:%M"), req.customer_id, req.salesperson, req.biller)
    )
    invoice_id = cursor.lastrowid

    offer_total = 0
    total_qty = 0

    for item in req.items:
        product = db.execute("SELECT * FROM products WHERE product_id = ?", (item.product_id,)).fetchone()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")

        offer_price = round(product["mrp"] * (1 - product["offer_percent"] / 100), 2)
        line_total = round(offer_price * item.qty, 2)
        offer_total += line_total
        total_qty += item.qty

        db.execute(
            "INSERT INTO invoice_items (invoice_id, product_id, mrp, offer_price, qty, line_total) VALUES (?,?,?,?,?,?)",
            (invoice_id, item.product_id, product["mrp"], offer_price, item.qty, line_total)
        )

        # Deduct stock
        db.execute(
            "UPDATE stock SET sold_qty = sold_qty + ?, balance_qty = balance_qty - ?, updated_at = ? WHERE product_id = ?",
            (item.qty, item.qty, now.isoformat(), item.product_id)
        )

    round_off = round(round(offer_total - req.add_discount + req.packing_charges) - (offer_total - req.add_discount + req.packing_charges), 2)
    grand_total = round(offer_total - req.add_discount + req.packing_charges + round_off, 2)

    db.execute(
        "INSERT INTO invoice_summary (invoice_id, total_qty, offer_total, add_discount, packing_charges, round_off, grand_total) VALUES (?,?,?,?,?,?,?)",
        (invoice_id, total_qty, offer_total, req.add_discount, req.packing_charges, round_off, grand_total)
    )

    db.commit()
    return {
        "message": "Invoice saved",
        "invoice_no": invoice_no,
        "invoice_id": invoice_id,
        "grand_total": grand_total
    }

@app.get("/invoice")
def get_invoices(user=Depends(get_current_user)):
    db = get_db()
    rows = db.execute("""
        SELECT i.*, c.name as customer_name, c.phone, s.grand_total
        FROM invoices i
        LEFT JOIN customers c ON i.customer_id = c.customer_id
        LEFT JOIN invoice_summary s ON i.invoice_id = s.invoice_id
        ORDER BY i.invoice_id DESC
    """).fetchall()
    return [dict(r) for r in rows]

@app.get("/invoice/{invoice_id}")
def get_invoice_detail(invoice_id: int, user=Depends(get_current_user)):
    db = get_db()
    invoice = db.execute("""
        SELECT i.*, c.name as customer_name, c.phone, c.city, c.cid_no
        FROM invoices i
        LEFT JOIN customers c ON i.customer_id = c.customer_id
        WHERE i.invoice_id = ?
    """, (invoice_id,)).fetchone()
    items = db.execute("""
        SELECT ii.*, p.name as product_name, p.code
        FROM invoice_items ii
        LEFT JOIN products p ON ii.product_id = p.product_id
        WHERE ii.invoice_id = ?
    """, (invoice_id,)).fetchall()
    summary = db.execute("SELECT * FROM invoice_summary WHERE invoice_id = ?", (invoice_id,)).fetchone()
    return {
        "invoice": dict(invoice),
        "items": [dict(i) for i in items],
        "summary": dict(summary)
    }

# ─── STOCK ────────────────────────────────────────────────
@app.get("/stock")
def get_stock(user=Depends(get_current_user)):
    db = get_db()
    rows = db.execute("""
        SELECT s.*, p.name, p.code
        FROM stock s
        LEFT JOIN products p ON s.product_id = p.product_id
    """).fetchall()
    return [dict(r) for r in rows]

@app.put("/stock/{product_id}")
def update_stock(product_id: int, opening_qty: int, user=Depends(get_current_user)):
    db = get_db()
    db.execute(
        "UPDATE stock SET opening_qty = ?, balance_qty = opening_qty - sold_qty, updated_at = ? WHERE product_id = ?",
        (opening_qty, datetime.now().isoformat(), product_id)
    )
    db.commit()
    return {"message": "Stock updated"}

# ─── REPORTS ──────────────────────────────────────────────
@app.get("/reports/daily")
def daily_report(date: str, user=Depends(get_current_user)):
    db = get_db()
    rows = db.execute("""
        SELECT i.invoice_no, c.name as customer_name, s.grand_total, i.time
        FROM invoices i
        LEFT JOIN customers c ON i.customer_id = c.customer_id
        LEFT JOIN invoice_summary s ON i.invoice_id = s.invoice_id
        WHERE i.date = ?
        ORDER BY i.invoice_id DESC
    """, (date,)).fetchall()
    total = sum(r["grand_total"] for r in rows if r["grand_total"])
    return {"bills": [dict(r) for r in rows], "total_sales": total}

@app.get("/reports/products")
def product_report(user=Depends(get_current_user)):
    db = get_db()
    rows = db.execute("""
        SELECT p.code, p.name, SUM(ii.qty) as total_sold, SUM(ii.line_total) as total_amount
        FROM invoice_items ii
        LEFT JOIN products p ON ii.product_id = p.product_id
        GROUP BY ii.product_id
        ORDER BY total_sold DESC
    """).fetchall()
    return [dict(r) for r in rows]