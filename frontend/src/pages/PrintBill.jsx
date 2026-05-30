import React, { useEffect } from "react";

export default function PrintBill({ invoice, items, summary, customer }) {

  useEffect(() => {
    setTimeout(() => {
      window.print();
    }, 500);
  }, []);

  return (
    <div style={{
      fontFamily: "Arial, sans-serif",
      fontSize: "13px",
      maxWidth: "800px",
      margin: "0 auto",
      padding: "20px",
      color: "#000000",
      background: "#ffffff"
    }}>
      <style>{`
        @media print {
          body { margin: 0; padding: 0; }
          .no-print { display: none; }
        }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #000; padding: 6px 8px; }
        th { background: #f0f0f0; font-weight: bold; }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: "center", borderBottom: "2px solid #000", paddingBottom: "10px", marginBottom: "10px" }}>
        <h2 style={{ margin: "0 0 4px 0", fontSize: "20px", fontWeight: "bold" }}>CASH BILL</h2>
        <h1 style={{ margin: "0 0 4px 0", fontSize: "24px", fontWeight: "bold" }}>RADHA PYROTECHS</h1>
        <p style={{ margin: "2px 0", fontSize: "12px" }}>3/199A - Veerachellaiyapuram, Kavalur,</p>
        <p style={{ margin: "2px 0", fontSize: "12px" }}>Virudhunagar - Sivakasi Main Road, Virudhunagar - 626005, Tamil Nadu</p>
        <p style={{ margin: "2px 0", fontSize: "12px" }}><strong>GSTIN:</strong> 33AAQFR2841A2ZG &nbsp;&nbsp; <strong>Head Office:</strong> Nagercoil</p>
        <p style={{ margin: "2px 0", fontSize: "12px" }}><strong>Contact:</strong> 98429 30428 &nbsp; 95009 54937</p>
      </div>

      {/* Invoice Info + Customer */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
        <div style={{ width: "48%" }}>
          <table>
            <tbody>
              <tr>
                <td><strong>CID No</strong></td>
                <td>{customer?.cid_no || "-"}</td>
              </tr>
              <tr>
                <td><strong>Invoice No</strong></td>
                <td>{invoice?.invoice_no}</td>
              </tr>
              <tr>
                <td><strong>Date</strong></td>
                <td>{invoice?.date}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style={{ width: "48%" }}>
          <p style={{ margin: "2px 0" }}><strong>Sales Person:</strong> {invoice?.salesperson}</p>
          <p style={{ margin: "2px 0" }}>{invoice?.date} - {invoice?.time}</p>
          <p style={{ margin: "2px 0" }}><strong>Biller:</strong> {invoice?.biller}</p>
        </div>
      </div>

      {/* Bill To / Ship To */}
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
        <div style={{ width: "48%", border: "1px solid #000", padding: "8px" }}>
          <strong>Bill To:</strong>
          <p style={{ margin: "4px 0 0 0" }}>{customer?.name}</p>
          <p style={{ margin: "2px 0" }}>{customer?.city}</p>
          <p style={{ margin: "2px 0" }}>Ph: {customer?.phone}</p>
        </div>
        <div style={{ width: "48%", border: "1px solid #000", padding: "8px" }}>
          <strong>Ship To:</strong>
          <p style={{ margin: "4px 0 0 0" }}>{customer?.name}</p>
          <p style={{ margin: "2px 0" }}>{customer?.city}</p>
          <p style={{ margin: "2px 0" }}>Ph: {customer?.phone}</p>
        </div>
      </div>

      {/* Items Table */}
      <table style={{ marginBottom: "10px" }}>
        <thead>
          <tr>
            <th>S.No</th>
            <th>Code</th>
            <th>Product Name</th>
            <th>Price</th>
            <th>No of Pieces</th>
            <th>50% Offer Price</th>
            <th>Qty</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => (
            <tr key={idx}>
              <td style={{ textAlign: "center" }}>{idx + 1}</td>
              <td style={{ textAlign: "center" }}>{item.code}</td>
              <td>{item.product_name}</td>
              <td style={{ textAlign: "right" }}>{item.mrp.toFixed(2)}</td>
              <td style={{ textAlign: "center" }}>{item.qty} Piece{item.qty > 1 ? "s" : ""}</td>
              <td style={{ textAlign: "right" }}>{item.offer_price.toFixed(2)}</td>
              <td style={{ textAlign: "center" }}>{item.qty}</td>
              <td style={{ textAlign: "right" }}>{item.line_total.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Summary */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "10px" }}>
        <table style={{ width: "300px" }}>
          <tbody>
            <tr>
              <td><strong>Total Quantity</strong></td>
              <td style={{ textAlign: "right" }}>{summary?.total_qty}</td>
            </tr>
            <tr>
              <td><strong>Offer Price</strong></td>
              <td style={{ textAlign: "right" }}>Rs. {summary?.offer_total?.toFixed(2)}</td>
            </tr>
            <tr>
              <td><strong>Add. Discount</strong></td>
              <td style={{ textAlign: "right" }}>Rs. {summary?.add_discount?.toFixed(2)}</td>
            </tr>
            <tr>
              <td><strong>Packing Charges</strong></td>
              <td style={{ textAlign: "right" }}>Rs. {summary?.packing_charges?.toFixed(2)}</td>
            </tr>
            <tr>
              <td><strong>Round Off</strong></td>
              <td style={{ textAlign: "right" }}>Rs. {summary?.round_off?.toFixed(2)}</td>
            </tr>
            <tr>
              <td><strong>Grand Total</strong></td>
              <td style={{ textAlign: "right" }}><strong>Rs. {summary?.grand_total?.toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{ borderTop: "1px solid #000", paddingTop: "8px", textAlign: "center", fontSize: "11px" }}>
        <p style={{ margin: "2px 0" }}>Thanks for your valuable Purchase &nbsp;&nbsp; Shop Open on all 365 Days</p>
        <p style={{ margin: "2px 0" }}>GST Under Composition Scheme.</p>
        <p style={{ margin: "2px 0" }}>International Title of Quality, Service, Safety with Innovative Products</p>
      </div>

      {/* No Print Button */}
      <div className="no-print" style={{ textAlign: "center", marginTop: "20px" }}>
        <button onClick={() => window.print()} style={{
          padding: "10px 30px",
          background: "#3182CE",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          fontSize: "14px",
          cursor: "pointer",
          marginRight: "10px"
        }}>🖨 Print</button>
        <button onClick={() => window.close()} style={{
          padding: "10px 30px",
          background: "#555",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          fontSize: "14px",
          cursor: "pointer"
        }}>✕ Close</button>
      </div>
    </div>
  );
}