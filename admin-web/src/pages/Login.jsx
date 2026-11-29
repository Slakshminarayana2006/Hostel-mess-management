import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";
import logo from "../assets/jntuk-logo.png";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage(
        "Please enter your email and password."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(
        "/auth/admin/login",
        {
          email: email.trim().toLowerCase(),
          password,
        }
      );

      console.log("Admin Login Response:", response.data);

      if (response.data.success) {
        const { token, admin } = response.data;

        localStorage.setItem("token", token);
        localStorage.setItem("role", "admin");

        if (admin) {
          localStorage.setItem(
            "admin",
            JSON.stringify(admin)
          );
        }

        navigate("/dashboard", {
          replace: true,
        });
      } else {
        setErrorMessage(
          response.data.message || "Login failed."
        );
      }
    } catch (error) {
      console.log(
        "Admin Login Error:",
        error.response?.data || error.message
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to login. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Left Branding Section */}
        <div className="login-brand">

          <div className="brand-icon">
            <img src={logo} alt="" className="image-ico" />
          </div>

          <h1>JNTUK</h1>

          <p>
            Admin Portal
          </p>

          <div className="brand-line" />

          <span>
            Admin Portal
          </span>

        </div>

        {/* Login Form */}
        <div className="login-card">

          <div className="login-header">
            <p className="login-small-title">
              ADMIN PORTAL
            </p>

            <h2>Welcome Back</h2>

            <p>
              Sign in to manage students, meals,
              attendance and leave requests.
            </p>
          </div>

          <form onSubmit={handleLogin}>

            {/* Email */}
            <div className="form-group">
              <label>
                EMAIL ADDRESS
              </label>

              <div className="input-wrapper">
                <span className="input-icon">
                  ✉
                </span>

                <input
                  type="email"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group password-group">
              <label>
                PASSWORD
              </label>

              <div className="input-wrapper">
                <span className="input-icon">
                  🔒
                </span>

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* Error */}
            {errorMessage && (
              <div className="error-message">
                {errorMessage}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Login Securely →"}
            </button>

          </form>

          <p className="login-footer">
            Hostel Mess Management System
          </p>

        </div>
      </div>
    </div>
  );
}