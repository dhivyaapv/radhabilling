import React, { useState } from "react";
import axios from "axios";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("username", username);
      formData.append("password", password);
      const res = await axios.post("http://localhost:8000/auth/login", formData);
      onLogin(res.data.access_token, res.data.role);
    } catch {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(ellipse at top, #1a2a4a 0%, #0d1b2a 60%, #050d1a 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Segoe UI', sans-serif",
      overflow: "hidden",
      position: "relative"
    }}>

      {/* Twinkling dots */}
      {[...Array(40)].map((_, i) => (
        <div key={i} style={{
          position: "absolute",
          width: Math.random() * 3 + 1 + "px",
          height: Math.random() * 3 + 1 + "px",
          borderRadius: "50%",
          backgroundColor: ["#FFD700", "#FF6B35", "#63B3ED", "#FF69B4", "#ADFF2F", "#ffffff"][Math.floor(Math.random() * 6)],
          top: Math.random() * 100 + "%",
          left: Math.random() * 100 + "%",
          opacity: Math.random() * 0.7 + 0.2,
          animation: `twinkle ${Math.random() * 3 + 1}s infinite alternate`
        }} />
      ))}

      {/* Fireworks emojis */}
      <div style={{ position: "absolute", left: "8%", top: "20%", fontSize: "80px", opacity: 0.2 }}>🎆</div>
      <div style={{ position: "absolute", left: "5%", bottom: "25%", fontSize: "60px", opacity: 0.15 }}>🎇</div>
      <div style={{ position: "absolute", right: "8%", top: "15%", fontSize: "90px", opacity: 0.2 }}>🎆</div>
      <div style={{ position: "absolute", right: "5%", bottom: "20%", fontSize: "70px", opacity: 0.15 }}>🎇</div>

      {/* Glow */}
      <div style={{
        position: "absolute",
        width: "500px",
        height: "500px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,179,237,0.12) 0%, transparent 70%)",
        pointerEvents: "none"
      }} />

      {/* Card */}
      <div style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(99,179,237,0.35)",
        borderRadius: "24px",
        padding: "50px 45px",
        width: "400px",
        boxShadow: "0 0 60px rgba(99,179,237,0.15), 0 20px 60px rgba(0,0,0,0.5)",
        backdropFilter: "blur(16px)",
        position: "relative",
        zIndex: 10
      }}>

        {/* Title */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <div style={{ fontSize: "50px", marginBottom: "10px" }}>🎆</div>
          <h1 style={{
            color: "#ffffff",
            fontSize: "26px",
            fontWeight: "700",
            letterSpacing: "3px",
            margin: "0 0 6px 0",
            fontFamily: "'Segoe UI', sans-serif"
          }}>RADHA PYROTECHS</h1>
          <p style={{
            color: "#63B3ED",
            fontSize: "13px",
            letterSpacing: "5px",
            margin: 0,
            textTransform: "uppercase"
          }}>Billing System</p>
          <div style={{
            width: "70px",
            height: "2px",
            background: "linear-gradient(90deg, transparent, #63B3ED, transparent)",
            margin: "14px auto 0"
          }} />
        </div>

        {/* Form */}
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "22px" }}>
            <label style={{
              color: "#90CDF4",
              fontSize: "12px",
              letterSpacing: "2px",
              display: "block",
              marginBottom: "8px",
              fontFamily: "'Segoe UI', sans-serif"
            }}>USERNAME</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              style={{
                width: "100%",
                padding: "13px 16px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(99,179,237,0.35)",
                borderRadius: "10px",
                color: "#ffffff",
                fontSize: "15px",
                outline: "none",
                boxSizing: "border-box",
                fontFamily: "'Segoe UI', sans-serif"
              }}
              onFocus={e => e.target.style.borderColor = "#63B3ED"}
              onBlur={e => e.target.style.borderColor = "rgba(99,179,237,0.35)"}
            />
          </div>

          <div style={{ marginBottom: "28px" }}>
            <label style={{
              color: "#90CDF4",
              fontSize: "12px",
              letterSpacing: "2px",
              display: "block",
              marginBottom: "8px",
              fontFamily: "'Segoe UI', sans-serif"
            }}>PASSWORD</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              required
              style={{
                width: "100%",
                padding: "13px 16px",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(99,179,237,0.35)",
                borderRadius: "10px",
                color: "#ffffff",
                fontSize: "15px",
                outline: "none",
                boxSizing: "border-box",
                fontFamily: "'Segoe UI', sans-serif"
              }}
              onFocus={e => e.target.style.borderColor = "#63B3ED"}
              onBlur={e => e.target.style.borderColor = "rgba(99,179,237,0.35)"}
            />
          </div>

          {error && (
            <div style={{
              color: "#FC8181",
              fontSize: "13px",
              textAlign: "center",
              marginBottom: "16px",
              padding: "10px",
              background: "rgba(255,0,0,0.08)",
              borderRadius: "8px",
              border: "1px solid rgba(255,100,100,0.25)"
            }}>{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: loading ? "#2a4a6a" : "linear-gradient(135deg, #3182CE, #2B6CB0)",
              border: "none",
              borderRadius: "10px",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: "600",
              letterSpacing: "3px",
              cursor: loading ? "not-allowed" : "pointer",
              fontFamily: "'Segoe UI', sans-serif",
              boxShadow: "0 4px 20px rgba(49,130,206,0.4)",
              transition: "all 0.2s"
            }}
          >
            {loading ? "LOGGING IN..." : "LOGIN →"}
          </button>
        </form>

        <p style={{
          color: "#4a6a8a",
          fontSize: "12px",
          textAlign: "center",
          marginTop: "28px",
          marginBottom: 0,
          fontFamily: "'Segoe UI', sans-serif"
        }}>Virudhunagar • Tamil Nadu</p>
      </div>

      <style>{`
        @keyframes twinkle {
          from { opacity: 0.2; transform: scale(1); }
          to { opacity: 1; transform: scale(1.5); }
        }
        input::placeholder { color: #4a6a8a; }
      `}</style>
    </div>
  );
}