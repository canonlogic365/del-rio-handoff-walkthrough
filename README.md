# Del Rio Handoff Walkthrough

A 3-minute, desktop-first interactive visual for walking SGT Del Rio through the workload handoff with Katelyn. Del Rio only has two actions: **Drop it** (Box 1) and **Check it** (Box 3).

This is a practice tool. It uses placeholders only and runs entirely in the browser. Nothing is sent anywhere.

## Open it

- **Live:** https://canonlogic365.github.io/del-rio-handoff-walkthrough/ (after GitHub Pages is enabled)
- **Offline:** download the folder and double-click `index.html`. No install, no build step.

## What is in it

1. **The Split:** In-Person Ops (Del Rio) vs. Remote Admin (Katelyn).
2. **The 4-Box Pipeline:** `01_Drop_From_DelRio`, `02_Katelyn_Working`, `03_Ready_For_DelRio_Check`, `04_Submitted_Archive`. Click a box for details, or press **Simulate a Packet Moving Through All 4 Boxes**.
3. **The 4 Workflows:** LI / LE and Drivers Training packets (AR 600-55 Appendix L checklist, LI / LE prerequisites, DA Form 348 and DA Form 7931 previews, official download links), Ops Section tasking memos (AR 25-50 Change 007 format, copyable placeholder template, format quick rules), Soldier packets and IPPS-A STP outreach (checklist, IPPS-A STP pull steps, copyable message), and New Program Drop (local demo form).
4. **OPSEC / CUI boundary and the Monday 1-Item Test**, plus an **Official Forms & CAC Boundary** strip.

Official form PDFs are linked from the Army Publishing Directorate (armypubs.army.mil) and are not stored in this repo. `templates/SOURCES.md` lists every source. DA forms are XFA PDFs and need Adobe Acrobat Reader.

## Built-in help

- **Guided Tour:** starts automatically on first visit. Launch it any time with **Start Guided Tour**. Keys: Right arrow (next), Left arrow (back), Esc (skip).
- **First-click popups:** the first time you click anything interactive, a short explainer shows **What this does** and **Try using it for**. Press **Got it** and it will not show again.
- **First-Click Help: ON / OFF** toggles the popups.
- **Reset for Monday Demo** clears the tour, the seen popups, and the demo queue, so you can test tonight and reset right before showing it.

## OPSEC / CUI

- Real Soldier data, STPs, GEARS screenshots, movement dates, vehicle counts, and unit taskings stay **inside Army 365 / AVD**.
- This repo contains placeholders only (for example `[SOLDIER_NAME]`, `[REQUESTING_UNIT]`, `[VEHICLE_TYPE]`, `[DATES]`).
- Do not type real names or mission details into the demo form.
- Progress is saved only in your own browser (localStorage).

## Files

- `index.html`, `styles.css`, `app.js`: the whole app
- `.github/workflows/pages.yml`: deploys the folder to GitHub Pages on every push to `main`

## Enable GitHub Pages

Repo **Settings > Pages > Build and deployment > Source: GitHub Actions**. The workflow then publishes the site.
