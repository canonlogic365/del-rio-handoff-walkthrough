# Admin Handoff: Army 365 Teams Workspace Mockup

A training mockup of the all-in-one Microsoft Teams workspace Katelyn (SGT Wilcoxson) and SGT Del Rio can build in Army 365: one private channel with **Posts**, **Files**, and **Packet Tracker** tabs, plus a **Monday Setup Guide** that shows how to build it in 5 minutes.

Dummy data only. Runs entirely in the browser. Nothing is uploaded or sent anywhere. Real packets and Soldier data stay inside Army 365.

## Open it

- **Live:** https://canonlogic365.github.io/del-rio-handoff-walkthrough/
- **Offline:** download the folder and open `index.html`. No install, no build step.

## What is in it

- **Teams layout:** app rail (Activity, Chat, Teams, Planner, OneDrive), team **88M Ops & Admin Hub**, private channel **Admin Handoff (Katelyn & Del Rio)**.
- **Live status strip:** KPI pills (Box 1 Waiting, Box 2 Working, Box 3 Ready for Del Rio, Completed Today) and a rolling Completed Projects ticker. Hover to pause. **View All Completed** lists everything archived.
- **+ Form / Packet Intake:** drops a dummy packet into `01_Drop_From_DelRio`, posts a handoff card, adds a tracker card, and updates the strip.
- **Posts:** handoff cards with one-click actions and a quick-reply composer.
- **Files:** the 4 numbered folders with breadcrumbs. **Move to Next Box** walks a packet from Box 1 to Box 4.
- **Packet Tracker:** board and table views of the same 4 boxes, with a Completed Projects summary.
- **Monday Setup Guide:** 5 click-by-click steps with saved checkboxes and a **Copy Ground Rules Post** button.
- **Role switcher:** SGT Del Rio (2 actions) or SGT Wilcoxson (remote admin) highlights whose action is whose.
- **Start Guided Walkthrough:** 5 steps that switch tabs and spotlight the control. Each step has a play button.

The 4 boxes: `01_Drop_From_DelRio`, `02_Katelyn_Working`, `03_Ready_For_DelRio_Check`, `04_Submitted_Archive`.

## Files

- `index.html`, `styles.css`, `app.js`: the whole app
- `.github/workflows/pages.yml`: deploys the folder to GitHub Pages on every push to `main`

Demo packets live in memory only and reset on reload. Only the Monday guide checkboxes are saved (localStorage).
