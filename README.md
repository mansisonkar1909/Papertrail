# PaperTrail order tracker

## Run
You need Git and Node.js 20 or newer.

Clone the project:

```
git clone https://github.com/mansisonkar1909/Papertrail.git
cd Papertrail
```

Then run these three commands:

```
npm ci
npm test
npm run dev
```

`npm ci` installs the packages, creates the database and loads the sample data.

Open http://localhost:3000 for the operations team, or http://localhost:3000/status for customers.

## Choices where things were unclear
- Public holidays are ignored.
- Orders on hold can still be late or at risk.
- "Needed by" affects the top 10, not the late/at-risk label.
- Emails are trimmed and lowercased.
- PT-1007 and PT-1008 may be duplicates; both are kept.
- PT-1009 has no hold reason; new holds require one.
- Stage dates use the fixed "today" (11 January 2027).
- History records the real date and time.
- The customer page hides hold reasons and staff names, and shows no expected date for late or held orders.

## Part 2
The top 10 sorts undelivered orders by the earlier of our due date and the customer's needed-by date. Ties go to orders not on hold, then those closest to delivery. This puts the most urgent promises first.

It picks badly when late orders are waiting on an authority: they fill the list while an order we could still save is left out.

Before building more I would ask: which stages can your team act on, and which is worse, missing our target or the customer's date?

## New tool: Prisma
I learned it by reading this project's schema, seed script and update route, and by viewing the data in Prisma Studio. One thing that confused me was that the VS Code extension applied Prisma 7 rules to this Prisma 6 project and showed an error on the database URL.

## How I used AI
Claude planned the app, wrote the first version of the code, tests and README, suggested later changes. 
My part:
- I installed and ran the project, and fixed setup problems with Claude's help.
- I checked the order moves, history, customer page and top 10 in the app.
- I applied the later changes: readable stage names, a clearer on-hold message and a top 10 test.
- I went through the code to understand how the rules and updates work.

One thing it got wrong: it left out a type declaration for CSS imports, which caused an editor error. I added `global.d.ts` to fix it.

## Unfinished and next
- There is no login. Operations pages need one to keep customers out.
- There is no rate limit on the customer page.
- There are no API or database tests; I would add these after login.
- The first version was committed in one go.

Time spent: about [number] hours.