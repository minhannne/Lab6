import { useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "./firebase";
import { EvidencePostCard } from "./components/EvidencePostCard";
import type { Post } from "./types/post";

const apiUrl = "http://localhost:3001";

interface UploadSignature {
  signature: string;
  timestamp: number;
  folder: string;
  apiKey: string;
  cloudName: string;
}

export function EvidenceUpload() {
  const [user, setUser] = useState<User | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [caption, setCaption] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [feedError, setFeedError] = useState("");
  const [uploadedImage, setUploadedImage] = useState<{
    file: File;
    userId: string;
    url: string;
  } | null>(null);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    if (!user) return;
    const request = new AbortController();

    async function loadPosts(account: User) {
      try {
        const token = await account.getIdToken();
        const response = await fetch(apiUrl + "/posts", {
          headers: { Authorization: "Bearer " + token },
          signal: request.signal,
        });
        if (!response.ok) throw new Error("Không tải được bảng tin.");
        const loaded: Post[] = await response.json();
        if (!request.signal.aborted) {
          setFeedError("");
          setPosts((current) => [
            ...current.filter((post) => !loaded.some((item) => item._id === post._id)),
            ...loaded,
          ]);
        }
      } catch {
        if (!request.signal.aborted) setFeedError("Không tải được bảng tin.");
      }
    }

    void loadPosts(user);
    return () => request.abort();
  }, [user]);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const description = caption.trim();
    if (!user || !file || !description || busy) return;
    const form = event.currentTarget;

    setBusy(true);
    setMessage("Đang tải ảnh lên…");

    try {
      const token = await user.getIdToken();
      let mediaUrl: string;
      if (uploadedImage?.file === file && uploadedImage.userId === user.uid) {
        mediaUrl = uploadedImage.url;
      } else {
        const signed = await fetch(apiUrl + "/sign-cloudinary", {
          method: "POST",
          headers: { Authorization: "Bearer " + token },
        });

        if (signed.status === 401) {
          throw new Error("Phiên đăng nhập không hợp lệ. Hãy đăng nhập lại.");
        }
        if (!signed.ok) {
          throw new Error("Backend không cấp được chữ ký (HTTP " + signed.status + ").");
        }

        const params: UploadSignature = await signed.json();
        const data = new FormData();
        data.append("file", file);
        data.append("api_key", params.apiKey);
        data.append("signature", params.signature);
        data.append("timestamp", String(params.timestamp));
        data.append("folder", params.folder);

        const cloudName = encodeURIComponent(params.cloudName);
        const result = await fetch(
          "https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload",
          { method: "POST", body: data },
        );

        if (!result.ok) {
          throw new Error("Cloudinary từ chối ảnh (HTTP " + result.status + ").");
        }

        const uploaded: { secure_url?: string } = await result.json();
        if (!uploaded.secure_url) {
          throw new Error("Cloudinary không trả về đường dẫn ảnh.");
        }
        mediaUrl = uploaded.secure_url;
        setUploadedImage({ file, userId: user.uid, url: mediaUrl });
      }

      const saved = await fetch(apiUrl + "/posts", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ mediaUrl, caption: description }),
      });
      if (!saved.ok) {
        throw new Error("Không lưu được bài đăng (HTTP " + saved.status + "). Hãy thử lại.");
      }
      const post: Post = await saved.json();
      setPosts((current) => [post, ...current.filter((item) => item._id !== post._id)]);
      setUploadedImage(null);
      setCaption("");
      setFile(null);
      form.reset();
      setMessage("Đăng bài thành công!");
    } catch (error) {
      setMessage(
        error instanceof TypeError
          ? "Không kết nối được với backend hoặc Cloudinary. Hãy kiểm tra backend và mạng."
          : error instanceof Error
            ? error.message
            : "Không tải được ảnh.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!user) return null;

  return (
    <section>
      <h2>Tải ảnh bằng chứng</h2>
      <form className="upload-form" onSubmit={upload} aria-busy={busy}>
        <label htmlFor="evidence-image">Chọn ảnh</label>
        <input
          id="evidence-image"
          type="file"
          accept="image/*"
          disabled={busy}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <label htmlFor="evidence-caption">Chú thích ảnh</label>
        <textarea
          id="evidence-caption"
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          maxLength={500}
          disabled={busy}
          required
        />
        <button type="submit" disabled={busy || !file || !caption.trim()}>
          Tải ảnh lên
        </button>
      </form>
      <p role="status">{message}</p>
      {feedError && <p role="alert">{feedError}</p>}
      {posts.length > 0 && (
        <section aria-labelledby="evidence-posts-heading">
          <h2 id="evidence-posts-heading">Bài đăng</h2>
          {posts.map((post) => <EvidencePostCard key={post._id} post={post} />)}
        </section>
      )}
    </section>
  );
}
