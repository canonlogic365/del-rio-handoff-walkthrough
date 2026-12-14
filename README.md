# Admin Handoff: Interactive Teams Walkthrough

A practice copy of the **Admin Handoff** channel in Microsoft Teams (new Teams layout). SGT Del Rio can click through it before Monday and already know the workflow. Katelyn can switch to the admin view.

**Live:** https://canonlogic365.github.io/del-rio-handoff-walkthrough/

Synthetic dummy data only. No real names, units, forms, or Soldier data. Runs entirely in the browser. No trackers, no external scripts, nothing is uploaded or sent anywhere.

## What it shows

- **Teams layout:** left app rail, Chat panel (filters, Copilot, Quick views, Drafts, Favorites, Chats, Teams and channels), team **Admin Handoff**, channel **Admin Handoff**.
- **Tabs:** Posts, Shared, Notes, Packet Tracker, and a + icon, with Meet now and ... on the right.
- **Posts:** an earlier post with a Lists card, then the pinned post **How This Channel Works** with the 6 ground-rule lines, reply box, reaction bar on hover, and a Post in channel button.
- **Shared:** 4 color-coded folders. Click a folder, Upload a file, or use ... (More actions), Move to, pick folder, Move here.
  - Red: Drop_From_DelRio (Box 1, urgent)
  - Yellow: Katelyn_work-in-progress (Box 2)
  - Green: Ready_For_DelRio_Check (Box 3)
  - Blue: Submitted_Archive (Box 4)
- **Notes:** an embedded OneNote page (optional shared scratchpad).
- **Packet Tracker (Microsoft Lists):** columns Title, Packet Type, Box, Due Date, Notes, grouped by Box with live counts such as "Box : 3 Ready for Check (1)". Change an item's Box and it moves under the new heading.

## The walkthrough

- **Start walkthrough** is the big button on the first screen. The camera zooms in on each control, dims everything else, and lets you click the real-looking control to continue (or press Next).
- **SGT Del Rio: your 2 jobs** (7 steps): find the channel, read the pinned post, Job 1 drop a file in the red Box 1 folder, Job 2 check the green Box 3 group in Packet Tracker.
- **Katelyn (remote admin)** (9 steps): move a file with ... > Move to > folder > Move here, then change Box in the tracker.
- Works on phone (390px wide) and desktop. The tour card sits at the bottom and never covers the highlighted control.

## Honest notes

- In real Teams the folders and the tracker are updated separately. Moving a file does not change the tracker. There is no auto-sync unless a Power Automate flow is added later (optional).
- Demo data lives in memory only and resets on reload.

## Files

- `index.html`, `styles.css`, `app.js`: the whole app. No build step. Open `index.html` to run offline.
- `.github/workflows/pages.yml`: deploys the folder to GitHub Pages on every push to `main`.
