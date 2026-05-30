import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Login from "./pages/Login.jsx";
import Navbar from "./components/Navbar.jsx";
import Products from "./pages/Products.jsx";
import Customers from "./pages/Customers.jsx";
import InvoiceList from "./pages/InvoiceList.jsx";
import Stock from "./pages/Stock.jsx";
import Reports from "./pages/Reports.jsx";
import PrintBill from "./pages/PrintBill.jsx";

const api = axios.create({ baseURL: "http://localhost:8000" });

const FONT = "'Segoe UI', sans-serif";
const BLUE = "#63B3ED";
const DARKBLUE = "#3182CE";
const GOLD = "#F6AD55";
const GREEN = "#68D391";

const cardStyle = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(99,179,237,0.2)",
  borderRadius: "14px",
  padding: "20px 24px",
  marginBottom: "20px"
};

const labelStyle = {
  margin: "0 0 14px 0",
  color: "#63B3ED",
  fontSize: "11px",
  letterSpacing: "3px",
  fontWeight: "600"
};

const inputStyle = {
  padding: "10px 14px",
  background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(99,179,237,0.3)",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "14px",
  fontFamily: "'Segoe UI', sans-serif",
  outline: "none"
};

const btnStyle = {
  padding: "10px 20px",
  background: "linear-gradient(135deg, #3182CE, #2B6CB0)",
  border: "none",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "14px",
  fontWeight: "600",
  cursor: "pointer",
  fontFamily: "'Segoe UI', sans-serif",
  boxShadow: "0 4px 15px rgba(49,130,206,0.3)"
};

const tdStyle = {
  padding: "11px 12px",
  color: "#ffffff",
  fontSize: "14px"
};

const rowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "12px",
  fontSize: "14px"
};

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [page, setPage] = useState("bill");
  const [printData, setPrintData] = useState(null);
  const [phone, setPhone] = useState("");
  const [customer, setCustomer] = useState({ name: "", city: "", cid_no: "New Customer", customer_id: null });
  const [cart, setCart] = useState([]);
  const [currentCode, setCurrentCode] = useState("");
  const [currentQty, setCurrentQty] = useState(1);
  const [addDiscount, setAddDiscount] = useState(0);
  const [packingCharges, setPackingCharges] = useState(0);
  const [message, setMessage] = useState("");

  const codeRef = useRef(null);
  const discountRef = useRef(null);

  useEffect(() => {
    if (token) api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }, [token]);

  useEffect(() => {
    const handleKeys = (e) => {
      if (e.key === "F2") { e.preventDefault(); codeRef.current?.focus(); }
      if (e.key === "F5") { e.preventDefault(); discountRef.current?.focus(); }
    };
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  }, []);

  const handleLogin = (accessToken, userRole) => {
    localStorage.setItem("token", accessToken);
    localStorage.setItem("role", userRole);
    setToken(accessToken);
    api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken("");
  };

  const searchCustomer = async () => {
    try {
      const res = await api.get(`/customers/search/${phone}`);
      setCustomer(res.data);
      setMessage(`✓ Customer found: ${res.data.name}`);
    } catch {
      setCustomer({ name: "", city: "", cid_no: "New Customer", customer_id: null });
      setMessage("Customer not found — enter name and city to create new.");
    }
  };

  const createCustomerIfNew = async () => {
    if (customer.customer_id) return customer.customer_id;
    const res = await api.post("/customers", {
      name: customer.name,
      phone: phone,
      city: customer.city
    });
    setCustomer(res.data);
    return res.data.customer_id;
  };

  const addItem = async (e) => {
    e.preventDefault();
    try {
      const res = await api.get(`/products/${currentCode}`);
      const price50 = parseFloat((res.data.mrp * 0.5).toFixed(2));
      const qty = parseInt(currentQty);
      setCart([...cart, {
        product_id: res.data.product_id,
        code: res.data.code,
        name: res.data.name,
        mrp: res.data.mrp,
        offer_price: price50,
        qty: qty,
        total: parseFloat((price50 * qty).toFixed(2))
      }]);
      setCurrentCode("");
      setCurrentQty(1);
      codeRef.current?.focus();
    } catch {
      alert("Product code not found!");
    }
  };

  const removeItem = (idx) => setCart(cart.filter((_, i) => i !== idx));

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const offerTotal = parseFloat(cart.reduce((s, i) => s + i.total, 0).toFixed(2));
  const grandTotal = Math.round(offerTotal - parseFloat(addDiscount || 0) + parseFloat(packingCharges || 0));

  const saveInvoice = async () => {
    if (cart.length === 0) { alert("Add at least one item!"); return; }
    if (!customer.name) { alert("Enter customer name!"); return; }
    if (!phone) { alert("Enter customer phone!"); return; }
    try {
      const customer_id = await createCustomerIfNew();
      const res = await api.post("/invoice", {
        customer_id,
        salesperson: "aravindhprasanna",
        biller: "aravindhprasanna",
        items: cart.map(i => ({ product_id: i.product_id, qty: i.qty })),
        add_discount: parseFloat(addDiscount || 0),
        packing_charges: parseFloat(packingCharges || 0)
      });

      const detail = await api.get(`/invoice/${res.data.invoice_id}`);
      setPrintData({
        invoice: detail.data.invoice,
        items: detail.data.items,
        summary: detail.data.summary,
        customer: detail.data.invoice
      });

      setCart([]);
      setPhone("");
      setCustomer({ name: "", city: "", cid_no: "New Customer", customer_id: null });
      setAddDiscount(0);
      setPackingCharges(0);
      setMessage("");
      setPage("print");

    } catch (err) {
      alert("Error: " + (err.response?.data?.detail || err.message));
    }
  };

  if (!token) return <Login onLogin={handleLogin} />;

  if (page === "print" && printData) {
    return (
      <PrintBill
        invoice={printData.invoice}
        items={printData.items}
        summary={printData.summary}
        customer={printData.customer}
        onBack={() => setPage("bill")}
      />
    );
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at top, #1a2a4a 0%, #0d1b2a 60%, #050d1a 100%)",
      fontFamily: FONT,
      color: "#ffffff",
      padding: "24px"
    }}>
      <Navbar activePage={page} setPage={setPage} onLogout={handleLogout} />

      {page === "bill" && (
        <div>
          {message && (
            <div style={{
              color: GREEN,
              marginBottom: "16px",
              padding: "10px 14px",
              background: "rgba(104,211,145,0.08)",
              borderRadius: "8px",
              border: "1px solid rgba(104,211,145,0.2)",
              fontSize: "14px"
            }}>{message}</div>
          )}

          <div style={cardStyle}>
            <p style={labelStyle}>CUSTOMER DATA</p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
              <input
                placeholder="Phone Number"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                onKeyDown={e => e.key === "Enter" && searchCustomer()}
                style={inputStyle}
              />
              <button onClick={searchCustomer} style={btnStyle}>Search</button>
              <input
                placeholder="Customer Name"
                value={customer.name}
                onChange={e => setCustomer({ ...customer, name: e.target.value })}
                style={inputStyle}
              />
              <input
                placeholder="City"
                value={customer.city}
                onChange={e => setCustomer({ ...customer, city: e.target.value })}
                style={{ ...inputStyle, width: "130px" }}
              />
              <span style={{ color: BLUE, fontSize: "13px" }}>ID: {customer.cid_no}</span>
            </div>
          </div>

          <div style={cardStyle}>
            <p style={labelStyle}>ADD ITEM</p>
            <form onSubmit={addItem} style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input
                ref={codeRef}
                placeholder="Product Code (F2)"
                value={currentCode}
                onChange={e => setCurrentCode(e.target.value)}
                style={{ ...inputStyle, width: "200px" }}
              />
              <input
                type="number"
                min="1"
                value={currentQty}
                onChange={e => setCurrentQty(e.target.value)}
                style={{ ...inputStyle, width: "80px" }}
              />
              <button type="submit" style={btnStyle}>+ Add Item</button>
            </form>
          </div>

          <div style={{ ...cardStyle, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(99,179,237,0.25)" }}>
                  {["Code", "Name", "MRP", "50% Price", "Qty", "Total", ""].map(h => (
                    <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: BLUE, fontWeight: "600", fontSize: "12px", letterSpacing: "1px" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", padding: "35px", color: "#3a5a7a", fontSize: "14px" }}>
                      No items added yet
                    </td>
                  </tr>
                )}
                {cart.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={tdStyle}>{item.code}</td>
                    <td style={tdStyle}>{item.name}</td>
                    <td style={tdStyle}>₹{item.mrp}</td>
                    <td style={{ ...tdStyle, color: GREEN }}>₹{item.offer_price}</td>
                    <td style={tdStyle}>{item.qty}</td>
                    <td style={{ ...tdStyle, color: GOLD, fontWeight: "600" }}>₹{item.total}</td>
                    <td style={tdStyle}>
                      <button onClick={() => removeItem(idx)} style={{
                        background: "rgba(255,100,100,0.12)",
                        border: "1px solid rgba(255,100,100,0.3)",
                        color: "#FC8181",
                        padding: "4px 12px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontFamily: FONT,
                        fontSize: "12px"
                      }}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ ...cardStyle, width: "360px", marginLeft: "auto" }}>
            <p style={labelStyle}>BILL SUMMARY</p>
            <div style={rowStyle}>
              <span style={{ color: "#90CDF4" }}>Total Qty</span>
              <span style={{ fontWeight: "600" }}>{totalQty}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: "#90CDF4" }}>Offer Subtotal</span>
              <span>₹{offerTotal}</span>
            </div>
            <div style={rowStyle}>
              <span style={{ color: "#90CDF4" }}>Add. Discount (F5)</span>
              <input
                ref={discountRef}
                type="number"
                value={addDiscount}
                onChange={e => setAddDiscount(e.target.value)}
                style={{ ...inputStyle, width: "100px", textAlign: "right", padding: "6px 10px" }}
              />
            </div>
            <div style={rowStyle}>
              <span style={{ color: "#90CDF4" }}>Packing Charges</span>
              <input
                type="number"
                value={packingCharges}
                onChange={e => setPackingCharges(e.target.value)}
                style={{ ...inputStyle, width: "100px", textAlign: "right", padding: "6px 10px" }}
              />
            </div>
            <div style={{
              borderTop: "1px solid rgba(99,179,237,0.25)",
              paddingTop: "16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "10px",
              marginBottom: "20px"
            }}>
              <span style={{ fontSize: "16px", fontWeight: "600" }}>Grand Total</span>
              <span style={{ fontSize: "26px", fontWeight: "700", color: GOLD }}>₹{grandTotal}</span>
            </div>
            <button onClick={saveInvoice} style={{
              width: "100%",
              padding: "14px",
              background: `linear-gradient(135deg, ${DARKBLUE}, #2C5282)`,
              border: "none",
              borderRadius: "10px",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: "600",
              letterSpacing: "2px",
              cursor: "pointer",
              fontFamily: FONT,
              boxShadow: "0 4px 20px rgba(49,130,206,0.35)"
            }}>💾 SAVE & PRINT BILL</button>
          </div>
        </div>
      )}

      {page === "products" && <Products token={token} />}
      {page === "customers" && <Customers token={token} />}
      {page === "invoices" && <InvoiceList token={token} />}
      {page === "stock" && <Stock token={token} />}
      {page === "reports" && <Reports token={token} />}
    </div>
  );
}