import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "./firebase";

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleAuth(action: "register" | "login") {
    setMessage("");

    try {
      if (action === "register") {
        await createUserWithEmailAndPassword(auth, email, password);
        setMessage("Đăng ký thành công!");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setMessage("Đăng nhập thành công!");
      }
    } catch {
      setMessage("Không thành công. Hãy kiểm tra email và mật khẩu.");
    }
  }

  return (
    <section className="auth-panel">
      <h2>Đăng nhập hoặc đăng ký</h2>

      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />

      <label htmlFor="password">Mật khẩu</label>
      <input
        id="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      <button type="button" onClick={() => handleAuth("register")}>
        Đăng ký
      </button>
      <button type="button" onClick={() => handleAuth("login")}>
        Đăng nhập
      </button>

      <p role="status">{message}</p>
    </section>
  );
}