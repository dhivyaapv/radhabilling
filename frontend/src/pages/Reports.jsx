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

export default function Reports({ token }) {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [dailyReport, setDailyReport] = useState(null);
  const [productReport, setProductReport] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    fetchProductReport();
  }, [token]);

  useEffect(() => {
    fetchDailyReport();
  }, [date]);

  const fetchDailyReport = async () => {
    try {
      const res = await api.get(`/reports/daily?date=${date}`);
      setDailyReport(res.data);
    } catch {
      setMessage("Failed to load daily report.");
    }
  };

  const fetchProductReport = async () => {
    try {
      const res = await api.get("/reports/products");
      setProductReport(res.data);
    } catch {
      setMessage("Failed to load product report.");
    }
  };

  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", fontFamily: FONT }}>📊 Reports</h3>
        <p style={{ margin: "4px 0 0 0", color: BLUE, fontSize: "12px", fontFamily: FONT }}>Sales analytics and summaries</p>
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

      {/* Daily Report */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <p style={{ ...labelStyle, margin: 0 }}>DAILY SALES REPORT</p>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            style={{
              padding: "8px 12px",
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(99,179,237,0.3)",
              borderRadius: "8px",
              color: "#ffffff",
              fontSize: "14px",
              fontFamily: FONT,
              outline: "none"
            }}
          />
        </div>

        {/* Summary Cards */}
        {dailyReport && (
          <div style={{ display: "flex", gap: "16px", marginBottom: "20px", flexWrap: "wrap" }}>
            <div style={{
              flex: 1,
              background: "rgba(99,179,237,0.08)",
              border: "1px solid rgba(99,179,237,0.2)",
              borderRadius: "10px",
              padding: "16px 20px",
              minWidth: "150px"
            }}>
              <p style={{ margin: "0 0 6px 0", color: "#90CDF4", fontSize: "11px", letterSpacing: "2px", fontFamily: FONT }}>TOTAL BILLS</p>
              <p style={{ margin: 0, color: "#ffffff", fontSize: "28px", fontWeight: "700", fontFamily: FONT }}>{dailyReport.bills.length}</p>
            </div>
            <div style={{
              flex: 1,
              background: "rgba(246,173,85,0.08)",
              border: "1px solid rgba(246,173,85,0.2)",
              borderRadius: "10px",
              padding: "16px 20px",
              minWidth: "150px"
            }}>
              <p style={{ margin: "0 0 6px 0", color: "#90CDF4", fontSize: "11px", letterSpacing: "2px", fontFamily: FONT }}>TOTAL SALES</p>
              <p style={{ margin: 0, color: GOLD, fontSize: "28px", fontWeight: "700", fontFamily: FONT }}>₹{dailyReport.total_sales}</p>
            </div>
            <div style={{
              flex: 1,
              background: "rgba(104,211,145,0.08)",
              border: "1px solid rgba(104,211,145,0.2)",
              borderRadius: "10px",
              padding: "16px 20px",
              minWidth: "150px"
            }}>
              <p style={{ margin: "0 0 6px 0", color: "#90CDF4", fontSize: "11px", letterSpacing: "2px", fontFamily: FONT }}>AVG BILL VALUE</p>
              <p style={{ margin: 0, color: GREEN, fontSize: "28px", fontWeight: "700", fontFamily: FONT }}>
                ₹{dailyReport.bills.length > 0 ? Math.round(dailyReport.total_sales / dailyReport.bills.length) : 0}
              </p>
            </div>
          </div>
        )}

        {/* Daily Bills Table */}
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", fontFamily: FONT }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(99,179,237,0.25)" }}>
              {["Invoice No", "Time", "Customer", "Grand Total"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: BLUE, fontWeight: "600", fontSize: "12px", letterSpacing: "1px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!dailyReport || dailyReport.bills.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", padding: "35px", color: "#3a5a7a", fontSize: "14px" }}>
                  No bills found for this date.
                </td>
              </tr>
            ) : (
              dailyReport.bills.map((bill, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "11px 12px", color: BLUE, fontWeight: "600" }}>#{bill.invoice_no}</td>
                  <td style={{ padding: "11px 12px", color: "#90CDF4" }}>{bill.time}</td>
                  <td style={{ padding: "11px 12px", color: "#ffffff" }}>{bill.customer_name}</td>
                  <td style={{ padding: "11px 12px", color: GOLD, fontWeight: "600" }}>₹{bill.grand_total}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Product wise Report */}
      <div style={cardStyle}>
        <p style={labelStyle}>PRODUCT WISE SALES</p>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", fontFamily: FONT }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(99,179,237,0.25)" }}>
              {["Code", "Product Name", "Total Qty Sold", "Total Amount"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: BLUE, fontWeight: "600", fontSize: "12px", letterSpacing: "1px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {productReport.length === 0 ? (
              <tr>
                <td colSpan="4" style={{ textAlign: "center", padding: "35px", color: "#3a5a7a", fontSize: "14px" }}>
                  No sales data yet.
                </td>
              </tr>
            ) : (
              productReport.map((p, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <td style={{ padding: "11px 12px", color: BLUE, fontWeight: "600" }}>{p.code}</td>
                  <td style={{ padding: "11px 12px", color: "#ffffff" }}>{p.name}</td>
                  <td style={{ padding: "11px 12px", color: GREEN, fontWeight: "600" }}>{p.total_sold}</td>
                  <td style={{ padding: "11px 12px", color: GOLD, fontWeight: "600" }}>₹{p.total_amount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}