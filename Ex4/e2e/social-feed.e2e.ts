import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test("đăng nhập và đăng bài lên bảng tin", async ({ page }) => {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;

  if (!email || !password) {
    throw new Error("Cần đặt E2E_EMAIL và E2E_PASSWORD.");
  }

  const post = `E2E test ${randomUUID()}`;

  await page.goto("/");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();

  const login = page.getByRole("dialog", { name: "Đăng nhập" });
  await login.getByRole("textbox", { name: "Email" }).fill(email);

  const passwordField = login.getByLabel("Mật khẩu");
  await passwordField.fill(password);
  await passwordField.press("Enter");

  await expect(page.getByRole("heading", { name: "Bảng tin" })).toBeVisible({
    timeout: 15_000,
  });

  await page.getByRole("textbox", { name: "Nội dung" }).fill(post);
  await page.getByRole("button", { name: "Đăng bài", exact: true }).click();

  await expect(page.getByText(post, { exact: true })).toBeVisible();
});