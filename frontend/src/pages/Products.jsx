import React, { useState, useEffect } from "react";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000" });

const FONT = "'Segoe UI', sans-serif";
const BLUE = "#63B3ED";
const DARKBLUE = "#3182CE";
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
  fontFamily: FONT,
  outline: "none",
  width: "100%",
  boxSizing: "border-box"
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
  fontFamily: FONT,
  boxShadow: "0 4px 15px rgba(49,130,206,0.3)"
};

export default function Products({ token }) {
  const [products, setProducts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    code: "", name: "", mrp: "", offer_percent: 50,
    pieces_per_unit: 1, unit_label: "", category: ""
  });

  useEffect(() => {
    console.log("Token being used:", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    fetchProducts();
  }, [token]);

  const fetchProducts = async () => {
    try {
      console.log("Fetching products...");
      const res = await api.get("/products");
      console.log("Products response:", res.data);
      setProducts(res.data);
    } catch (err) {
      console.log("Fetch error:", err);
      setMessage("Failed to load products: " + err.message);
    }
  };

  const resetForm = () => {
    setForm({ code: "", name: "", mrp: "", offer_percent: 50, pieces_per_unit: 1, unit_label: "", category: "" });
    setEditProduct(null);
    setShowForm(false);
  };

  const handleEdit = (product) => {
    setForm({
      code: product.code,
      name: product.name,
      mrp: product.mrp,
      offer_percent: product.offer_percent,
      pieces_per_unit: product.pieces_per_unit,
      unit_label: product.unit_label || "",
      category: product.category || ""
    });
    setEditProduct(product);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editProduct) {
        await api.put(`/products/${editProduct.product_id}`, {
          ...form,
          mrp: parseFloat(form.mrp),
          offer_percent: parseFloat(form.offer_percent),
          pieces_per_unit: parseInt(form.pieces_per_unit)
        });
        setMessage("✓ Product updated successfully!");
      } else {
        await api.post("/products", {
          ...form,
          mrp: parseFloat(form.mrp),
          offer_percent: parseFloat(form.offer_percent),
          pieces_per_unit: parseInt(form.pieces_per_unit)
        });
        setMessage("✓ Product added successfully!");
      }
      fetchProducts();
      resetForm();
    } catch (err) {
      setMessage("Error: " + (err.response?.data?.detail || err.message));
    }
  };

  const handleDelete = async (product_id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${product_id}`);
      setMessage("✓ Product deleted.");
      fetchProducts();
    } catch {
      setMessage("Error deleting product.");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", fontFamily: FONT }}>📦 Products</h3>
          <p style={{ margin: "4px 0 0 0", color: BLUE, fontSize: "12px", fontFamily: FONT }}>{products.length} products in database</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={btnStyle}>
          {showForm ? "✕ Cancel" : "+ Add Product"}
        </button>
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

      {showForm && (
        <div style={cardStyle}>
          <p style={labelStyle}>{editProduct ? "EDIT PRODUCT" : "ADD NEW PRODUCT"}</p>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px", marginBottom: "14px" }}>
              <div>
                <label style={{ color: "#90CDF4", fontSize: "11px", letterSpacing: "1px", display: "block", marginBottom: "6px", fontFamily: FONT }}>PRODUCT CODE *</label>
                <input
                  placeholder="e.g. 554"
                  value={form.code}
                  onChange={e => setForm({ ...form, code: e.target.value })}
                  required
                  style={inputStyle}
                />
              </div>
              <div style={{ gridColumn: "span 2" }}>
                <label style={{ color: "#90CDF4", fontSize: "11px", letterSpacing: "1px", display: "block", marginBottom: "6px", fontFamily: FONT }}>PRODUCT NAME *</label>
                <input
                  placeholder="e.g. Platinum Series"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ color: "#90CDF4", fontSize: "11px", letterSpacing: "1px", display: "block", marginBottom: "6px", fontFamily: FONT }}>MRP (₹) *</label>
                <input
                  type="number"
                  placeholder="e.g. 1524"
                  value={form.mrp}
                  onChange={e => setForm({ ...form, mrp: e.target.value })}
                  required
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ color: "#90CDF4", fontSize: "11px", letterSpacing: "1px", display: "block", marginBottom: "6px", fontFamily: FONT }}>OFFER %</label>
                <input
                  type="number"
                  value={form.offer_percent}
                  onChange={e => setForm({ ...form, offer_percent: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ color: "#90CDF4", fontSize: "11px", letterSpacing: "1px", display: "block", marginBottom: "6px", fontFamily: FONT }}>PIECES PER UNIT</label>
                <input
                  type="number"
                  value={form.pieces_per_unit}
                  onChange={e => setForm({ ...form, pieces_per_unit: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ color: "#90CDF4", fontSize: "11px", letterSpacing: "1px", display: "block", marginBottom: "6px", fontFamily: FONT }}>UNIT LABEL</label>
                <input
                  placeholder="e.g. Pieces"
                  value={form.unit_label}
                  onChange={e => setForm({ ...form, unit_label: e.target.value })}
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ color: "#90CDF4", fontSize: "11px", letterSpacing: "1px", display: "block", marginBottom: "6px", fontFamily: FONT }}>CATEGORY</label>
                <input
                  placeholder="e.g. Pipes"
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  style={inputStyle}
                />
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button type="submit" style={btnStyle}>
                {editProduct ? "💾 Update Product" : "✓ Save Product"}
              </button>
              <button type="button" onClick={resetForm} style={{
                ...btnStyle,
                background: "rgba(255,255,255,0.07)",
                boxShadow: "none",
                border: "1px solid rgba(99,179,237,0.3)"
              }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ ...cardStyle, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px", fontFamily: FONT }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(99,179,237,0.25)" }}>
              {["Code", "Name", "MRP", "Offer %", "50% Price", "Pieces/Unit", "Category", "Actions"].map(h => (
                <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: BLUE, fontWeight: "600", fontSize: "12px", letterSpacing: "1px" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: "center", padding: "35px", color: "#3a5a7a", fontSize: "14px" }}>
                  No products added yet. Click + Add Product to get started.
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr key={p.product_id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <td style={{ padding: "11px 12px", color: BLUE, fontWeight: "600" }}>{p.code}</td>
                <td style={{ padding: "11px 12px", color: "#ffffff" }}>{p.name}</td>
                <td style={{ padding: "11px 12px", color: "#ffffff" }}>₹{p.mrp}</td>
                <td style={{ padding: "11px 12px", color: GREEN }}>{p.offer_percent}%</td>
                <td style={{ padding: "11px 12px", color: "#F6AD55", fontWeight: "600" }}>₹{(p.mrp * (1 - p.offer_percent / 100)).toFixed(2)}</td>
                <td style={{ padding: "11px 12px", color: "#ffffff" }}>{p.pieces_per_unit} {p.unit_label}</td>
                <td style={{ padding: "11px 12px", color: "#90CDF4" }}>{p.category || "-"}</td>
                <td style={{ padding: "11px 12px" }}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => handleEdit(p)} style={{
                      padding: "5px 12px",
                      background: "rgba(99,179,237,0.15)",
                      border: "1px solid rgba(99,179,237,0.3)",
                      borderRadius: "6px",
                      color: BLUE,
                      cursor: "pointer",
                      fontFamily: FONT,
                      fontSize: "12px"
                    }}>Edit</button>
                    <button onClick={() => handleDelete(p.product_id)} style={{
                      padding: "5px 12px",
                      background: "rgba(255,100,100,0.12)",
                      border: "1px solid rgba(255,100,100,0.3)",
                      borderRadius: "6px",
                      color: "#FC8181",
                      cursor: "pointer",
                      fontFamily: FONT,
                      fontSize: "12px"
                    }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}