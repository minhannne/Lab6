import express from "express";
import cors from "cors";
import "dotenv/config";
import cloudinarySignRouter from "./routes/cloudinarySign";

import postsRouter from "./routes/posts";

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());
app.use(cloudinarySignRouter);
app.use(postsRouter);

app.get("/", (_req, res) => {
  res.send("Backend đang chạy!");
});

app.listen(port, () => {
  console.log(`Backend đang chạy tại http://localhost:${port}`);
});