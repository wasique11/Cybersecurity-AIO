<div align="center">

# Cybersecurity-AIO

### Understand the attack. See the defense.

**113 interactive lessons · 11 chapters · 1,142 animated steps · 226 quiz questions**

A free, beginner-friendly course that shows how real attacks work, one step at a time, then replays each one with the defense in place.

![Lessons](https://img.shields.io/badge/lessons-113-2e7d6b) ![Animated steps](https://img.shields.io/badge/animated%20steps-1142-8a5cf6) ![Tests](https://img.shields.io/badge/tests-137%2F137%20passing-2e7d32) ![Docker](https://img.shields.io/badge/docker-ready-1d63ed) ![Stack](https://img.shields.io/badge/stack-React%2019%20%2B%20TypeScript-444)

<img src="screenshots/lesson.png" alt="SQL injection lesson: the database returns the administrator row to the login handler and confidentiality turns to broken" width="880" />

*SQL injection, step 5 of 7: the database hands back the administrator's row, and the confidentiality meter turns red.*

</div>

---

## Why this exists

Most security material either lists attacks in a wall of text or assumes you already know how the web, networks and identity systems fit together. This course takes a different route. Every lesson is a small animated model of a fictional system that you can **step through, pause, replay and compare**. You watch a weakness get exploited, then flip to the defended design and see exactly where the outcome changes.

The lessons are ordered so that every one comes after the ones it depends on, so a complete beginner can start at lesson one and work down.

## What's inside every lesson

| | |
|---|---|
| **Learn** | A plain definition, what you should already know, and a fictional scenario that explains when the weakness can happen. |
| **Watch** | An animated isometric diagram. Messages travel between components as you step through it, and live meters show whether confidentiality, integrity and availability are still intact. |
| **Compare** | The same system in its defended form, so you can replay the attack and see the control that stops it. A sequence-diagram view and event log are there for anyone who prefers reading to watching. |
| **Defend** | What a defender would see in logs or alerts, prevention advice, how to respond, and one common misconception corrected. |
| **Check** | A short quiz with feedback on every answer. |
| **Sources** | The references the lesson relies on, with versions and a review date. |

## Screenshots

**A lesson on desktop:** the course tree on the left, the animated scene in the middle, the step guide on the right.

![SQL injection lesson on desktop](screenshots/lesson.png)

**Defended design:** the same lesson replayed with a prepared statement in place.

![Defended version of the SQL injection lesson](screenshots/defended.png)

**Dark theme:** indirect prompt injection against an AI email assistant.

![Indirect prompt injection lesson in dark theme](screenshots/dark.png)

**Home and course map**

![Home page](screenshots/home.png)

**On a phone**

<img src="screenshots/mobile.png" alt="Phishing lesson on a phone" width="320" />

## The 11 chapters

| # | Chapter | Lessons |
|---|---|---|
| 1 | Foundations | 10 |
| 2 | Network and Protocol | 6 |
| 3 | Identity and Social Engineering | 11 |
| 4 | Web Application and API Attacks | 42 |
| 5 | Human, Physical, and Organizational | 4 |
| 6 | Wireless and Mobile | 5 |
| 7 | Malware and Endpoint Compromise | 10 |
| 8 | Cloud and Infrastructure | 5 |
| 9 | Supply Chain and Development | 5 |
| 10 | AI Security | 12 |
| 11 | Modern and Advanced Systems | 3 |

Foundations covers what you need before the attacks make sense: the CIA triad, risk, trust boundaries, how requests and DNS work, sessions, hashing and encryption. The web chapter has its own lesson for each of 42 attacks, from SQL injection to request smuggling and cache poisoning. The AI chapter covers prompt injection, excessive agency, data poisoning and related risks. 21 lessons that assume earlier chapters are marked **Advanced**.

## Features

- **Attack and defense side by side** in every lesson, with play, pause, restart, step and speed controls.
- **Progress tracking** and quiz answers saved in your browser's local storage. There is no account, no tracking and no server-side storage. You can clear everything from the About page.
- **Search** across all lessons with `Ctrl K` / `Cmd K` or `/`.
- **Keyboard first:** arrow keys step through a lesson, `Space` plays and pauses, `R` replays the current step, `Home` and `End` jump to the first and last step.
- **Accessible:** works with a keyboard and a screen reader, and follows your system's reduced-motion setting by jumping each step straight to its final state.
- **Light and dark themes**, and layouts for desktop, tablet and phone.
- **Deep links** to any lesson or chapter, for example `/learn/sql-injection` or `/topics/web`.

### Safe by design

The demonstrations are fictional and stay inside the page. They never connect to real systems, send network traffic or run attack code. Attacker input is shown as labelled placeholder tokens, not working payloads. All people, companies and scenarios are made up.

## Run it

### With Docker (recommended)

You only need Docker with the Compose plugin.

```bash
docker compose up --build
# open http://localhost:8080

# use a different host port
HOST_PORT=3000 docker compose up --build

# stop it
docker compose down
```

Without Compose:

```bash
docker build -t cybersecurity-aio .
docker run --rm -e PORT=9000 -p 9000:9000 cybersecurity-aio
```

### With Node.js 22.12+

```bash
npm ci
npm run dev       # http://localhost:5173
npm run check     # type check, lint, tests and production build
npm run preview   # serve the production build at http://localhost:8080
```

### Deploy to Vercel

`Dockerfile.vercel` selects Vercel's container runtime instead of the detected Vite preset. Set `PORT=8080` in the Vercel project's environment variables.

## Quality checks

| Check | Result |
|---|---|
| Curriculum validator and route tests (Vitest) | 137 of 137 passing |
| Content validation | Every lesson checked for missing fields, unknown sources, broken node or lesson references, incomplete visual sequences and repeated captions |
| Sources | 301 references, each with title, URL, version where one applies and review date |
| Production container | Non-root nginx, read-only filesystem, all capabilities dropped, `no-new-privileges`, same-origin Content Security Policy, `/healthz` health check |

## Built with

[React 19](https://react.dev), TypeScript and [Vite](https://vite.dev). The isometric diagrams are hand-drawn SVG with no animation library. The only runtime dependencies are React and two self-hosted font packages (IBM Plex Mono and Atkinson Hyperlegible Next). Served by unprivileged nginx in Docker.

## Project layout

| Path | What it holds |
|---|---|
| `src/content/` | Lesson data, chapters, the source list, the schema and its validator |
| `src/content/lessons/` | Lesson files grouped by curriculum area |
| `src/engine/` | Isometric layout, message routes and camera framing for the diagrams |
| `src/components/` | Lesson player, diagram art, sidebar, search, quiz and icons |
| `src/pages/` | Home, lesson, chapter, sources, about and not-found pages |
| `src/lib/` | Router, layout modes, local progress and search |
| `src/styles/` | Design tokens and stylesheets |
| `tests/` | Curriculum validation and route tests |
| `docker/` | nginx configuration template |

### Adding or changing a lesson

Lessons are written with `defineLesson` from `src/content/schema.ts`. Running `npm test` validates the whole curriculum and fails if a lesson is missing a field, cites a source that is not in `src/content/sources.ts`, points at a node or lesson that does not exist, has an incomplete visual sequence, repeats a caption, or uses an em dash in its text.

<details>
<summary><b>All npm scripts</b></summary>

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with hot module reload |
| `npm run build` | Type check and production bundle |
| `npm run preview` | Serves the production build on port 8080 |
| `npm run typecheck` | TypeScript only |
| `npm run lint` | ESLint |
| `npm test` | Vitest: curriculum validation and route tests |
| `npm run check` | Type check, lint, tests and build in one go |
| `npm run check:links` | Checks every cited source URL (needs internet) |

</details>

## Content and sources

Lesson content was checked against its cited sources on 2026-12-08. The main references are the OWASP Top 10 (2025), the OWASP Web Security Testing Guide, the OWASP Cheat Sheet Series, MITRE ATT&CK, NIST CSF 2.0, the NICE Framework, CISA guidance, IETF RFCs and vendor documentation. The OWASP Top 10 is used to set priorities, not as the lesson list.

This is an educational resource. It is not professional or legal advice.

## Author

Built by **[wasique11](https://github.com/wasique11)**. If this helped you, a star on the repo is appreciated.
