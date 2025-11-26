import React from "react";
import Link from "next/link";
import styles from "../styles/chat.module.css";

export default function Home() {
  return (
    <div className={styles.mainHome}>
      <h1>Welcome to Secure Chat</h1>
      <div>
        <Link href="/register">
          <button>Get Started</button>
        </Link>
        <Link href="/login">
          <button>Login</button>
        </Link>
      </div>
    </div>
  );
}
