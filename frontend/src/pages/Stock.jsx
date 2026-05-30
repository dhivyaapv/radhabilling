import React, { useState, useEffect } from "react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000" });

const FONT = "'Segoe UI', sans-serif";
const BLUE = "#63B3ED";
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

export default function Stock({ token }) {
  const [stock, setStock] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [newQty, setNewQty] = useState("");

  useEffect(() => {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    fetchStock();
  }, [token]);

  const fetchStock = async () => {
    try {
      const res = await api.get("/stock");
      setStock(res.data);
    } catch {
      setMessage("Failed to load stock.");
    }
  };

  const updateStock = async (product_id) => {
    try {
      await api.put(`/stock/${product_id}?opening_qty=${parseInt(newQty)}`);
      setMessage("✓ Stock updated successfully!");
      setEditingId(null);
      setNewQty("");
      fetchStock();
    } catch {
      setMessage("Error updating stock.");
    }
  };

  const filtered = stock.filter(s =>
    (s.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (s.code || "").includes(search)
  );

  const lowStock = stock.filter(s => s.balance_qty <= 5);

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", fontFamily: FONT }}>🏪 Stock Register</h3>
          <p style={{ margin: "4px 0 0 0", color: BLUE, fontSize: "12px", fontFamily: FONT }}>{stock.length} products tracked</p>
        </div>
        <input
          placeholder="Search by name or code..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: "10px 14px",
            background: "rgba(255,255,255,0.07)",
            border: "1px solid rgba(99,179,237,0.3)",
            borderRadius: "8px",
            color: "#ffffff",
            fontSize: "14px",
            fontFamily: FONT,
            outline: "none",
            width: "260px"
          }}
        />
      </div>

      {message && (
        <div style={{
          color: message.startsWith("✓") ? GREEN : "#FC8181",
          marginBottom: "16px",
          padding: "10px 14px",
          background: message.startsWith("✓") ? "rgba(104,211,145,0.08)" : "rgba(255,100,100,0.08)",
          borderRadius: "8px",
          border: message.startsWith("✓") ? "1px solid rgba(104,211,145,0.2)" : "1px solid rgba(255,100,100,0.2)",
          fontSize: "14px",
          fontFamily: FONT
        }}>{message}</div>
      )}

      {/* Low Stock Warning */}
      {lowStock.length > 0 && (
        <div style={{
          background: "rgba(246,173,85,0.08)",
          border: "1px solid rgba(246,173,85,0.3)",
          borderRadius: "10px",
          padding: "14px 18px",
          marginBottom: "20px",
          fontFamily: FONT
        }}>
          <p style={{ margin: "0 0 8px 0", color: GOLD, fontSize: "12px", letterSpacing: "2px", fontWeight: "600" }}>⚠ LOW STOCK ALERT</p>
          <p style={{ margin: 0, color: "#ffffff", fontSize: "13px" }}>
            {lowStock.map(s => s.name).join(", ")} — running low (5 or less units)
          </p>
        </div>
      )}

      {/* Stock Table */}
      <div style={{ ...cardStyle, overflowX: "auto" }}>
        <p style={labelStyle}>STOCK LEVELS</p>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", fontFamily: FONT }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(99,179,237,0.25)" }}>
              {["Code", "Product Name", "Opening Qty", "Sold Qty", "Balance Qty", "Update Stock"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: BLUE, fontWeight: "600", fontSize: "12px", letterSpacing: "1px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "35px", color: "#3a5a7a", fontSize: "14px" }}>
                  No stock data found.
                </td>
              </tr>
            )}
            {filtered.map((s) => (
              <tr key={s.stock_id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <td style={{ padding: "11px 12px", color: BLUE, fontWeight: "600" }}>{s.code}</td>
                <td style={{ padding: "11px 12px", color: "#ffffff" }}>{s.name}</td>
                <td style={{ padding: "11px 12px", color: "#90CDF4" }}>{s.opening_qty}</td>
                <td style={{ padding: "11px 12px", color: "#FC8181" }}>{s.sold_qty}</td>
                <td style={{ padding: "11px 12px" }}>
                  <span style={{
                    color: s.balance_qty <= 5 ? GOLD : GREEN,
                    fontWeight: "600"
                  }}>{s.balance_qty}</span>
                  {s.balance_qty <= 5 && <span style={{ color: GOLD, marginLeft: "6px", fontSize: "12px" }}>⚠ Low</span>}
                </td>
                <td style={{ padding: "11px 12px" }}>
                  {editingId === s.product_id ? (
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <input
                        type="number"
                        value={newQty}
                        onChange={e => setNewQty(e.target.value)}
                        placeholder="New opening qty"
                        style={{
                          padding: "6px 10px",
                          background: "rgba(255,255,255,0.07)",
                          border: "1px solid rgba(99,179,237,0.3)",
                          borderRadius: "6px",
                          color: "#ffffff",
                          fontSize: "13px",
                          fontFamily: FONT,
                          outline: "none",
                          width: "120px"
                        }}
                      />
                      <button onClick={() => updateStock(s.product_id)} style={{
                        padding: "6px 12px",
                        background: "linear-gradient(135deg, #3182CE, #2B6CB0)",
                        border: "none",
                        borderRadius: "6px",
                        color: "#ffffff",
                        cursor: "pointer",
                        fontFamily: FONT,
                        fontSize: "12px"
                      }}>Save</button>
                      <button onClick={() => { setEditingId(null); setNewQty(""); }} style={{
                        padding: "6px 12px",
                        background: "rgba(255,100,100,0.12)",
                        border: "1px solid rgba(255,100,100,0.3)",
                        borderRadius: "6px",
                        color: "#FC8181",
                        cursor: "pointer",
                        fontFamily: FONT,
                        fontSize: "12px"
                      }}>Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => { setEditingId(s.product_id); setNewQty(s.opening_qty); }} style={{
                      padding: "5px 12px",
                      background: "rgba(99,179,237,0.15)",
                      border: "1px solid rgba(99,179,237,0.3)",
                      borderRadius: "6px",
                      color: BLUE,
                      cursor: "pointer",
                      fontFamily: FONT,
                      fontSize: "12px"
                    }}>Update</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}