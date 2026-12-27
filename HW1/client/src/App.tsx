import { useEffect, useState } from "react";
import Pusher from "pusher-js";
import { z } from "zod";
import Stories from "./Stories";
import PostCard from "./PostCard";
import SignIn from "./SignIn";
import UploadMedia, { type PendingPost } from "./UploadMedia";
const postSchema = z.object({
  _id: z.string(),
  caption: z.string(),
  mediaUrl: z.string().optional(),
  createdAt: z.string().optional(),
  mediaType: z.enum(["image", "video"]).optional(),
});

const feedSchema = z.object({ posts: z.array(postSchema) });
const savedPostSchema = z.object({ post: postSchema });

type Post = z.infer<typeof postSchema>;

function mergePosts(posts: Post[]) {
  return [...new Map(posts.map((post) => [post._id, post])).values()]
    .sort((left, right) =>
      (right.createdAt ?? "").localeCompare(left.createdAt ?? "") ||
      right._id.localeCompare(left._id),
    )
    .slice(0, 20);
}

export default function App() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [error, setError] = useState(false);
  const [feedVersion, setFeedVersion] = useState(0);
  const [pendingPost, setPendingPost] = useState<PendingPost | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        const response = await fetch("/api/v2/posts", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const feed = feedSchema.parse(await response.json());
        if (!controller.signal.aborted) {
          setPosts((current) => mergePosts([...(current ?? []), ...feed.posts]));
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(true);
        }
      }
    }

    void loadPosts();
    return () => controller.abort();
  }, [feedVersion]);

  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
    if (!key || !cluster) return;

    const pusher = new Pusher(key, { cluster, forceTLS: true });
    const channel = pusher.subscribe("hw1-feed");

    function receivePost(payload: unknown) {
      const post = postSchema.safeParse(payload);
      if (post.success) {
        setPosts((current) => mergePosts([...(current ?? []), post.data]));
      }
    }

    function refreshFeed() {
      setFeedVersion((version) => version + 1);
    }

    channel.bind("post-created", receivePost);
    channel.bind("pusher:subscription_succeeded", refreshFeed);

    return () => {
      channel.unbind("post-created", receivePost);
      channel.unbind("pusher:subscription_succeeded", refreshFeed);
      pusher.unsubscribe("hw1-feed");
      pusher.disconnect();
    };
  }, []);

  function handlePosted(response: unknown) {
    const { post } = savedPostSchema.parse(response);
    setPosts((current) => mergePosts([...(current ?? []), post]));
    setFeedVersion((version) => version + 1);
  }

  return (
    <main>
      <h1>Bảng tin</h1>
      <SignIn />
      <UploadMedia onPosted={handlePosted} onPending={setPendingPost} />
      <Stories />
      {pendingPost && (
        <article aria-label="Bài đăng tạm">
          {pendingPost.caption && <p>{pendingPost.caption}</p>}
          {pendingPost.mediaType === "image" ? (
            <img className="post-media" src={pendingPost.mediaUrl} alt="Ảnh xem trước" />
          ) : (
            <video className="post-media" src={pendingPost.mediaUrl} controls
              aria-label="Video xem trước" />
          )}
          <p role="status">{pendingPost.progress < 100 ? "Đang tải lên" : "Đang lưu bài"}</p>
          <progress aria-label="Tiến trình upload" value={pendingPost.progress} max={100} />
          {" "}{pendingPost.progress}%
        </article>
      )}
      {error && <p role="alert">Không tải được bài đăng.</p>}
      {!error && posts === null && <p role="status">Đang tải bài đăng…</p>}
      {!pendingPost && posts?.length === 0 && <p>Chưa có bài đăng.</p>}
  {posts?.map((post) => (
        <PostCard
          key={post._id}
          caption={post.caption}
          mediaUrl={post.mediaUrl}
          mediaType={post.mediaType}
        />
      ))}
    </main>
  );
}