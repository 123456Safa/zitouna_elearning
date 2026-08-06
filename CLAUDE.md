# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository overview

This repo delivers a single self-contained HTML file, `Task2.1.html`, implementing an Arabic-language (RTL) e-learning course on Islamic finance / Sharia compliance (riba, gharar, bay' al-inah, insurance, etc.). It is a static, client-only page meant to be opened directly in a browser — there is no package manager, server, or test suite.

- No `package.json`, no bundler, no framework runtime beyond CDN scripts loaded in `<head>`:
  - Tailwind CSS via `cdn.tailwindcss.com`
  - Font Awesome via cdnjs
  - Chart.js via jsdelivr (loaded but currently unused — no `new Chart(...)` call exists in the codebase)
  - Google Fonts (Inter, Tajawal)
- No backend: all state lives in memory in the browser (no persistence, no API calls).

## Development workflow

**`Task2.1.html` is a generated/build artifact — do not hand-edit it directly.** The real source lives under `src/`, split out of the original monolithic file so CSS and JS can be edited in normal `.css`/`.js` files (syntax highlighting, diffs, etc.) while the shipped deliverable stays a single file:

```
src/
  template.html          # the HTML shell/screens, with __INCLUDE:...__ tokens where CSS/JS was extracted
  styles/
    base.css              # main design system (was the first, ~3500-line <style> block)
    modal-fade.css         # shubha-modal fade-in keyframes
    shake-animation.css    # horizontal shake keyframes
    glow-pulse.css         # glow-pulse card animation
  scripts/
    shubha-modal.js        # moves the shubha modal to <body> so its blur covers the whole screen
    click-badge.js          # hides the transition-lamp "click here" badge after first interaction
    app.js                  # the entire application: state, navigation, quizzes, simulation, scenarios
build.js                  # node build.js  →  regenerates Task2.1.html from src/
```

- **Edit**: change files under `src/`. `src/scripts/app.js` is where almost everything lives (state, `showX()` navigation, quiz logic, etc.) — same content and line-number landmarks as previously documented for the old inline `<script>` block, just in its own file now.
- **Build**: run `node build.js` from the project root after any edit under `src/` to regenerate `Task2.1.html`. The script does a straight token-substitution (no minification/transpilation), so the output is deterministic and diffable.
- **Run it**: open the regenerated `Task2.1.html` directly in a browser (double-click, or `start Task2.1.html` on Windows), or serve the directory with any static file server. There is no dev server or hot reload — rerun `node build.js` after each edit, then refresh the browser.
- **Verify changes**: there's still no automated test suite. After building, manually open `Task2.1.html` in a browser and click through the affected screen(s)/module(s). It's also worth running `node --check src/scripts/app.js` (and the other two `.js` files) as a fast syntax sanity check before opening the browser.
- If you ever need to re-derive `src/` from a `Task2.1.html` that was hand-edited out of band, treat that `Task2.1.html` as the new source of truth and re-run the (one-off) extraction rather than trying to reconcile both by hand.

## Architecture

The page is a single-page-app (SPA) driven entirely by vanilla JS with no router — "navigation" is just toggling `.hidden` on top-level screen `<div>`s. All application logic lives in an IIFE in `src/scripts/app.js` (the former inline `<script>` block that used to start at line 8472 of the monolithic file); `src/scripts/shubha-modal.js` and `src/scripts/click-badge.js` hold two small, self-contained helpers scoped to specific sections (moving the shubha modal to `<body>`, hiding the transition-lamp click badge).

Line-number references below (e.g. "line 8758") describe positions in the **built** `Task2.1.html`, not in the individual `src/` files — after `node build.js`, those line numbers are unchanged from before the split since the build is a straight token substitution. Inside `src/scripts/app.js` itself, the same code is near the top of the file (it's the only script of real size).

### Screens

Top-level content blocks are sibling `<div>`s with ids like `portalScreen`, `moduleEntranceScreen`, `moduleRibaTrainingScreen`, `transitionMoneyExchangeScreen`, `dashboardScreen1`/`dashboardScreen2`, `moduleGhararTrainingScreen`, `topicDifferenceScreen`, `topicShariaScreen`, `topicFaqScreen`, `topicRibaBeyouScreen`, `topicBayAlInahScreen`, plus quiz modals (`quizModalUnit1`, `quizModalUnit2`, `quizModalGharar`) and various content modals (definitions, explanations, lightbox).

Navigation follows a consistent pattern (see `showX()` functions around line 8758 onward):
1. `hideAllScreens()` — adds `.hidden` to every known screen/modal id (the master list lives inside this function; **any new screen must be added to this array or it will never hide correctly**).
2. The target screen's `.hidden` class is removed.
3. Screen-local state variables are reset (e.g. `ribaCurrentStep = 1`).
4. `updateXStepDisplay()` refreshes step dots/labels for multi-step screens.
5. `scrollToTop()` smooth-scrolls the viewport.

### Multi-step modules

Several screens are themselves multi-step wizards (a "module"), each with its own step counter, `step-section`/`step-hidden` class toggling, step dots (`.step-dot`), and a dedicated `updateXStepDisplay()` function:
- Module entrance (`currentStep` / `totalSteps = 5`)
- Riba training (`ribaCurrentStep` / `ribaTotalSteps = 6`)
- Gharar training (`ghararCurrentStep` / `ghararTotalSteps = 9`)
- Money-exchange transition (`currentTransStep` / `totalTransSteps = 5`)
- Topic sub-screens: Difference, Sharia, Riba Beyou, Bay' al-Inah, Insurance, FAQ (each with their own step counters)

All step/UI state is held in plain `let` variables inside the IIFE closure (no state management library, no data attributes as source of truth) — see the "ÉTAT GLOBAL UNIFIÉ" block at the top of the main script (~line 8474).

### Quizzes

Three quizzes (Unit1, Unit2, Gharar) share one pattern:
- A static question bank (`quizQuestionsBankUnit1`, `quizQuestionsBankUnit2`, `quizQuestionsBankGharar`, ~line 8632+).
- `selectRandomQuestions(bank, count)` / `shuffleArray()` randomly pick a subset per attempt into `quizQuestionsUnit1`/`2`/`Gharar`.
- A countdown timer (`startQuizTimer` / `stopQuizTimer` / `updateTimerDisplay`) auto-submits on timeout via `submitQuizUnit1/2` / `submitQuizGharar`.
- `openQuizX()` resets attempt state, `closeQuizX()` tears down the timer and returns to the parent screen at a specific step.

### Interactive simulation

`topicBayAlInahScreen` renders a scripted chat-style simulation (`simMessages` array, ~line 8600) between "banker", "client", and "scholar" roles to illustrate the bay' al-inah (buy-back) ruse, advanced via `simCurrentIndex`/`simStarted`/`simCompleted`.

### Scenario exercises

`scenariosModule` presents transaction scenarios (`scenarios` array, ~line 8619) where the user judges halal/haram and immediacy/equality conditions for riba al-fadl vs. riba al-nasi'ah, tracked via `scenarioCurrentIndex`, `scenarioCorrectCount`, and per-scenario judgment state.

### Conventions to preserve when editing

- Page direction is RTL (`<html dir="rtl" lang="ar">`) — all new markup/content should stay Arabic and RTL-aware (use logical CSS properties or existing RTL-safe utility classes, not literal `left`/`right` assumptions).
- DOM lookups are cached once into closure variables via `cacheDomReferences()` (called at the bottom of the main script) rather than re-queried on every navigation; new screens/modals should be added there too.
- Elements with dynamically-attached listeners that get re-rendered (FAQ accordion, evidence tabs, transition choice button) are re-bound via `reattachX()` helpers using clone-and-replace to avoid duplicate listeners — follow this pattern rather than calling `addEventListener` directly on elements that may be re-rendered.
- Keep new step/screen state variables and their reset logic colocated with the existing "ÉTAT GLOBAL UNIFIÉ" section for discoverability.
