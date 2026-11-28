import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTicketAlt } from "react-icons/fa";
import API from "../services/api";
import { toast } from "react-toastify";

import "../styles/SignUp.css";

function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

const handleSignUp = async (e) => {
  e.preventDefault();

  if (password !== confirmPassword) {
    toast.warning("Passwords do not match");
    return;
  }

  try {
    const res = await API.post("/auth/register", {
      name,
      email,
      password,
    });

    localStorage.setItem("token", res.data.token);

    localStorage.setItem(
      "user",
      JSON.stringify(res.data.data.user)
    );

    toast.success("Account created successfully!");

    navigate("/dashboard");
  } catch (error) {
    toast.error(
      error.response?.data?.message ||
        "Registration failed"
    );
  }
};


  return (
    <div className="signup-page">

      <div className="signup-card">

        <FaTicketAlt className="signup-ticket-icon" />

        <h1 className="signup-logo">
          SupportFlow
        </h1>

        <p className="signup-subtitle">
          Create your customer support account
        </p>

        <form
          onSubmit={handleSignUp}
          className="signup-form"
        >

          <input
            type="text"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(e.target.value)
            }
            required
          />

          <div className="signup-show-password">
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() =>
                setShowPassword(!showPassword)
              }
            />
            <span>Show Password</span>
          </div>

          <button
            type="submit"
            className="signup-btn"
          >
            Create Account
          </button>

        </form>

        <p className="login-link">
          Already have an account?{" "}
          <span onClick={() => navigate("/")}>
            Login
          </span>
        </p>

      </div>

    </div>
  );
}

export default SignUp;
