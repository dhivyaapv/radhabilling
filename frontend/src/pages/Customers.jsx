import React, { useState, useEffect } from "react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000" });

const FONT = "'Segoe UI', sans-serif";
const BLUE = "#63B3ED";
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

export default function Customers({ token }) {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    fetchCustomers();
  }, [token]);

  const fetchCustomers = async () => {
    try {
      const res = await api.get("/customers");
      setCustomers(res.data);
    } catch {
      setMessage("Failed to load customers.");
    }
  };

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    (c.city || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", fontFamily: FONT }}>👥 Customers</h3>
          <p style={{ margin: "4px 0 0 0", color: BLUE, fontSize: "12px", fontFamily: FONT }}>{customers.length} customers in database</p>
        </div>
        <input
          placeholder="Search by name, phone or city..."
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
            width: "280px"
          }}
        />
      </div>

      {message && (
        <div style={{
          color: "#FC8181",
          marginBottom: "16px",
          padding: "10px 14px",
          background: "rgba(255,100,100,0.08)",
          borderRadius: "8px",
          border: "1px solid rgba(255,100,100,0.2)",
          fontSize: "14px",
          fontFamily: FONT
        }}>{message}</div>
      )}

      {/* Customers Table */}
      <div style={{ ...cardStyle, overflowX: "auto" }}>
        <p style={labelStyle}>ALL CUSTOMERS</p>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", fontFamily: FONT }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(99,179,237,0.25)" }}>
              {["CID", "Name", "Phone", "City", "Total Bills"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: BLUE, fontWeight: "600", fontSize: "12px", letterSpacing: "1px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", padding: "35px", color: "#3a5a7a", fontSize: "14px" }}>
                  No customers found.
                </td>
              </tr>
            )}
            {filtered.map((c) => (
              <tr key={c.customer_id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <td style={{ padding: "11px 12px", color: BLUE, fontWeight: "600" }}>{c.cid_no}</td>
                <td style={{ padding: "11px 12px", color: "#ffffff" }}>{c.name || "-"}</td>
                <td style={{ padding: "11px 12px", color: GREEN }}>{c.phone || "-"}</td>
                <td style={{ padding: "11px 12px", color: "#90CDF4" }}>{c.city || "-"}</td>
                <td style={{ padding: "11px 12px", color: "#F6AD55" }}>-</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}