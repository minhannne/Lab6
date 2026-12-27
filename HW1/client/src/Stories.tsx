import { useState } from "react";

const stories = [
  { id: "overview", title: "Tổng quan", text: "Tóm tắt sự việc." },
  { id: "timeline", title: "Dòng thời gian", text: "Các mốc theo thứ tự." },
  { id: "media", title: "Tư liệu", text: "Ảnh và video liên quan." },
];

export default function Stories() {
  const [index, setIndex] = useState(0);
  const story = stories[index];

  function move(offset: number) {
    setIndex((current) => (current + offset + stories.length) % stories.length);
  }

  return (
    <section aria-labelledby="stories-heading">
      <h2 id="stories-heading">Stories</h2>

      <div aria-live="polite" aria-atomic="true">
        <p>Story {index + 1} / {stories.length}</p>
        <h3>{story.title}</h3>
        <p>{story.text}</p>
      </div>

      <button type="button" onClick={() => move(-1)}>
        Story trước
      </button>
      <button type="button" onClick={() => move(1)}>
        Story tiếp theo
      </button>
    </section>
  );
}