import React, { useState } from "react";
import { useRouter } from "next/router";
import { apiPost, setToken } from "../utils/api";
import styles from '../styles/chat.module.css';

export default function AuthForm({ mode }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const res = await apiPost(`/auth/${mode}`, {
      email,
      password,
      deviceId: "web-" + email
    });

    if (mode === "login" && res.data.token) {
      setToken(res.data.token);
      router.push("/chat");
    } else {
      router.push("/login");
    }
  } catch (err) {
    console.error(err);

    // Check for backend error message
    const backendMessage =
      err.response?.data?.error || err.message || `${mode === "login" ? "Login" : "Register"} failed`;
    
    setError(backendMessage); // show the proper error from backend
  }

  setLoading(false);
};


  return (
    <div className={styles.authWrapper}>
      <form className={styles.authForm} onSubmit={handleSubmit}>
        <h2 className={styles.authTitle}>{mode === "login" ? "Login" : "Register"}</h2>

        {error && <div className={styles.authError}>{error}</div>}

        <input
          className={styles.authInput}
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          autoFocus
          type="email"
        />

        <div className={styles.passwordWrapper}>
          <input
            className={styles.authInput}
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            type={showPw ? "text" : "password"}
          />
          <span
            className={styles.pwToggle}
            onClick={() => setShowPw(s => !s)}
            title={showPw ? "Hide" : "Show"}
          >
            {showPw ? "🙈" : "👁️"}
          </span>
        </div>

        <button className={styles.authBtn} type="submit" disabled={loading}>
          {loading ? "Loading..." : mode === "login" ? "Log In" : "Sign Up"}
        </button>

        <div className={styles.authDivider}><span>or</span></div>

        <a className={styles.authAltLink} href={mode === "login" ? "/register" : "/login"}>
          {mode === "login" ? "Create Account" : "Already have an account? Log In"}
        </a>
      </form>
    </div>
  );
}
