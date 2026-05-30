import sqlite3
from datetime import datetime

conn = sqlite3.connect("billing.db")
cursor = conn.cursor()

cursor.executescript("""

CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    product_id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    mrp REAL NOT NULL,
    offer_percent REAL DEFAULT 50,
    pieces_per_unit INTEGER DEFAULT 1,
    unit_label TEXT,
    category TEXT
);
CREATE INDEX IF NOT EXISTS idx_product_code ON products(code);

CREATE TABLE IF NOT EXISTS customers (
    customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT,
    cid_no TEXT
);
CREATE INDEX IF NOT EXISTS idx_customer_phone ON customers(phone);

CREATE TABLE IF NOT EXISTS invoices (
    invoice_id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_no INTEGER UNIQUE NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    customer_id INTEGER,
    salesperson TEXT,
    biller TEXT,
    status TEXT DEFAULT 'saved',
    FOREIGN KEY(customer_id) REFERENCES customers(customer_id)
);
CREATE INDEX IF NOT EXISTS idx_invoice_no ON invoices(invoice_no);

CREATE TABLE IF NOT EXISTS invoice_items (
    item_id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER,
    product_id INTEGER,
    mrp REAL,
    offer_price REAL,
    qty INTEGER,
    line_total REAL,
    FOREIGN KEY(invoice_id) REFERENCES invoices(invoice_id),
    FOREIGN KEY(product_id) REFERENCES products(product_id)
);

CREATE TABLE IF NOT EXISTS invoice_summary (
    invoice_id INTEGER PRIMARY KEY,
    total_qty INTEGER,
    offer_total REAL,
    add_discount REAL DEFAULT 0,
    packing_charges REAL DEFAULT 0,
    round_off REAL DEFAULT 0,
    grand_total REAL,
    FOREIGN KEY(invoice_id) REFERENCES invoices(invoice_id)
);

CREATE TABLE IF NOT EXISTS stock (
    stock_id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER UNIQUE,
    opening_qty INTEGER DEFAULT 0,
    sold_qty INTEGER DEFAULT 0,
    balance_qty INTEGER DEFAULT 0,
    updated_at TEXT,
    FOREIGN KEY(product_id) REFERENCES products(product_id)
);

""")

# Create default admin user
from passlib.context import CryptContext
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

cursor.execute("SELECT * FROM users WHERE username = 'admin'")
if not cursor.fetchone():
    cursor.execute(
        "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
        ("admin", pwd_context.hash("admin123"), "admin")
    )
    print("Default admin user created — username: admin, password: admin123")

conn.commit()
conn.close()
print("Database initialized successfully.")