# Written content

## 40 Days with Jesus

`src/data/lent.ts` has one entry for every date from Ash Wednesday to Easter: 40 days, six Sundays and Easter itself. Sundays
have a `name`, so they sit outside the count. `src/lib/easter.ts` works out the date of Easter, so the plan returns each year.
Finished days are saved per year (`lent-2027`).

## Daily devotionals

`src/data/devotionals/01.json` to `12.json` hold 366 readings, adapted in modern English from C. H. Spurgeon's *Morning by
Morning*. The words were adapted from the 1865 New York edition scanned at https://archive.org/details/morningbymornin00spur.
The verse always comes from the app's own Bible. Today's reading is free, and earlier days come with Plus.

## Reading plans

`src/data/plans.ts` and `src/data/morePlans.ts`. Each plan has a `group`, which sets the chip it appears under in the Library.
Plans in "Hard days" show the 988 help line.
