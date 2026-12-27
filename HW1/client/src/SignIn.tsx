import { useEffect, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { z } from "zod";
import { auth } from "./firebase";

const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export default function SignIn() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const form = new FormData(event.currentTarget);
    const result = credentialsSchema.safeParse({
      email: form.get("email"),
      password: form.get("password"),
    });

    if (!result.success) {
      setError("Bạn hãy nhập email hợp lệ và mật khẩu.");
      return;
    }

    setPending(true);
    try {
      await signInWithEmailAndPassword(
        auth,
        result.data.email,
        result.data.password,
      );
    } catch {
      setError("Đăng nhập thất bại. Kiểm tra tài khoản thử rồi thử lại.");
    } finally {
      setPending(false);
    }
  }

  async function handleSignOut() {
    setError("");
    try {
      await signOut(auth);
    } catch {
      setError("Đăng xuất thất bại. Bạn hãy thử lại.");
    }
  }

  return (
    <section aria-labelledby="auth-heading">
      <h2 id="auth-heading">Tài khoản</h2>

      {user === undefined && <p role="status">Đang kiểm tra đăng nhập…</p>}

      {user && (
        <>
          <p>Đã đăng nhập: {user.email}</p>
          <button type="button" onClick={handleSignOut}>Đăng xuất</button>
        </>
      )}

      {user === null && (
        <form onSubmit={handleSubmit}>
          <p>
            <label htmlFor="sign-in-email">Email</label><br />
            <input id="sign-in-email" name="email" type="email"
              autoComplete="email" required />
          </p>
          <p>
            <label htmlFor="sign-in-password">Mật khẩu</label><br />
            <input id="sign-in-password" name="password" type="password"
              autoComplete="current-password" required />
          </p>
          <button type="submit" disabled={pending}>
            {pending ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
      )}

      {error && <p role="alert">{error}</p>}
    </section>
  );
}