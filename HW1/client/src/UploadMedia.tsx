import { useState, type FormEvent } from "react";
import { z } from "zod";
import { auth } from "./firebase";

const allowedTypes = [
  "image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm",
];

const fileSchema = z.instanceof(File).refine(
  (file) =>
    file.size > 0 &&
    file.size <= 20 * 1024 * 1024 &&
    allowedTypes.includes(file.type),
);

const signingSchema = z.object({
  uploadUrl: z.string().url(),
  apiKey: z.string(),
  signature: z.string(),
  params: z.object({
    timestamp: z.number(),
    public_id: z.string(),
    overwrite: z.boolean(),
    allowed_formats: z.string(),
  }),
});

const uploadedMediaSchema = z.object({
  secure_url: z.string().url(),
  public_id: z.string(),
  resource_type: z.enum(["image", "video"]),
  version: z.number(),
  signature: z.string(),
});

function uploadToCloudinary(
  signed: z.infer<typeof signingSchema>,
  file: File,
  onProgress: (value: number) => void,
) {
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signed.apiKey);
  body.append("signature", signed.signature);

  for (const [name, value] of Object.entries(signed.params)) {
    body.append(name, String(value));
  }

  return new Promise<z.infer<typeof uploadedMediaSchema>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", signed.uploadUrl);
    xhr.responseType = "json";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      const uploaded = uploadedMediaSchema.safeParse(xhr.response);
      if (xhr.status >= 200 && xhr.status < 300 && uploaded.success) {
        resolve(uploaded.data);
      } else {
        reject(new Error(`Cloudinary trả về HTTP ${xhr.status}.`));
      }
    };

    xhr.onerror = () => reject(new Error("Mất kết nối khi upload."));
    xhr.send(body);
  });
}

export type PendingPost = {
  caption: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  progress: number;
};

type UploadMediaProps = {
  onPosted: (response: unknown) => void;
  onPending: (post: PendingPost | null) => void;
};

export default function UploadMedia({ onPosted, onPending }: UploadMediaProps) {
  const [busy, setBusy] = useState(false);
  const [mediaUrl, setMediaUrl] = useState("");
  const [error, setError] = useState("");

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMediaUrl("");

    const user = auth.currentUser;
    if (!user) {
      setError("Bạn hãy đăng nhập trước khi upload.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const caption = z.string().trim().max(500).safeParse(form.get("caption"));
    if (!caption.success) {
      setError("Chú thích tối đa 500 ký tự.");
      return;
    }

    const file = fileSchema.safeParse(form.get("media"));
    if (!file.success) {
      setError("Chọn ảnh JPG, PNG, WebP hoặc video MP4, WebM tối đa 20 MB.");
      return;
    }

    const captionText = caption.data;
    const previewUrl = URL.createObjectURL(file.data);
    const mediaType = file.data.type.startsWith("video/") ? "video" : "image";

    function updatePending(progress: number) {
      onPending({
        caption: captionText,
        mediaUrl: previewUrl,
        mediaType,
        progress,
      });
    }

    updatePending(0);
    setBusy(true);
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/v2/media/sign", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error(`API ký upload trả về HTTP ${response.status}.`);
      }

      const signed = signingSchema.parse(await response.json());
      const uploaded = await uploadToCloudinary(signed, file.data, updatePending);
      const saved = await fetch("/api/v2/posts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          caption: captionText,
          publicId: uploaded.public_id,
          mediaType: uploaded.resource_type,
        }),
      });

      if (!saved.ok) {
        throw new Error(`Đã upload file nhưng chưa lưu được bài (HTTP ${saved.status}).`);
      }

      setMediaUrl(uploaded.secure_url);
      onPosted(await saved.json());
    } catch (error) {
      setError(error instanceof Error ? error.message : "Upload thất bại.");
    } finally {
      onPending(null);
      URL.revokeObjectURL(previewUrl);
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="upload-heading">
      <h2 id="upload-heading">Tải ảnh hoặc video</h2>
      <form onSubmit={handleUpload}>
        <p>
          <label htmlFor="caption">Chú thích</label><br />
          <textarea id="caption" name="caption" maxLength={500} disabled={busy} />
        </p>
        <label htmlFor="media">Chọn file</label>{" "}
        <input
          id="media"
          name="media"
          type="file"
          accept={allowedTypes.join(",")}
          disabled={busy}
          required
        />
        <button type="submit" disabled={busy}>Tải lên</button>
      </form>

      {mediaUrl && <p role="status">Đã đăng bài. <a href={mediaUrl}>Mở file</a></p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}