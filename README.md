# PaperTrail order tracker

## Run (Node 20+)
    npm install   # also creates and seeds the database
    npm test
    npm run dev   # http://localhost:3000

## Choices where things were unclear
- Public holidays ignored. Late or at risk keeps counting while on hold.
- "Needed by" does not change late/at risk (the brief defines these by due date); it does affect the top 10.
- Emails are trimmed and lowercased. PT-1007 and PT-1008 may be duplicates; both kept.
- PT-1009 has no hold reason; kept, shown as "No reason recorded". New holds require one.
- Stage changes are dated with the fixed "today"; history uses the real time.

## Part 2 (rewrite in your own words, max 200)
Sorts open orders by the earlier of our due date and the customer's needed-by date; then orders not on hold; then those closest to delivery.
Bad case: very late orders waiting on an authority can fill the list while we can do nothing, pushing out an order we could still save.
I would ask: which stages can your team actually act on, and is breaking our target worse than missing the customer's date?

## New tool: Prisma
TODO: how you learned it, one thing that confused you.

## How I used AI
Claude planned the app and wrote the first version of the code, tests and this README.
TODO: what you checked, one thing it got wrong or you changed.

## Unfinished / next
No login, so names are unverified. No rate limit on the status page. No API or database tests.
TODO: time spent.
