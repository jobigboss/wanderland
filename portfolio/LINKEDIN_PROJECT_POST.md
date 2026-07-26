I want to write about a bug that taught me more than most features I've shipped.

**Background**

I was doing a responsive-design pass on a Next.js marketing site for a Thai event company — checking breakpoints, fixing a mobile navigation issue, the usual. Standard front-end work. But while I was tracing through the codebase I found something that stopped me: the contact form. The only lead-capture mechanism this business had. It was failing on every single submission in production.

Not "sometimes." Every time. And nothing in the pipeline was telling anyone. The build succeeded. Lint was clean. `next build` even listed the API route in its own output table like it was fine. The failure only showed up if you were an actual visitor, clicking submit, watching it say "something went wrong."

**The challenge**

Here's the part that made this interesting instead of just annoying: the site was deployed via `output: 'export'` — a fully static build, hosted on GitHub Pages. Static export can't run server-side API routes. There's no server. The route handler that was supposed to receive the form submission literally didn't exist in the deployed files. I confirmed this by running a fresh build and looking directly inside the output folder — no `api/` directory at all. Next.js just quietly drops what it can't statically export. No warning, no error, nothing in CI. It's a gap between two pieces of configuration that nothing checks for you.

That's the kind of bug I find genuinely fun to hunt down, because the fix isn't really about writing code — it's about deciding what to build *before* you write any.

**Architecture decisions**

I didn't want to migrate the whole site off GitHub Pages just to fix one broken endpoint. That felt like using a sledgehammer on a doorknob. So I laid out six real options — a small Node server, Cloudflare Pages Functions, a full move to Vercel, a direct third-party form service, calling the backend straight from the browser, and a standalone Cloudflare Worker — and actually compared them: cost, blast radius, how much of the already-correct backend logic I could reuse, what would break if it failed.

I went with the Worker. It's the smallest possible surface area: one new file, deployed completely independently of the main site, that does one job. If it breaks, the rest of the site doesn't even notice. If I need to roll it back, there's no DNS to touch — I just revert one line in the frontend.

Then I built it in stages instead of one big drop: a validated skeleton first, then the actual backend integration, then wiring it into the frontend, then production hardening (health checks, structured logging, a proper error taxonomy). Each stage got tested before I let myself move to the next one.

**What I learned**

The most useful moment wasn't a success — it was a failure I caused myself. Early in testing, my Playwright suite reported 6 out of 7 scenarios failing. My first instinct was "something's badly wrong with the Worker." It wasn't. It was a bug in *my test script* — I was checking if an element was visible without actually waiting for it to appear. The app was fine the whole time. I could have quietly fixed my test and moved on like nothing happened. Instead I wrote down exactly what went wrong and why, because that's the kind of thing that actually matters when someone else has to trust your test results later.

I also learned to be comfortable reporting a negative result instead of forcing a positive one. I spent time trying to compress some of the site's largest images and discovered the existing files were already better compressed than anything I could produce with the tools available. Every attempt made them bigger, not smaller. So I said that, plainly, instead of shipping something that looked like an improvement but wasn't.

**Where it stands**

The Worker is fully built, integration-tested against a mock backend, and end-to-end tested in a real browser across eight scenarios — success, timeouts, duplicate submissions, spam attempts, misconfiguration, all of it. A final audit across architecture, security, performance, accessibility, and deployment readiness came back with zero critical or high-severity issues.

It isn't live yet. I didn't have production Cloudflare credentials in this engagement, and rather than fake a deployment or quietly skip that detail, I wrote up the exact steps needed and handed them off. Some of the best engineering discipline I practiced on this project wasn't in the code at all — it was in being precise about what was actually done versus what was ready to be done.

If you've ever traced a "silent" production bug back to a single line of config, I'd love to hear about it.
