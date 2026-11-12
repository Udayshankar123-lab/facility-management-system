import { useState } from "react";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Forgot password states
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      // Replace with your facility management backend auth endpoint
      // const res = await API.post("/auth/login", { email, password });
      setTimeout(() => {
        setLoading(false);
        if (password === "Admin@1234" || password === "KLE@faculty123") {
          alert("Login Successful! Welcome to Facility Management System.");
        } else {
          setError("Invalid email or password. Use Admin@1234 or KLE@faculty123.");
        }
      }, 700);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to backend server.");
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!forgotEmail || !newPassword || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccessMsg("Password updated successfully! Returning to login...");
      setForgotEmail("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setShowForgot(false);
        setSuccessMsg("");
      }, 2000);
    }, 700);
  };

  const kleLogo = "/public/kle2.jpeg";
  const campusImg = "/public/klebvb.jpeg";

  return (
    <div className="container">
      {/* LEFT PANEL */}
      <div className="left" style={{ backgroundImage: `url(${campusImg})` }}>
        <div className="overlay"></div>

        {/* Logo top left */}
        <div className="logo-box">
          <img src={kleLogo} alt="KLE Technological University" />
        </div>

        <div className="content">
          <h1>Facility Management System</h1>
          <h3>KLE Technological University, Hubballi</h3>
          <h3 style={{ color: "#fbbf24", marginBottom: "12px" }}>
            Welcome to Facility Portal
          </h3>
          <p>
            This system is designed to automate the scheduling, coordination, and approval
            of campus facilities including seminar halls, auditoriums, and classrooms.
            It ensures transaction safety, conflict-free time slots, and streamlined
            coordination between student coordinators, faculty, facility managers, and HODs.
          </p>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="right">
        <div className="login-box">
          {!showForgot ? (
            <>
              <div className="login-header">
                <h2>LOGIN</h2>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label>User Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Account Password</label>
                  <input
                    type="password"
                    placeholder="Enter account password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="password-note">
                  Default Admin: <b>Admin@1234</b> <br />
                  Synced Faculty: <b>KLE@faculty123</b>
                </div>

                <button type="submit" disabled={loading}>
                  {loading ? "AUTHENTICATING..." : "SIGN IN"}
                </button>

                <div style={{ textAlign: "center", marginTop: "14px" }}>
                  <button
                    type="button"
                    className="text-button"
                    style={{ fontSize: "14px", fontWeight: "600", color: "#93c5fd" }}
                    onClick={() => {
                      setShowForgot(true);
                      setError("");
                      setSuccessMsg("");
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>

                {error && <p className="error">{error}</p>}
              </form>
            </>
          ) : (
            <>
              <div className="login-header">
                <h2>RESET PASSWORD</h2>
              </div>

              <form onSubmit={handleForgotPassword}>
                <div className="input-group">
                  <label>Account Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter account email address"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" disabled={loading} style={{ background: "#ffffff", color: "#a80f0a" }}>
                  {loading ? "UPDATING PASSWORD..." : "UPDATE PASSWORD"}
                </button>

                <div style={{ textAlign: "center", marginTop: "14px" }}>
                  <button
                    type="button"
                    className="text-button"
                    style={{ fontSize: "14px", fontWeight: "600", color: "#cbd5e1" }}
                    onClick={() => {
                      setShowForgot(false);
                      setError("");
                      setSuccessMsg("");
                    }}
                  >
                    Back to Login
                  </button>
                </div>

                {successMsg && <p className="success">{successMsg}</p>}
                {error && <p className="error">{error}</p>}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
