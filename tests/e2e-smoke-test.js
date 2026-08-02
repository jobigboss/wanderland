/* Smoke/E2E test for the static export in ./out.
 *
 * Usage:
 *   npm run build            # produce ./out
 *   npx playwright install chromium
 *   node tests/e2e-smoke-test.js ./out
 *
 * Checks all 11 routes for load errors, console errors, page errors, and
 * broken images, then exercises contact-form validation, the sticky header
 * scroll state, the mobile menu, and the blog carousel. Prints a JSON report.
 *
 * It starts a tiny static server + drives Playwright in a single process
 * (self-contained; no separate dev server needed). Requires `playwright-core`
 * (a transitive dep of `playwright`) and a Chromium download. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

const ROOT = process.argv[2];
const PORT = 4173;
const BASE = `http://localhost:${PORT}`;

const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".woff": "font/woff", ".ico": "image/x-icon", ".txt": "text/plain",
};

function serveFile(filePath, res) {
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent(req.url.split("?")[0]);
      let filePath = path.join(ROOT, urlPath);
      if (urlPath.endsWith("/")) filePath = path.join(filePath, "index.html");
      fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
          const htmlPath = filePath + ".html";
          fs.stat(htmlPath, (err2, stat2) => {
            if (!err2 && stat2.isFile()) serveFile(htmlPath, res);
            else { res.writeHead(404); res.end("Not found: " + urlPath); }
          });
          return;
        }
        serveFile(filePath, res);
      });
    });
    server.listen(PORT, () => resolve(server));
  });
}

const PAGES = [
  "/",
  "/about",
  "/service-end-to-end",
  "/services/event-organizer",
  "/services/event-technology",
  "/services/creative-production",
  "/articles/event-organizer-full-service",
  "/articles/seminar-conference-planning",
  "/articles/exhibition-booth-design",
  "/articles/online-registration-qr-checkin",
  "/articles/event-photo-video-content",
];

const results = { pages: [] };

async function testPage(browser, urlPath) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("requestfailed", (req) => {
    failedRequests.push(`FAILED ${req.method()} ${req.url()} — ${req.failure()?.errorText}`);
  });
  page.on("response", (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  let navError = null;
  try {
    await page.goto(BASE + urlPath, { waitUntil: "networkidle", timeout: 15000 });
  } catch (e) { navError = e.message; }

  const title = navError ? null : await page.title().catch(() => null);
  const h1Count = navError ? null : await page.locator("h1").count().catch(() => null);
  const imgCount = navError ? null : await page.locator("img").count().catch(() => null);
  // count images that failed to decode (naturalWidth 0)
  const brokenImgs = navError ? null : await page.evaluate(() =>
    Array.from(document.querySelectorAll("img"))
      .filter((im) => im.complete && im.naturalWidth === 0)
      .map((im) => im.currentSrc || im.src)
  ).catch(() => []);

  await page.close();
  results.pages.push({
    urlPath, navError, title, h1Count, imgCount, brokenImgs,
    consoleErrors, pageErrors, failedRequests,
  });
}

async function testContactFormValidation(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const consoleErrors = [];
  page.on("console", (msg) => { if (msg.type() === "error") consoleErrors.push(msg.text()); });
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 15000 });
  await page.locator("#contact").scrollIntoViewIfNeeded();

  const submitBtn = page.locator('#contact button[type="submit"]');
  await submitBtn.click();
  await page.waitForTimeout(300);
  const nameError = await page.locator("#contact-name-error").count();
  const phoneError = await page.locator("#contact-phone-error").count();
  const emailError = await page.locator("#contact-email-error").count();
  const msgError = await page.locator("#contact-msg-error").count();

  await page.fill("#contact-name", "ทดสอบ ระบบ");
  await page.fill("#contact-phone", "0812345678");
  await page.fill("#contact-email", "not-an-email");
  await page.fill("#contact-msg", "ทดสอบระบบฟอร์มติดต่อ");
  await submitBtn.click();
  await page.waitForTimeout(300);
  const badEmailError = await page.locator("#contact-email-error").count();

  await page.close();
  results.contactForm = {
    emptySubmitShowsErrors: nameError > 0 && phoneError > 0 && emailError > 0 && msgError > 0,
    invalidEmailShowsError: badEmailError > 0,
    consoleErrors,
  };
}

async function testHeaderAndNav(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 15000 });
  const before = await page.locator("header").getAttribute("class");
  await page.evaluate(() => window.scrollTo(0, 800));
  await page.waitForTimeout(250);
  const after = await page.locator("header").getAttribute("class");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  const menuBtn = page.locator('button[aria-label*="เมนู"]');
  const menuBtnCount = await menuBtn.count();
  let menuOpens = false;
  if (menuBtnCount > 0) {
    await menuBtn.first().click();
    await page.waitForTimeout(300);
    menuOpens = (await page.locator('nav a:has-text("Contact")').count()) > 0;
  }
  await page.close();
  results.header = {
    scrollStateChanged: before !== after,
    mobileMenuButtonFound: menuBtnCount > 0,
    mobileMenuOpens: menuOpens,
  };
}

async function testBlogCarousel(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 15000 });
  await page.locator("#blog").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const cardCount = await page.locator("#blog a[href^='/articles/']").count();
  const trackBefore = await page.evaluate(() => {
    const t = document.querySelector("#blog .overflow-x-auto");
    return t ? t.scrollLeft : null;
  });
  await page.locator('#blog button[aria-label="ถัดไป"]').click();
  await page.waitForTimeout(700);
  const trackAfter = await page.evaluate(() => {
    const t = document.querySelector("#blog .overflow-x-auto");
    return t ? t.scrollLeft : null;
  });
  await page.close();
  results.blogCarousel = {
    cardCount,
    scrollMoved: trackBefore !== null && trackAfter !== null && trackAfter > trackBefore,
  };
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    for (const p of PAGES) await testPage(browser, p);
    await testContactFormValidation(browser);
    await testHeaderAndNav(browser);
    await testBlogCarousel(browser);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(JSON.stringify(results, null, 2));
})();
