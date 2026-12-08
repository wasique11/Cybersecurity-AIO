# Cybersecurity-AIO

Understand the attack. See the defense.

Cybersecurity-AIO is a free, interactive course for people who are new to cybersecurity. It walks you through how common attacks actually work, one step at a time, using small animated diagrams of fictional systems. After you watch a weakness get exploited, you can replay the same scene with the defense in place and see exactly where it changes the outcome.

Everything runs in your browser. There are no accounts, no tracking and no server-side storage.

Designed by [wasique11](https://github.com/wasique11).

## What you get

The course has 113 lessons in 11 chapters. They are ordered so that every lesson comes after the ones it depends on, so a complete beginner can start at the top and work down.

| Chapter | Lessons |
| --- | --- |
| Foundations | 10 |
| Network and Protocol | 6 |
| Identity and Social Engineering | 11 |
| Web Application and API Attacks | 42 |
| Human, Physical, and Organizational | 4 |
| Wireless and Mobile | 5 |
| Malware and Endpoint Compromise | 10 |
| Cloud and Infrastructure | 5 |
| Supply Chain and Development | 5 |
| AI Security | 12 |
| Modern and Advanced Systems | 3 |

The foundations chapter covers the basics you need before the attacks make sense: the CIA triad, risk, trust boundaries, how requests and DNS work, sessions, hashing, encryption and so on. The web chapter has a separate lesson for each of 42 attacks, from SQL injection up to request smuggling and cache poisoning. The AI chapter covers prompt injection, excessive agency, data poisoning and related risks. Lessons that assume earlier chapters are marked Advanced.

### Inside a lesson

Every lesson follows the same shape:

1. A plain definition and a reminder of what you should already know.
2. A fictional scenario that explains when the weakness can happen.
3. An animated model of the system. Messages travel between the pieces as you step through it, and a status bar shows whether confidentiality, integrity and availability are still intact.
4. The same model in its defended form, so you can compare the two runs.
5. What a defender would see in logs or alerts.
6. Prevention advice, one common misconception, and a short quiz with feedback.
7. The sources the lesson relies on, with versions and a review date.

The player has play, pause, restart, step and speed controls, plus a sequence diagram view and an event log for anyone who prefers reading to watching. It works with a keyboard and a screen reader. If your device asks for reduced motion, each step jumps straight to its final state.

Your progress, quiz answers and settings are saved in your browser's local storage. You can clear them from the About page.

### What it does not do

The demonstrations are fictional and stay inside the page. They never connect to real systems, send network traffic or run attack code. The models show the shape of each attack using labelled placeholder tokens, not working payloads. The course explains core concepts and does not try to list every attack that exists.

## Run it with Docker

You only need Docker with the Compose plugin. Node.js does not need to be installed.

```bash
docker compose up --build
```

Then open http://localhost:8080. To stop it:

```bash
docker compose down
```

Add `-d` to the first command if you want it to run in the background.

### Use a different port

The site uses port 8080 on your machine by default. Set `HOST_PORT` to change it:

```bash
HOST_PORT=3000 docker compose up --build
```

Inside the container, nginx listens on `0.0.0.0:$PORT`, and `PORT` defaults to `8080`. Without Compose:

```bash
docker build -t cybersecurity-aio .
docker run --rm -e PORT=9000 -p 9000:9000 cybersecurity-aio
```

### About the container

- It uses a two-stage build. `node:22-alpine` builds the static site and `nginxinc/nginx-unprivileged:1.29-alpine` serves it.
- It runs as the non-root `nginx` user (uid 101). Compose also makes the root filesystem read-only, drops all Linux capabilities and sets `no-new-privileges`.
- Any path the server does not know returns `index.html`, so you can load or refresh a lesson URL such as `/learn/sql-injection` directly. Unknown lessons get the app's own not-found page.
- `GET /healthz` returns `ok` and is used as the health check.
- It sends a same-origin Content Security Policy and the usual hardening headers. Files under `/assets/` are cached for a year, and `index.html` is checked again on every load.
- It keeps no state and the image contains no secrets.

## Work on the code

You need Node.js 22.12 or later.

```bash
npm ci
npm run dev          # dev server at http://localhost:5173
npm run check        # type check, lint, tests and production build
npm run preview      # serve the production build at http://localhost:8080
npm run check:links  # optional, checks the external source links (needs internet)
```

The app is built with React 19, TypeScript and Vite. The animations are hand-drawn SVG with no animation library. The only runtime dependencies are React and two self-hosted font packages (IBM Plex Mono and Atkinson Hyperlegible Next).

### Where things live

```
src/content/          Lesson data, chapters, the source list, the schema and its validator
src/content/lessons/  Lesson files grouped by curriculum area
src/engine/           Isometric layout, message routes and camera framing for the diagrams
src/components/       Lesson player, diagram art, sidebar, search, quiz and icons
src/pages/            Home, lesson, chapter, sources, about and not-found pages
src/lib/              Router, layout modes, local progress and search
src/styles/           Design tokens and stylesheets
tests/                Curriculum validation and route tests
docker/               nginx configuration template
```

### Adding or changing a lesson

Lessons are written with `defineLesson` from `src/content/schema.ts`. Running `npm test` validates the whole curriculum. It fails if a lesson is missing a field, cites a source that is not in `src/content/sources.ts`, points at a node or lesson that does not exist, has an incomplete visual sequence, repeats a caption, or uses an em dash in its text. Each source records its title, URL, version where one applies and review date, and the Sources page shows which lessons cite it.

## Content and sources

Lesson content was checked against its cited sources on 2026-12-08. The main references are the OWASP Top 10 (2025), the OWASP Web Security Testing Guide, the OWASP Cheat Sheet Series, MITRE ATT&CK, NIST CSF 2.0, the NICE Framework, CISA guidance, IETF RFCs and vendor documentation. The OWASP Top 10 is used to set priorities, not as the lesson list. All people, companies and scenarios in the lessons are made up.

This is an educational resource. It is not professional, legal or medical advice.
