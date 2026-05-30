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

export default function InvoiceList({ token }) {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceDetail, setInvoiceDetail] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    fetchInvoices();
  }, [token]);

  const fetchInvoices = async () => {
    try {
      const res = await api.get("/invoice");
      setInvoices(res.data);
    } catch {
      setMessage("Failed to load invoices.");
    }
  };

  const viewDetail = async (invoice_id) => {
    try {
      const res = await api.get(`/invoice/${invoice_id}`);
      setInvoiceDetail(res.data);
      setSelectedInvoice(invoice_id);
    } catch {
      setMessage("Failed to load invoice detail.");
    }
  };

  const closeDetail = () => {
    setSelectedInvoice(null);
    setInvoiceDetail(null);
  };

  const filtered = invoices.filter(i =>
    String(i.invoice_no).includes(search) ||
    (i.customer_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (i.phone || "").includes(search)
  );

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", fontFamily: FONT }}>📋 Invoice List</h3>
          <p style={{ margin: "4px 0 0 0", color: BLUE, fontSize: "12px", fontFamily: FONT }}>{invoices.length} invoices total</p>
        </div>
        <input
          placeholder="Search by invoice no, name, phone..."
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
            width: "300px"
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

      <div style={{ display: "flex", gap: "20px" }}>

        {/* Invoice List */}
        <div style={{ flex: 1, ...cardStyle, overflowX: "auto" }}>
          <p style={labelStyle}>ALL INVOICES</p>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", fontFamily: FONT }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(99,179,237,0.25)" }}>
                {["Invoice No", "Date", "Customer", "Phone", "Grand Total", ""].map(h => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: BLUE, fontWeight: "600", fontSize: "12px", letterSpacing: "1px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "35px", color: "#3a5a7a", fontSize: "14px" }}>
                    No invoices found.
                  </td>
                </tr>
              )}
              {filtered.map((inv) => (
                <tr
                  key={inv.invoice_id}
                  style={{
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                    background: selectedInvoice === inv.invoice_id ? "rgba(99,179,237,0.08)" : "transparent"
                  }}
                >
                  <td style={{ padding: "11px 12px", color: BLUE, fontWeight: "600" }}>#{inv.invoice_no}</td>
                  <td style={{ padding: "11px 12px", color: "#90CDF4" }}>{inv.date}</td>
                  <td style={{ padding: "11px 12px", color: "#ffffff" }}>{inv.customer_name || "-"}</td>
                  <td style={{ padding: "11px 12px", color: GREEN }}>{inv.phone || "-"}</td>
                  <td style={{ padding: "11px 12px", color: GOLD, fontWeight: "600" }}>₹{inv.grand_total}</td>
                  <td style={{ padding: "11px 12px" }}>
                    <button
                      onClick={() => viewDetail(inv.invoice_id)}
                      style={{
                        padding: "5px 12px",
                        background: "rgba(99,179,237,0.15)",
                        border: "1px solid rgba(99,179,237,0.3)",
                        borderRadius: "6px",
                        color: BLUE,
                        cursor: "pointer",
                        fontFamily: FONT,
                        fontSize: "12px"
                      }}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Invoice Detail Panel */}
        {invoiceDetail && (
          <div style={{ width: "380px", ...cardStyle }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <p style={{ ...labelStyle, margin: 0 }}>INVOICE DETAIL</p>
              <button onClick={closeDetail} style={{
                background: "none",
                border: "none",
                color: "#FC8181",
                cursor: "pointer",
                fontSize: "18px"
              }}>✕</button>
            </div>

            {/* Invoice Header */}
            <div style={{
              background: "rgba(99,179,237,0.08)",
              borderRadius: "10px",
              padding: "14px",
              marginBottom: "16px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px", fontFamily: FONT }}>Invoice No</span>
                <span style={{ color: BLUE, fontWeight: "700", fontFamily: FONT }}>#{invoiceDetail.invoice.invoice_no}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px", fontFamily: FONT }}>Date</span>
                <span style={{ color: "#ffffff", fontFamily: FONT }}>{invoiceDetail.invoice.date}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px", fontFamily: FONT }}>Customer</span>
                <span style={{ color: "#ffffff", fontFamily: FONT }}>{invoiceDetail.invoice.customer_name}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px", fontFamily: FONT }}>Phone</span>
                <span style={{ color: GREEN, fontFamily: FONT }}>{invoiceDetail.invoice.phone}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px", fontFamily: FONT }}>Biller</span>
                <span style={{ color: "#ffffff", fontFamily: FONT }}>{invoiceDetail.invoice.biller}</span>
              </div>
            </div>

            {/* Items */}
            <p style={{ ...labelStyle, marginBottom: "10px" }}>ITEMS</p>
            <div style={{ marginBottom: "16px" }}>
              {invoiceDetail.items.map((item, idx) => (
                <div key={idx} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                  fontFamily: FONT
                }}>
                  <div>
                    <div style={{ color: "#ffffff", fontSize: "13px" }}>{item.product_name}</div>
                    <div style={{ color: "#90CDF4", fontSize: "11px" }}>Code: {item.code} | Qty: {item.qty} | ₹{item.offer_price} each</div>
                  </div>
                  <div style={{ color: GOLD, fontWeight: "600", fontSize: "14px" }}>₹{item.line_total}</div>
                </div>
              ))}
            </div>

            {/* Summary */}
            <div style={{
              background: "rgba(99,179,237,0.05)",
              borderRadius: "10px",
              padding: "14px",
              fontFamily: FONT
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px" }}>Offer Total</span>
                <span style={{ color: "#ffffff" }}>₹{invoiceDetail.summary.offer_total}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px" }}>Add. Discount</span>
                <span style={{ color: "#FC8181" }}>- ₹{invoiceDetail.summary.add_discount}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                <span style={{ color: "#90CDF4", fontSize: "13px" }}>Packing Charges</span>
                <span style={{ color: "#ffffff" }}>₹{invoiceDetail.summary.packing_charges}</span>
              </div>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                borderTop: "1px solid rgba(99,179,237,0.25)",
                paddingTop: "10px"
              }}>
                <span style={{ fontWeight: "700", fontSize: "15px" }}>Grand Total</span>
                <span style={{ color: GOLD, fontWeight: "700", fontSize: "18px" }}>₹{invoiceDetail.summary.grand_total}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 