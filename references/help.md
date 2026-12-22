# First steps with website-legal-check-de

What you can do with it: have Claude check a public website against core German and EU legal duties (imprint, privacy policy, cookies and consent, prices, order, cancellation and withdrawal buttons, accessibility and more) and get reports with the evidence for every gap and the steps to fix it. It is a technical check, not legal advice. Not included: design, search engines and marketing; the skill website-general-check checks those.

Step by step:
1. Open a chat in Claude Code, in the folder where the reports should be saved.
2. Type the line that fits. Replace the address with your own.
   - Normal check, subpages included: `/website-legal-check-de www.example.com`
   - The same for a shop or a subdomain: `/website-legal-check-de https://shop.example.com`
   - Larger sample, at most 200 further pages: `/website-legal-check-de www.example.com with 40 subpages`
   - Only the sample, without going through the sitemap: `/website-legal-check-de www.example.com without the deep check`
   - Several websites at once: `/website-legal-check-de site-a.com; site-b.com`
3. Answer the questions, most of them with Y or N. "Abbruch" (or "Cancel") ends the skill at any question. In this order:
   - language of the questions, once a quarter whether to update the skill or its legal sources (only if there is something new), language of the documents (German, English or another language), and whether to reuse an earlier scan of the same website if there is one
   - short report and long report as PDF, and whether to show the time of the check
   - with the long report: whether the website was built with AI (yes, no or unknown; with unknown the detected system decides). If so, the long report gets a prompt for AI coding agents, on request also as a text file
   - whether to delete the cached images afterwards; with the long report also before/after images of the findings
   - special wishes, if you have any
4. Wait while Claude works. It loads the website like a first-time visitor who has not agreed to anything: the start page, all pages linked in header, footer and navigation, the legal pages and up to 20 further pages. The legal pages are imprint, privacy, terms, withdrawal, dispute resolution, accessibility (at most two per type, always checked). Missing page types (shop, cart, checkout, account, contact, blog) are added from the sitemap.
5. Confirm once, after the scan, what the website offers, for whom, and which assumptions apply (for example an online shop with shipping), or type a correction.
6. Open the links in the answer. The short report has one line per finding, sorted by priority. The long report also shows the evidence and the steps to fix each finding. Raw data and evidence are in the subfolder `daten/`. At the end Claude asks whether to send the files to the chat as well, for example for a smartphone.

You can also leave out the command and just write, for example, "check the website www.example.com for its imprint and cookies". The skill then starts by itself.

Details: all rules are in `SKILL.md`, an overview in German is in `README.md`.
