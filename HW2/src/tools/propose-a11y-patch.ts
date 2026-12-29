import { createTwoFilesPatch } from "diff";

export function proposeButtonNamePatch(
  file: string,
  source: string,
  buttonId: string,
  label: string,
): string {
  const safePath = file
    .split("/")
    .every((part) => /^[a-z0-9_-][a-z0-9_.-]*$/i.test(part));

  if (!safePath || !file.endsWith(".html")) {
    throw new Error("Use a relative HTML file path.");
  }

  if (!/^[a-z][a-z0-9_-]*$/i.test(buttonId) || !label.trim()) {
    throw new Error("Provide a valid button ID and a non-empty label.");
  }

  const target = `<button id="${buttonId}"></button>`;
  const parts = source.split(target);

  if (parts.length !== 2) {
    throw new Error("Expected exactly one matching empty button.");
  }

  const escapedLabel = label
    .trim()
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  const updated = `${parts[0]}<button id="${buttonId}" aria-label="${escapedLabel}"></button>${parts[1]}`;

  return createTwoFilesPatch(`a/${file}`, `b/${file}`, source, updated);
}