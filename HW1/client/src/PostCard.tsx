import { useState } from "react";

type PostCardProps = {
  caption: string;
  mediaUrl?: string;
  mediaType?: "image" | "video";
};

export default function PostCard({ caption, mediaUrl, mediaType }: PostCardProps) {
  const [liked, setLiked] = useState(false);

  return (
    <article>
      {caption && <p>{caption}</p>}
      {mediaUrl && mediaType === "image" && (
        <img className="post-media" src={mediaUrl} alt="Ảnh đính kèm bài đăng" loading="lazy" />
      )}
      {mediaUrl && mediaType === "video" && (
        <video className="post-media" src={mediaUrl} controls preload="metadata"
          aria-label="Video đính kèm bài đăng" />
      )}
      <button
        type="button"
        aria-pressed={liked}
        onClick={() => setLiked((current) => !current)}
      >
        Thích <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
      </button>
    </article>
  );
}