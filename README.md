# Turbo Lane

### A 2D arcade traffic-dodging game by Ismayil Tahmazov

Choose your road, customize your car, and see how far you can drive without crashing. **Turbo Lane** is a browser-based, top-down racing game with three track themes, adjustable difficulty, a live-preview garage, and local best-score records.

**[Play the preview](https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app)** · **[Watch the walkthrough](https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/51a30300-71ba-4ccf-9cb7-0335923dced6/game-walkthrough.mp4)** · **[Meet the creator](#creator)**

> Project status: playable preview; not yet published to a production URL. No account is required, and scores are stored in your browser.

## Contents

- [Screenshots](#screenshots)
- [Videos](#videos)
- [Game features](#game-features)
- [How to play](#how-to-play)
- [Tools and technology](#tools-and-technology)
- [Run locally](#run-locally)
- [Project structure](#project-structure)
- [Scores and storage](#scores-and-storage)
- [Creator](#creator)
- [Credits](#credits)
- [Contributing](#contributing)
- [License](#license)

## Screenshots

These are real captures of the running game, not concept artwork.

### Three roads, three distinct looks

<table>
  <tr>
    <th>City Night</th>
    <th>Desert Sunset</th>
    <th>Snow Alpine</th>
  </tr>
  <tr>
    <td><img src="https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/88b479dc-4fa0-4a52-817e-64615d7cb5aa/city-night.png" alt="City Night gameplay with neon-blue road markings and a red racing-stripe car" width="240" /></td>
    <td><img src="https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/66bf30a9-afea-411a-ab46-691d999749f5/desert-sunset.png" alt="Desert Sunset gameplay with warm desert terrain and a red racing-stripe car" width="240" /></td>
    <td><img src="https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/8a1be2a0-73ea-4872-a14b-e10faa1d61d0/snow-alpine.png" alt="Snow Alpine gameplay with snowy roadsides, pine trees, and a red racing-stripe car" width="240" /></td>
  </tr>
</table>

### Before, during, and after a run

<table>
  <tr>
    <th>Race setup</th>
    <th>Garage</th>
  </tr>
  <tr>
    <td><img src="https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/4713ffb1-20fb-4277-8dac-3277af09e59c/race-setup.png" alt="Race setup with track choices, three difficulty settings, and access to the garage and leaderboard" width="280" /></td>
    <td><img src="https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/3f6806de-2a0f-4c2a-81ea-10a661c3aa65/garage.png" alt="Garage showing a live red car preview, six paint colors, and three design choices" width="280" /></td>
  </tr>
  <tr>
    <th>Pause screen</th>
    <th>Local leaderboard</th>
  </tr>
  <tr>
    <td><img src="https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/7ee655a2-df23-4ac7-9160-70c5d423ac77/pause-screen.png" alt="Paused race with current score and Resume, Restart, and Change track options" width="280" /></td>
    <td><img src="https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/502a931b-80b7-489f-9f7b-800d8c3bf10c/leaderboard.png" alt="Local leaderboard table organized by track and Easy, Normal, and Hard difficulty" width="280" /></td>
  </tr>
</table>

## Videos

| Recording | What it shows | Length |
| --- | --- | --- |
| **[Game walkthrough — watch MP4](https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/51a30300-71ba-4ccf-9cb7-0335923dced6/game-walkthrough.mp4)** | Race setup, red Racing Stripe customization, all three roads, pause options, and the leaderboard. | Approximately 13 seconds |
| **[Snow Alpine gameplay — watch MP4](https://id-preview--e054881b-c1e8-574f-94a2-62f8604c2222.lovable.app/__l5e/assets-v1/1aea0bbc-5b45-4c73-ade0-1b305ceadaf1/snow-gameplay.mp4)** | A real Easy-mode run with steering, traffic, and a crash result. | Approximately 10 seconds |

Both clips are actual screen recordings without added sound. Open the links to play them; inline video playback depends on your Markdown viewer.

## Game features

- **Endless arcade racing:** steer along a three-lane road and avoid incoming traffic. A collision ends the run.
- **Progressive challenge:** speed rises as the run continues, and traffic becomes more frequent.
- **Three road themes:** City Night, Desert Sunset, and Snow Alpine each have their own palette, roadside details, and lane markings.
- **Three difficulty settings:** Easy offers slower speed and lighter traffic; Normal is balanced; Hard starts faster and adds heavier traffic.
- **Customizable garage:** six paint colors—Yellow, Red, Blue, Green, Purple, and White—and three designs: Classic, Racing Stripe, and Flame.
- **Live car preview:** inspect your chosen finish before returning to race setup; the same car appears on the road.
- **Pause and restart:** freeze a race, resume from the same position, restart from zero, or return to track selection.
- **Local leaderboard:** compare your best completed run across all nine track-and-difficulty combinations, alongside your overall best score.
- **Desktop and mobile controls:** keyboard steering on desktop and on-screen steering buttons on smaller screens.

Track themes change the scenery; difficulty controls the driving challenge. Paint and designs are cosmetic and do not change performance.

## How to play

1. Choose a **track** and **difficulty** on the setup screen.
2. Optionally open **Garage**, select a paint color and design, and choose **Done**.
3. Select **Start race**.
4. Steer around traffic and survive as long as possible. Score increases with distance.
5. After a crash, race again, change your track, or open the leaderboard to compare your records.

### Controls

| Action | Keyboard | On-screen control |
| --- | --- | --- |
| Steer left | `←` or `A` | Left arrow on smaller screens |
| Steer right | `→` or `D` | Right arrow on smaller screens |
| Start / race again | `Space` or `Enter` from setup or the crash screen | **Start race** / **Race again** |
| Pause / resume | `Esc` or `P` during a race | Pause icon / **Resume** |
| Restart a paused race | — | **Restart** |
| Return to setup | — | **Change track** |

The car accelerates automatically. There are no manual throttle or brake controls. Restarting or leaving a paused run discards that unfinished run; records are updated after a crash.

## Tools and technology

### Application stack

| Tool | Role in this project |
| --- | --- |
| **React 19** | Race setup, garage, pause screen, leaderboard, and interactive interface state. |
| **TypeScript** | Typed game rules, car and track definitions, score handling, and interface code. |
| **HTML5 Canvas 2D** | Drawing the road, scenery, player car, traffic, and in-race score display. |
| **requestAnimationFrame** | The browser's animation loop for rendering and advancing active races. |
| **TanStack Start & TanStack Router** | Application framework, file-based routing, and page metadata. |
| **Vite** | Local development server and production build tooling. |
| **Tailwind CSS 4** | Layout, styling, and themed interface colors. |
| **Lucide React** | Icons for tracks, garage, leaderboard, pause, and race actions. |
| **Browser localStorage** | Persistent overall best score and track/difficulty records on the same browser. |

### Development and documentation tools

| Tool | Purpose |
| --- | --- |
| **Lovable** | AI-assisted creation and iterative development of the game. |
| **Bun** | Dependency installation, lockfile management, and running project scripts. |
| **Vitest** | Automated tests for game rules, leaderboard logic, and application routing. |
| **Testing Library & jsdom** | Interface testing in a simulated browser environment. |
| **ESLint & Prettier** | Code quality checks and consistent formatting. |
| **Git** | Source version control. |
| **Playwright** | Browser checks and the real screenshots and video recordings in this README. |
| **FFmpeg** | Converting the browser recordings to widely playable MP4 files. |
| **Lovable Assets** | Hosting screenshots and videos while keeping binary media out of the repository. |

The gameplay is rendered directly with Canvas; it does not use a separate third-party racing engine. The current game does not use a cloud database, login service, or external AI calls during gameplay.

## Run locally

### Prerequisites

- [Bun](https://bun.sh/) installed.
- Git and a modern browser with Canvas 2D and local storage support.
- A local clone or downloaded source copy of this repository.

From the project folder:

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local address printed by Vite in your terminal.

### Available commands

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the development server. |
| `bun run test` | Run the automated tests once. |
| `bun run test:watch` | Run tests in watch mode. |
| `bun run lint` | Check code with ESLint. |
| `bun run format` | Format project files with Prettier. |
| `bun run build` | Produce the production build. |
| `bun run preview` | Preview the production build locally. |

For a resource-limited machine, use `bun run test --maxWorkers=2` to limit test concurrency. No API keys or connected backend are required for the current game features.

## Project structure

```text
src/
├── game/
│   ├── racer.ts             # Pure game rules, tracks, difficulty, and car options
│   └── leaderboard.ts       # Score keys, parsing, and per-setup record updates
├── routes/
│   ├── __root.tsx           # Shared application shell
│   └── index.tsx            # Canvas rendering and all game screens
├── test/
│   ├── racer.test.ts        # Game-rule tests
│   ├── leaderboard.test.ts  # Local-record tests
│   └── app-routing.test.tsx # Routing tests
├── router.tsx               # TanStack Router setup
└── styles.css               # Global styles and theme tokens

docs/media/                  # Hosted screenshot and video asset pointers
```

Game logic is kept separate from React so movement, collisions, difficulty, and scoring can be tested independently of the interface.

## Scores and storage

- Score is distance-based: `Math.floor(distance / 10)`.
- The overall best is stored under `racer-best`.
- Track/difficulty records are stored under `racer-leaderboard`, with keys such as `city:easy` or `snow:hard`.
- Only the highest score for each setup is retained—not a history of every run.
- New records are saved when a run ends in a crash and remain after reloading the same browser.
- An em dash in the leaderboard means no completed run has been recorded for that setup.
- Records are **local to the browser and site origin**. They do not sync between devices or browsers and may be lost if site data is cleared. Moving from the preview to a published URL does not automatically transfer records.
- Garage, track, and difficulty selections are held for the current page session and reset on reload.

## Creator

### Ismayil Tahmazov

**IT Specialist · Software Engineer · Problem Solver**<br>
Baku, Azerbaijan

Turbo Lane was created by **Ismayil Tahmazov**, using Lovable for AI-assisted development. His background combines practical IT infrastructure support with software engineering, front-end development, Android development, data analysis, and embedded systems.

From **2021 to 2025**, Ismayil worked as an **IT Specialist at Efir-az MMC**, supporting users and maintaining systems across Windows/Linux environments, networks, servers, CCTV, and IP telephony. His earlier experience includes Android development and data analysis at the University of Tartu, freelance front-end development, and embedded systems programming.

**Education**

- **MSc in Software Engineering**, joint programme at TalTech and the University of Tartu, **2018–2020**.
- **BSc in Computer Engineering**, National Aviation Academy, **2013–2017**.

> “Fix the cause, not the symptom.”

**Connect**

- GitHub: [IsmayilOfficial](https://github.com/IsmayilOfficial)
- LinkedIn: [Ismayil Tahmazov](https://linkedin.com/in/ismayil-tahmazov-3bab17141)
- Email: [tahmazov.ismayil@gmail.com](mailto:tahmazov.ismayil@gmail.com)

### Other work by the creator

| Project | Focus |
| --- | --- |
| [NİQAR](https://github.com/IsmayilOfficial/Nigar-headhunter) | An Azerbaijani AI career agent for CVs, cover letters, vacancy discovery, and interview preparation. |
| [Mini BI](https://github.com/IsmayilOfficial/FMdataA) | Lightweight data analysis and interactive dashboards for CSV/Excel data. |
| [isiSec](https://github.com/IsmayilOfficial/isi_sec) | A Windows security suite combining a Rust service with an Electron and React interface. |

## Credits

- **Creator and project direction:** Ismayil Tahmazov.
- **AI-assisted development platform:** [Lovable](https://lovable.dev).
- **Game graphics:** roads, scenery, and cars drawn programmatically with Canvas 2D.
- **Documentation media:** actual captures of the playable game using Playwright, with video conversion using FFmpeg.

## Contributing

Turbo Lane is a small personal project, and help is welcome in any of the forms below. You can keep developing in the [Lovable project editor](https://lovable.dev/projects/e054881b-c1e8-574f-94a2-62f8604c2222) or work from a local source copy.

### Report a problem

Open an issue that includes:

1. Browser and device, including mobile.
2. Selected track and difficulty.
3. Steps to reproduce, starting from the setup screen.
4. A screenshot or short recording when possible.

Never include passwords, tokens, or other private credentials in an issue.

### Suggest an improvement

Describe the behaviour you want and why it makes the game better. Changes to difficulty, scoring, or traffic are discussed before they are built.

### Send a code change

1. Fork the repository and create a branch for one idea at a time.
2. Run `bun install`, then `bun run dev`, to play the game locally.
3. Keep game rules in `src/game/racer.ts` and leaderboard rules in `src/game/leaderboard.ts` free of React and browser APIs so they stay testable.
4. Add or update a Vitest test for any rule you change.
5. Check your work with `bun run test`, `bun run lint`, and `bun run format`.
6. Open a pull request that states the problem solved and the visible result.

Small, focused pull requests are reviewed fastest.

## License

**All rights reserved.** No project license file is included, so this repository grants no reuse, modification, or redistribution permission by default.

| You want to | Allowed? |
| --- | --- |
| Play the game in the preview | Yes |
| Read and study the source for personal learning | Yes |
| Copy, modify, redistribute, or sell the code or artwork | No, not without written permission from the creator |
| Use the name "Turbo Lane" or its artwork in your own project | No, not without written permission from the creator |

Third-party dependencies and tools keep the licenses they ship with, which this section does not change.

To request permission or ask about a different license, contact [Ismayil Tahmazov](mailto:tahmazov.ismayil@gmail.com). If a license file is added later, that file and this section are the source of truth.
