import { useState } from "react";
import type { Post } from "../types/post";

export function EvidencePostCard({ post }: { post: Post }) {
  const [verified, setVerified] = useState(false);

  return (
    <article className="evidence-card">
      <header>
        <h3>{post.username}</h3>
        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleDateString("vi-VN")}
        </time>
      </header>
      <img src={post.mediaUrl} alt={post.caption} loading="lazy" />
      <p>{post.caption}</p>
      <button
        type="button"
        lang="en"
        aria-pressed={verified}
        onClick={() => setVerified((current) => !current)}
      >
        Verify Evidence
      </button>
      <span role="status" lang="en">{verified ? "Evidence Verified" : ""}</span>
    </article>
  );
}
