# Nexus Education release checklist

## Functional verification

- [x] Dashboard and all 11 lesson routes load; lesson references and section anchors resolve.
- [x] Practice workbench route is distinct from lesson section anchors; browser back/forward was checked.
- [x] Lab 01 max insertion trace completed step by step; min-mode rebuild was observed.
- [x] Lab 02 stable-tie example loaded and extraction selected the same next item in all three representations.
- [x] Lab 03 trace generated with 99 recorded states; previous/next and play/pause controls were exercised.
- [x] Practice response, feedback, review marking, completion, and result review were exercised.
- [x] Mock exam submission confirmation, refresh restoration, hidden answers, and result view were exercised.
- [x] Test-only assessment history and active examination were cleared from the isolated QA profile; course progress was not reset.
- [x] Theme persistence and mobile navigation/Escape behavior were checked.
- [x] localStorage failure fallback is covered by automated tests.

## Responsive verification

- [x] Browser viewport simulation at 360, 390, 430, 768, 1024, 1440, and 1920 CSS pixels.
- [x] No document-level horizontal overflow was observed at those widths for the inspected dashboard, labs, practice, and exam screens.
- [x] Priority Queue ordering selector fit was corrected for narrow screens; wide tables/arrays retain local horizontal scrolling.
- [ ] Physical phones/tablets and orientation changes were not tested.

## Accessibility verification

- [x] Accessible names and states checked in the browser accessibility tree for navigation, lab tabs, controls, form questions, and exam state.
- [x] Mobile navigation open/close and Escape-key return focus checked.
- [x] Focus is moved to the main content after route changes by the existing application.
- [ ] Full screen-reader, keyboard-only end-to-end, automated contrast, and WCAG conformance audits were not performed.

## Automated tests and code checks

- Baseline before changes: 42 tests passed, 0 failed.
- Final: 47 tests passed, 0 failed (includes the final read-allowed/write-denied theme fallback regression).
- JavaScript syntax: `node --check` passed for progress, navigation, and lesson renderer.
- `git diff --check`: passed. Git emitted only line-ending normalization warnings for touched files.
- Added regression coverage for route-safe lesson section IDs and course storage failure fallback.

## Browser verification

- Chromium-based browser: verified through the in-app browser against a separate localhost port and fresh origin/profile storage.
- Browser console: no page errors or warnings were returned in inspected views.
- Other browsers were not tested.

## Known limitations

- Progress, assessments, and theme are client-side and scoped to a browser profile. They are neither backed up nor synced.
- Mock exams are not secure, tamper-proof, or proctored.
- If localStorage is blocked, course changes only survive for the current page session; assessment storage reports failures, and durable persistence is unavailable.
- Physical-device and assistive-technology verification remains outstanding.

## Fresh-data demonstration

Use a new browser profile or a separate browser context with a clean origin storage for `http://localhost:8000`. Do not clear a learner's regular profile. From the clean profile:

1. Open the dashboard and follow Module 01.
2. Open a lesson; inspect its objectives, explanation, diagrams, code, exercise, and knowledge check.
3. Use Lab 01 to insert a value and step through heap repair.
4. Load the stable-tie example in Lab 02 and extract the next item.
5. Build and step through Lab 03 in both sorting directions.
6. Complete a short practice set, then start and submit a mock examination.
7. Review the result and open performance analysis.

For an intentionally clean *separate* context, create a new browser profile or use browser site settings for the test origin. Do not use application reset controls on an existing learner profile; course reset and assessment-history reset are separate controls and both remove their respective records.
