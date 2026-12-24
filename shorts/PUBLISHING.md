# Public short courses

This is one part of the Inference Engineering learning hub. Keep Flow control and Shared inference as distinct courses alongside llm-d foundations and the Red Hat AI inference platform chapter. The root hub is the single course selector; courses.json owns course names and routes. Introductory request, memory and parallelism lessons belong in the existing Inference fundamentals course; short duration alone does not justify a separate course. Reuse the appropriate existing learning path before creating another. The interactive learners remain the maintained references.

Eligible finished lessons enter `lessons.json` through either verified public publication or explicit clearance by Alexa for release on this site. Drafts, held/rejected versions and review-ready exports without public clearance stay private. This policy applies across all series and formats; courses.json and the appropriate chapter manifests must also be reconciled. Never infer social publication from a site release.

## Add a chapter at publication or explicit public-release clearance

1. Confirm the live public post and its exact reviewed artifact, recording URL and verification date. Alternatively, record `siteRelease` with state `public-ready`, authorizedBy `Alexa Griffith`, authorizedOn, the explicit authorization text and matching videoSha256. This is evidence of a user decision, not protected certification. A saved draft, export or build pass is insufficient.
2. Match the public post or exact release clearance to the reviewed local video and final copy in the canonical series manifest. If matching is uncertain, leave the chapter out and request only the missing evidence.
3. Retain the final post text; use concise lesson copy to explain a necessary technical qualification. Preserve the established video style. Compute the video's SHA-256, record its encoded width and height, and generate its poster.
4. Upload only that eligible lesson's video to the course release. Add the manifest entry with `publication` or `siteRelease`, plus `videoSha256`, in course order. Do not reorder or renumber the other course.
5. Run `node scripts/check-short-courses.cjs`. Review desktop/mobile layout before metadata loads, video playback on the actual course page, learner and post links, and interactive toggle if present. Capture a screenshot and retain video evidence in the private content record.
6. Commit only the intended files, push to `main` as authorized, and verify GitHub Pages plus the live media URL. Update the canonical work log.

Keep the paired `shared-inference/policy-lab/` and benchmark repository `learn/policy-lab/` sources synchronized when their animation changes. New policy examples can be maintained in the interactive learners before a social release, and their short-video chapters may enter the course after verified publication or explicit clearance for public site release.

Published articles may be linked in the relevant course’s Reading section using their verified canonical publication URL. Chapter courses use `chapters.json` → chapter `readings`; short courses use `shorts/lessons.json` → `readings[course-id]`. Both consumers render the list on the existing course page, and the maintained check requires a matching verified publication URL. Label this as a reading link; it does not archive the full article or authorize republishing an older local draft.
