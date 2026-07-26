# Interview Talking Points — Wanderland Organizer Contact Form Recovery

Conversational notes for technical interviews (Senior Engineer / Solution Architect level).

---

### "Tell me about this project."

"I was brought in to do a responsive-design pass on a marketing site for a Thai event company — the site's built with Next.js and deployed as a fully static export to GitHub Pages. While I was working through it, I found that the contact form — their only lead-capture channel — was failing on every single submission in production. Nothing in the build pipeline flagged it; it only failed at runtime. So the project expanded from 'make this responsive' into 'find out why this is broken and fix it without breaking anything else.' I ended up tracing it to a fundamental incompatibility between static export and API routes, designing a fix, and implementing it as a standalone Cloudflare Worker."

---

### "What was the biggest challenge?"

"Honestly, it wasn't the code — it was that the bug was invisible to every normal check. The build succeeded. Lint was clean. TypeScript was happy. `next build` even printed the API route in its route table like everything was fine. I had to actually go into the generated build output and look for the `api` folder myself to prove it wasn't there. That's the real lesson: some bugs live in the gap between two pieces of configuration, and no single tool checks that gap for you. You have to go verify the actual artifact, not just the source.

The second challenge was architectural, not technical: I had to fix this *without* migrating off GitHub Pages, because that wasn't in scope and would have been a much bigger, riskier change than the business needed right then. So the harder problem was picking the smallest fix that actually solved the real problem."

---

### "Why did you choose this architecture?"

"I laid out six real options before picking anything — a small dedicated Node server, Cloudflare Pages Functions, migrating the whole site to Vercel, a third-party form service like Formspree, calling the Apps Script backend directly from the browser, and a standalone Cloudflare Worker. I scored them on cost, how much of the existing — already correct — backend logic I could reuse, and blast radius: if this thing breaks, what else breaks with it?

The Worker won because it's the narrowest possible change. It's one new file, deployed completely independently of the main site. The frontend only knows about it through one environment variable. If I need to roll it back, I revert one line and redeploy the static site the normal way — no DNS, no coordinated cutover. I actually designed the rollback story *before* I wrote the implementation, which I think is the right order to do it in.

I also want to be clear I didn't treat this as the final answer forever — I recommended it as the right short-term fix, and separately scoped a full platform migration as the better long-term answer, once there's appetite for a bigger change."

---

### "How did you validate quality?"

"Three layers, and I tried not to let any of them just take the others' word for it.

First, static checks — TypeScript and ESLint as hard gates on both the site and the Worker, which I set up as two genuinely separate projects with their own configs, so one couldn't silently break the other.

Second, integration testing. I wrote a small mock HTTP server that could simulate the real backend succeeding, failing, or hanging for twelve seconds, and I pointed the Worker at it locally. That's how I confirmed the eight-second timeout actually aborts at eight seconds and not twelve, and that a duplicate submission really does only forward once.

Third, real end-to-end testing with Playwright — actually driving a browser through the form, not just hitting the API directly. Eight scenarios: success, validation errors, webhook failures, timeouts, network failures, duplicate submits, spam, misconfiguration.

There's a detail I'm honestly proud of here: my first Playwright run showed six out of seven tests failing, and it turned out the bug was in my test script, not the app — I was checking element visibility without properly waiting for it. I didn't just quietly fix it and move on; I wrote down what happened, because a test suite you can't trust is worse than no test suite."

---

### "How did you handle deployment risks?"

"Two ways. First, architecturally — the Worker's rollback never touches DNS, because it was never coupled to the main site's hosting in the first place. Worker-only rollback is a version revert that takes effect in seconds; frontend rollback is a normal git revert through the exact same CI pipeline that already exists.

Second, honestly — I didn't have live Cloudflare account credentials in this engagement. I checked directly rather than assume, confirmed I genuinely couldn't authenticate, and instead of faking a deployment or quietly glossing over it, I said so plainly and handed off exact, numbered deployment steps in a runbook. I'd rather report 'ready, not yet deployed' accurately than report 'done' when it wasn't."

---

### "What would you improve in version 2?"

"A few concrete things. Rate limiting is currently a Cloudflare dashboard configuration I couldn't set up without real account access — that needs to happen at deploy time. The spam protection right now is a honeypot field, which stops simple bots but not a sophisticated one that actually renders the page — Cloudflare Turnstile would close that gap, and I deliberately didn't add it without approval since it's a new third-party dependency.

I'd also formalize the Playwright suite as a committed, CI-runnable test script instead of the ad hoc scripts I used during development — right now there's no `npm test` in the repo, and there should be.

And longer-term, I'd revisit the whole static-export constraint. It made sense to work within it for this fix, but a full move to a platform with native server support would remove this entire category of problem permanently, plus unlock real image optimization the site can't have today."
