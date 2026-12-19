---
version: 1
slug: "mobile-src-app"
primary_target: "mobile/src/app"
related_targets: []
---

# Surface: BioSync mobile app (all screens)

Mode: Operate. Platform: adaptive (iOS HIG on iPhone, Material 3 on Android).

## Scope
Tabs: Today · Cabinet · Insights · Reorder · Profile. Pushed: Supplement detail, Settings, Reminders, Rule settings, Account. Sheets: Sign in / Create account, Add supplement, Paywall, Scanner. First run: Onboarding (welcome, reminders permission, optional sign in).
The old Alerts tab becomes the Reminders screen (Today header bell and Settings). Profile is the account home: signed-out state invites sign in; signed-in shows name, sync status, stats.

## Direction contract
THESIS: The day's doses are set by the light they belong to. Refuses the category default of a dark dashboard with neon accent and stat tiles.
OWN-WORLD: Neutral system grounds (light: #F6F7F9 / #FFFFFF cards; dark: #0E1020 / #181B2E). Three block skies: Morning #FFE2C2, Afternoon #D7E8F4, Pre-bed #22264F (dark text on the first two, light on the last). Ink #14161F. One reserved signal colour, ember #E8552D, marks only the current block and its primary action. Every supplement keeps one stable colour code (a 4pt bar) on every screen. Native controls, SF / Roboto, tabular figures.
STORY: Open the app, see which block is now and what is left in it, log it in one tap, glance at what runs out soon; depth (inventory, interactions, thresholds) one push away.
FIRST VIEWPORT: Today. Large title on the current block's sky, thin dashed sun-path arc with three block markers and the sun dot at now, a three-figure summary row (doses today, streak, running low). Below, the current block as a grouped list with check, colour code, name, instruction and days-left right-aligned, then the primary "Log remaining N" button in the block's grouped card. Later blocks collapse to one row each.
FORM: Daylight Almanac, candidate 6 of 7 on the ordered list; seed:18e66ab6be6453f9. Raises: stable per-supplement colour code (Factory catalog), reserved colour for the active block only (orienteering), current block owns the first screen (vertical feed), destructive actions isolated (dev console), scale contrast in figures (type specimen), right-aligned tabular times (j-card).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
