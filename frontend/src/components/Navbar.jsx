import React from "react";

const FONT = "'Segoe UI', sans-serif";
const BLUE = "#63B3ED";

export default function Navbar({ activePage, setPage, onLogout }) {
  const links = [
    { id: "bill", label: "🧾 New Bill" },
    { id: "products", label: "📦 Products" },
    { id: "customers", label: "👥 Customers" },
    { id: "invoices", label: "📋 Invoice List" },
    { id: "stock", label: "🏪 Stock" },
    { id: "reports", label: "📊 Reports" },
  ];

  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      borderBottom: "1px solid rgba(99,179,237,0.25)",
      paddingBottom: "16px",
      marginBottom: "24px",
      flexWrap: "wrap",
      gap: "10px"
    }}>
      {/* Logo */}
      <div>
        <h2 style={{ margin: 0, fontSize: "20px", fontWeight: "700", letterSpacing: "2px", fontFamily: FONT }}>
          🎆 RADHA PYROTECHS
        </h2>
        <p style={{ margin: "3px 0 0 0", color: BLUE, fontSize: "11px", letterSpacing: "4px", fontFamily: FONT }}>
          BILLING SYSTEM
        </p>
      </div>

      {/* Nav Links */}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
        {links.map(link => (
          <button
            key={link.id}
            onClick={() => setPage(link.id)}
            style={{
              padding: "8px 14px",
              background: activePage === link.id
                ? "linear-gradient(135deg, #3182CE, #2B6CB0)"
                : "rgba(255,255,255,0.05)",
              border: activePage === link.id
                ? "1px solid #3182CE"
                : "1px solid rgba(99,179,237,0.2)",
              borderRadius: "8px",
              color: activePage === link.id ? "#ffffff" : "#90CDF4",
              fontSize: "13px",
              fontWeight: activePage === link.id ? "600" : "400",
              cursor: "pointer",
              fontFamily: FONT,
              transition: "all 0.2s"
            }}
          >
            {link.label}
          </button>
        ))}
      </div>

      {/* Logout */}
      <button onClick={onLogout} style={{
        background: "rgba(255,100,100,0.12)",
        border: "1px solid rgba(255,100,100,0.3)",
        color: "#FC8181",
        padding: "8px 18px",
        borderRadius: "8px",
        cursor: "pointer",
        fontFamily: FONT,
        fontSize: "13px"
      }}>Logout</button>
    </div>
  );
}