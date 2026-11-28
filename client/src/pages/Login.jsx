import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTicketAlt } from "react-icons/fa";
import API from "../services/api";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import "../styles/Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);

      localStorage.setItem(
        "user",
        JSON.stringify(res.data.data.user)
      );

      toast.success("Login successful!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Login failed. Please try again."
      );
    }
  };

  return (
  <div className="login-page">

    <div className="login-card">

      <FaTicketAlt className="ticket-icon" />
      <h1 className="login-logo">
        SupportFlow
      </h1>

      <p className="login-subtitle">
        Customer Support Ticket Management
      </p>

      <form
        onSubmit={handleLogin}
        className="login-form"
      >

        <input
          type="email"
          placeholder="Enter Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
        />

        <input
          type={showPassword ? "text" : "password"}
          placeholder="Enter Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />

        <div className="show-password">
          <input
            type="checkbox"
            checked={showPassword}
            onChange={() =>
              setShowPassword(!showPassword)
            }
          />
          <span> Show Password</span>
        </div>

        <button
          type="submit"
          className="login-btn"
        >
          Login
        </button>

        <div className="signup-link">
          <span>Don't have an account?</span>
          <Link to="/signup">Sign Up</Link>
        </div>

      </form>

    </div>

  </div>
);
}

export default Login;
