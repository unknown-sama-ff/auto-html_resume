# 易简历宣传片 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a polished 60–120 second H.264 MP4 for job seekers, following the approved A+B story and ending with a start-creating call to action.

**Architecture:** Add a self-contained Remotion composition inside `video-promo`, reusing its installed rendering stack while replacing the old five-minute composition as the final render target. Build the short as four narrative sequences with stable data-driven text and restrained motion; use only verified product claims and an original sound bed.

**Tech Stack:** Remotion 4, React, TypeScript, Node.js, H.264 MP4.

**Spec:** `docs/superpowers/specs/2026-10-16-easy-resume-promo-video-design.md`

## Global Constraints

- The film is approximately 75 seconds, 1920×1080, 30 fps.
- The user selected A as the main direction and asked to add elements of B.
- The CTA is “打开易简历，开始创建。”
- Confirmed product capabilities are uploads/input for personal and job materials, AI-assisted tailoring, evidence review, editing, template changes, independent job versions, HTML export, and PDF printing.
- Do not claim automatic job application, online sharing links, PNG export, a fixed number of templates, a guaranteed generation duration, or employment outcomes.
- Keep on-screen copy legible without audio and use fictional sample data.

---

### Task 1: Establish the short-film composition and style system

**Files:**
- Create: `video-promo/src/ResumePromo.tsx`
- Create: `video-promo/src/promo/Primitives.tsx`
- Create: `video-promo/src/promo/timeline.ts`
- Modify: `video-promo/src/Root.tsx`

**Interfaces:**
- `ResumePromo` is a Remotion composition with a deterministic 2250-frame, 30-fps timeline.
- `timeline.ts` exports the four scene boundaries and their copy as typed data.
- Primitives accept frame-local progress and render paper, registration lines, and typography consistently.

- [ ] Define four sequences totaling 2250 frames and preserve readable 1920×1080 composition bounds.
- [ ] Establish warm paper, charcoal ink, restrained mint accent, and consistent Chinese type hierarchy.
- [ ] Run TypeScript compilation and Remotion composition discovery before adding detailed scenes.

### Task 2: Build the four narrative scenes

**Files:**
- Create: `video-promo/src/promo/Opening.tsx`
- Create: `video-promo/src/promo/Alignment.tsx`
- Create: `video-promo/src/promo/Workflow.tsx`
- Create: `video-promo/src/promo/Closing.tsx`
- Modify: `video-promo/src/ResumePromo.tsx`

**Interfaces:**
- Each scene receives only Remotion frame/config context and renders one sequence.
- Product workflow copy is sourced from `timeline.ts`; no unsupported capability is introduced.

- [ ] Animate paper-like fragments in the opening with stable seeded positions and restrained motion.
- [ ] Align experience fragments along a fine grid and mint scan line in the transformation scene.
- [ ] Present the verified create, review/edit, templates, versions, and export workflow as a clean product interface.
- [ ] End on the easy 简历 wordmark and the approved CTA; retain the final card long enough to read.

### Task 3: Add sound and render the MP4

**Files:**
- Create: `video-promo/src/promo/audio.tsx`
- Modify: `video-promo/package.json`
- Modify: `video-promo/src/Root.tsx`

**Interfaces:**
- The selected `EasyResumePromo` composition renders to `video-promo/out/easy-resume-promo.mp4`.
- The audio module supplies a restrained original music/sound bed, without external copyrighted tracks.

- [ ] Check locally available Chinese voices and Remotion audio capabilities; choose a native offline narration or an instrumental sound bed that renders reliably.
- [ ] Set the default render command to H.264 at 30 fps and suitable high quality.
- [ ] Render the full composition and confirm the MP4 file is produced.

### Task 4: Inspect and verify the deliverable

**Files:**
- Modify if required: `video-promo/src/promo/*.tsx`
- Deliver: `video-promo/out/easy-resume-promo.mp4`

- [ ] Read container metadata using an available local probe or a Node-based MP4 metadata fallback.
- [ ] Extract representative frames from the beginning, each scene boundary, and ending; inspect them visually for text, spacing, and transitions.
- [ ] Play or decode the complete video and verify its duration, audio track, and final CTA.
- [ ] Fix any visible issue and rerender before reporting completion.
