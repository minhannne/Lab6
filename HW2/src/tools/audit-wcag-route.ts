import { AxeBuilder } from "@axe-core/playwright";
import { chromium, type Page } from "playwright";
export async function auditPage(page: Page) {
  const accessibilityTree = await page.locator("body").ariaSnapshot({
    timeout: 5_000,
  });

  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();

  return {
    accessibilityTree,
    violations: violations.map(({ id, impact, help, nodes }) => ({
      id,
      impact,
      description: help,
      targets: nodes.map((node) => node.target),
    })),
  };
}
export async function auditRoute(route: string) {
  const base = new URL("http://127.0.0.1:4173");
  const url = new URL(route, base);

  if (!route.startsWith("/") || url.origin !== base.origin) {
    throw new Error("Use a local route such as / or /about.");
  }

  const browser = await chromium.launch();

  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const response = await page.goto(url.href, {
      waitUntil: "domcontentloaded",
      timeout: 10_000,
    });

    if (!response?.ok()) {
      throw new Error(`Page returned HTTP ${response?.status() ?? "unknown"}.`);
    }

    return await auditPage(page);
  } finally {
    await browser.close();
  }
}