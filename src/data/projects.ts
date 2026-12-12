import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/shots/*.webp', { eager: true });
const clips = import.meta.glob<string>('../assets/motion/*.mp4', { eager: true, query: '?url', import: 'default' });

function img(name: string): ImageMetadata {
  const hit = files[`../assets/shots/${name}.webp`];
  if (!hit) throw new Error(`Missing screenshot: ${name}.webp`);
  return hit.default;
}

function clip(name: string): string {
  const hit = clips[`../assets/motion/${name}.mp4`];
  if (!hit) throw new Error(`Missing clip: ${name}.mp4`);
  return hit;
}

/**
 * A screenshot in both themes, and optionally a short screen recording of the same view.
 * The site shows the opposite edition: light captures on the dark site, dark ones on the light site.
 */
export interface Shot {
  light: ImageMetadata;
  dark: ImageMetadata;
  alt: string;
  caption?: string;
  phone?: boolean;
  /**
   * A lead shot of a phone app, shown on a phone instead of in a window: no browser chrome, a status
   * bar above the capture (390 by 797 CSS px, so with the bar it fills a 390 by 844 screen), and a
   * tilt with a moving reflection on hover.
   */
  device?: boolean;
  /** MP4 recordings, same framing as the screenshot. For a lead shot, the last frame matches the still. */
  motion?: { light: string; dark: string };
  /**
   * A tape instead of recordings: public/tapes/<id>.json, the app's own DOM replayed (src/scripts/tape.ts).
   * One tape serves both themes, and the live app (vendored at public/apps/<id>/) boots under it (src/scripts/live.ts).
   */
  tape?: string;
}

function themed(name: string, alt: string, extra: Partial<Shot> = {}): Shot {
  return { light: img(`${name}-light`), dark: img(`${name}-dark`), alt, ...extra };
}

/** Pairs a shot with its recordings, `name-light.mp4` and `name-dark.mp4`. */
function moving(shot: Shot, name: string): Shot {
  return { ...shot, motion: { light: clip(`${name}-light`), dark: clip(`${name}-dark`) } };
}

export interface Callout {
  /** Pin position, in percent of the main screenshot. */
  x: number;
  y: number;
  text: string;
}

export interface Project {
  id: string;
  name: string;
  /** Class that sets the product's own display face. */
  face: string;
  wordmark?: [string, string];
  year: string;
  /** A few words for the showcase rail. */
  short: string;
  tagline: string;
  /** One line of evidence for the gallery slide. */
  proof: string;
  live: string;
  liveNote?: string;
  source: string;
  role: string;
  stack: string[];
  scale: string[];
  story: string[];
  /** Three short points the showcase lists beside the product. */
  highlights: string[];
  /** How it's built, in paragraphs: the case study's Engineering section. */
  engineering: string[];
  /**
   * An optional chapter between Engineering and Screens on the case study: how one system works, step by
   * step, and the numbers measured along the way.
   */
  deepDive?: {
    title: string;
    intro: string;
    steps: { title: string; body: string }[];
    numbers: { value: string; label: string }[];
  };
  typefaces: string[];
  palette: string[];
  /** Interface languages; English is the default everywhere. */
  language: 'English and Spanish' | 'English';
  accent: { light: string; dark: string; onLight: string; onDark: string };
  main: Shot;
  callouts: Callout[];
  gallery: Shot[];
}

export const projects: Project[] = [
  {
    id: 'katarch',
    short: 'An architecture course, narrated over animated diagrams',
    name: 'KatArch',
    face: 'face-inter',
    year: '2026',
    tagline:
      'A narrated video course on software architecture, built from what the twelve winning teams of the Architecture Katas left in writing.',
    proof: '17 blocks, 73 minutes, Spanish and English, 102 animated scenes',
    live: 'https://katarch.medanolabs.com/',
    source: 'https://github.com/Felichz/katarch',
    role: 'Solo: research, scripts, animation and frontend',
    stack: ['Astro', 'React islands', 'TypeScript', 'HyperFrames', 'GSAP', 'ElevenLabs', 'Cloudflare Workers', 'Cloudflare R2'],
    scale: ['142 commits', '17 blocks, 73 minutes', '102 animated scenes', 'Spanish and English'],
    story: [
      'I wanted to learn software architecture from real cases instead of a textbook. The Architecture Katas, presented by Neal Ford and Mark Richards, are a contest where teams design a system from a real request and a jury picks the winner. The course is built from what the twelve winning teams left in writing, and every case in it comes from one of them.',
      'It runs in two acts. The first is how a decision is made: what makes it architectural, which qualities matter, how a trade-off gets written down. The second walks the territory, one region per block, with the families of solutions that exist there and two winners who chose differently. One rule holds throughout: no concept appears before the case that needs it.',
    ],
    highlights: [
      'Scenes timed to the voice',
      'Captions drawn by the player',
      'One player, two languages',
    ],
    engineering: [
      'Each block is a HyperFrames composition: HTML animated with GSAP and rendered to video frame by frame. The animations are anchored to words of the narration instead of to seconds, so when a take of the voice is generated again, the scene moves with it. A script then reads each block’s narration and timings and writes everything the site needs from them: the sections, the transcript, the captions word by word and the duration.',
      'The captions are not burned into the video. The player draws them from those word timings, marks each word as it is spoken, and lets you turn them off, resize them or change their style, which it remembers. The same timings drive the transcript beside the video, which follows the narration and jumps to any line you click, and the sections on the progress bar. Progress is saved per block, and a block counts as watched at 95%.',
      'Switching between Spanish and English swaps the video for the other edition and picks up at the same point of the block. The site is Astro with React islands for the player, served by a Cloudflare Worker, and the videos stream from Cloudflare R2.',
    ],
    typefaces: ['Inter', 'JetBrains Mono'],
    palette: ['#0B0E13', '#F6F5F1', '#FF7A45', '#D9480F', '#E8ECF2'],
    language: 'English and Spanish',
    accent: { light: '#C2410C', dark: '#FF7A45', onLight: '#FFFFFF', onDark: '#1A0D06' },
    main: {
      ...themed(
        'katarch-main',
        'KatArch, block 1, What Makes a Decision Architectural, in English: the player paused on the ClearView diagram with its four services, the transcript open beside it, and the block’s title and summary below.',
      ),
      tape: 'katarch',
    },
    callouts: [
      { x: 48.3, y: 62.6, text: 'Captions are drawn by the player from word timings, so they can be turned off, resized or restyled.' },
      { x: 70, y: 22.4, text: 'The transcript follows the narration; any line jumps the video to it.' },
      { x: 90, y: 4.1, text: 'Spanish or English: switching keeps your place in the block.' },
    ],
    gallery: [
      themed('katarch-map', 'KatArch course index: The Architecture Map, 17 blocks in Spanish and English, with the opening block and a progress summary.', { caption: 'The course map' }),
      themed('katarch-playing', 'KatArch block 1 playing in English: a caption over the diagram of the shared database, and the list of sections with the current one marked.', { caption: 'A block playing' }),
      themed('katarch-transcript', 'KatArch block 1 playing with its transcript open, the current paragraph marked as it is spoken.', { caption: 'The transcript follows' }),
      themed('katarch-mobile', 'KatArch on a phone: the player on top with its caption, then the block’s title, summary and what you take away.', { phone: true, caption: 'On a phone' }),
    ],
  },
  {
    id: 'bondiuy',
    short: 'Bus trips across Montevideo, step by step',
    name: 'BondiUY',
    face: 'face-inter',
    year: '2026',
    tagline:
      'A bus companion for Montevideo: it plans the trip, follows the bus you are waiting for, and walks you through each step until you get off.',
    proof: 'Trips planned on the phone in 39 ms, 446 tests, Android and web, Spanish and English',
    live: 'https://bondiuy.medanolabs.com/',
    liveNote: 'The demo replays five trips recorded from Malvín, so it needs no GPS and no server. It runs sped up: 30x while you walk or wait, 60x on the bus.',
    source: 'https://github.com/Felichz/bondi-uy',
    role: 'Solo: product, trip planner, trip logic, map rendering, app and backend',
    stack: ['Flutter', 'Dart', 'Riverpod', 'RAPTOR on the phone', 'Cloudflare Workers', 'Montevideo bus API', 'OpenFreeMap vector tiles'],
    scale: ['135 commits', '446 tests', 'Seven styles, light and dark', 'Spanish and English'],
    story: [
      'In Montevideo the bus is called a bondi, and a trip on one is several steps: walk to a stop, wait, ride, get off at the right corner, walk again. The city publishes where every bus is. BondiUY plans the trip on the phone, over the day’s timetable and the city’s walkable streets, then follows it as it happens, one step on screen at a time.',
      'Most of the work is in the handover between steps. Your GPS and the bus reports arrive at their own pace, sometimes late or not at all, and from those samples the app has to decide when you reached the stop, when you boarded and when to get off. The trip logic and the planner live in plain Dart with no Flutter imports, and the interface reads it through one state contract, so the same logic runs on a phone, in the tests and in this demo.',
    ],
    highlights: [
      'Planned on the phone',
      'It compares them for you',
      'Made to be heard, too',
    ],
    engineering: [
      'The day’s timetable and the walkable streets of Montevideo ship with the app, about 820 KB in four packs, and a RAPTOR search over them returns five options in 39 ms (median of 500 queries on a REDMI Note 15). Against OpenTripPlanner 2.7, on 2000 random trips, it gives the same earliest arrival within a minute in 98.7% of them. The only server is a small Cloudflare Worker that holds the city’s keys for the live buses and the address search.',
      'A search can return up to eight ways to get there, and a list of times and lines leaves the choice to you. BondiUY recommends the first to arrive and says in two lines what it wins and what it costs, for example that it arrives at 18:34 with no change, but another one walks 500 m and arrives 12 minutes later. When the options really disagree, a button for each reason to choose (Arrive sooner, Walk less, Fewer transfers) takes you to the option that wins it, and an option that another beats on every count says so.',
      'With a screen reader on, each step of the trip is read out when it changes, the bus minutes count down from ten, and on the bus it says how many stops are left. A test checks that every text color passes 4.5:1 on every background, in every style, light and dark, and another walks the whole trip at 200% text and fails on any cut line, unnamed button or target under 48 dp. The app’s own settings add bold text, high contrast at 7:1, reduced motion, vibration and a warning one to three stops before yours.',
    ],
    typefaces: ['Roboto', 'Barlow', 'IBM Plex Mono', 'Fraunces', 'Newsreader', 'Young Serif'],
    palette: ['#FFFFFF', '#111318', '#E0412F', '#2563EB', '#1E2128'],
    language: 'English and Spanish',
    accent: { light: '#C7361F', dark: '#FF6B57', onLight: '#FFFFFF', onDark: '#1A0705' },
    main: {
      ...themed('bondiuy-film', 'BondiUY product film, 63 seconds, recorded from the real app in demo mode. It opens on the problem: eight ways to get across Montevideo in a plain list, and which one is best? Then the app: Tres Cruces is typed into the search, the suggestion is picked and the trip options appear, planned on the phone in 39 ms. A light walks down the options card, from the choices (Arrive sooner, Walk less) to the verdict to the trade-off, and one tap on each choice shows why each option wins. The trip then runs sped up, step by step: walk, wait for the 526, ride, walk, arrival. The options screen changes through the seven styles of its edition and two of the other one, then the accessibility options are turned on one by one: larger text, bold text and high contrast at 7:1. This frame shows the options card with the trade-off lit: but another one walks 500 m and arrives 12 min later.'),
      tape: 'bondiuy',
    },
    callouts: [
      { x: 72, y: 41, text: 'In the app this route is planned on the phone, over the day’s timetable and the streets that ship with it. The demo replays a recorded plan, so nothing searches.' },
      { x: 69, y: 58, text: 'Each reason to choose is a button that jumps to the option winning it: here the first to arrive, 12 min sooner.' },
      { x: 73, y: 68, text: 'The recommendation also says what it costs: another option walks 500 m and arrives 12 min later.' },
    ],
    gallery: [
      themed('bondiuy-main', 'BondiUY on a phone, in English: step 2 of 4, Wait for the D1, with the bus arriving in 2 minutes and 740 m away, a bar from the bus to your stop, the bus approaching along its route on the map, You’re at the stop, and the button I’m on the bus.', { phone: true, caption: 'Waiting for the bus' }),
      themed('bondiuy-options', 'BondiUY trip options to Plaza Independencia: the recommended one, the first to arrive at 18:32, walk, D1 and walk, the D1 due in 6 minutes and 3 km away, the route on the map, five more options and Start trip.', { phone: true, caption: 'Choosing a trip' }),
      themed('bondiuy-ride', 'BondiUY riding the D1, step 3 of 4: 8 stops to go and 4 km to Ciudadela y Rincon, the next stop named, the bus moving along the red route on the map, and the button I got off.', { phone: true, caption: 'On the bus' }),
      themed('bondiuy-mobile', 'BondiUY home on a phone: Where to? over the map around home, and a demo card, Try a trip, offering recorded trips to Plaza Independencia and Terminal Tres Cruces.', { phone: true, caption: 'Home, with the demo trips' }),
    ],
  },
  {
    id: 'knowgraph',
    short: 'Interview prep as a map of 142 concepts',
    name: 'KnowGraph',
    face: 'face-bricolage',
    year: '2026',
    tagline:
      'Senior React and Rails interview prep as a map of 142 concepts. Each one is read, explained from memory, and graded by an AI against a rubric.',
    proof: '193 commits, 142 concepts and 266 links, 10 ADRs, 48 Playwright tests',
    live: 'https://knowgraph.medanolabs.com/',
    liveNote: 'It needs your own LLM, so it runs on your machine: the website has the demo video, the Windows download and the source.',
    source: 'https://github.com/Felichz/KnowGraph',
    role: 'Solo: product, curriculum, design, frontend and AI gateway',
    stack: ['React 19', 'Vite', 'Node gateway', 'Zod', 'Server-sent events', 'IndexedDB', 'Mermaid', 'Playwright', 'Electron', 'GitHub Actions'],
    scale: ['193 commits', '142 concepts, 266 links', '10 ADRs', '48 Playwright tests'],
    story: [
      'I built it to prepare my own senior interviews. 142 concepts across React and Rails, linked by what you need to understand first. The map opens on one next step, and below it a heat grid of every concept: each cell fills with its area’s color as you master it. Studying a concept takes three steps: read it, explain it in your own words, then get it evaluated against a rubric. A Socratic mentor is one click away while you work.',
      'Scores run from 0 to 120. 100 means the base is covered and the concept counts as mastered; 101 to 120 is extra depth, marked with a star, there to push back on the grade inflation LLMs tend toward. Flashcards run on spaced repetition: each rating reschedules the card, and it comes back on the day it is due. Everything is local-first and bring-your-own-key: progress stays in IndexedDB, and the AI gateway never stores anything.',
    ],
    highlights: [
      'Graph layout without D3',
      'Rendering JSON as it streams',
      'A headless core',
    ],
    engineering: [
      'The map is drawn without a graph library. A topological ranking that tolerates cycles puts each concept in a column after the ones it needs, then eight sweeps reorder each column by the average position of its neighbors to cut down crossing edges. Hovering a concept lights the whole chain it depends on and what it unlocks, and a minimap keeps the rest of the curriculum in view.',
      'An evaluation scores four parts of a rubric, weighted 30, 35, 20 and 15: accuracy, causes and trade-offs, application and completeness. The model’s answer arrives as JSON over server-sent events and is parsed while it streams, so the rubric fills in as the model writes, and Zod validates the finished object. The model is the visitor’s own, through a gateway that runs on their machine and stores nothing.',
      'The app’s logic is a controller with no framework in it, wired to React through useSyncExternalStore; it replaced an App.jsx that had grown to 2,642 lines. Evaluations keep running if you leave the page and stay in sync across tabs over a BroadcastChannel. Ten ADRs record the decisions, one of them a 150-line limit per file that a script enforces, and CI runs that check, the logic and gateway tests, the build and 48 Playwright tests with the model mocked. It ships as a Windows desktop app built with Electron.',
    ],
    typefaces: ['Bricolage Grotesque', 'Figtree', 'JetBrains Mono'],
    palette: ['#0E1117', '#EEF1F6', '#3DB9EE', '#FFA347', '#43D69B'],
    language: 'English and Spanish',
    accent: { light: '#12161D', dark: '#EEF1F6', onLight: '#F6F7F9', onDark: '#0E1117' },
    main: {
      ...themed(
        'knowgraph-main',
        'KnowGraph product video: a concept picked on the heat-grid map is explained in your own words, coached to 71 out of 120, discussed with the mentor, revised to 105, and evaluated at 118 against a four-part rubric, and its cell on the map fills in. This frame shows the Explain stage: the draft on the left, and on the right the coach’s next focus, an estimate of 71 out of 120 and the checklist of ideas to cover.',
      ),
      tape: 'knowgraph',
    },
    callouts: [
      { x: 31.7, y: 48, text: 'You explain the concept in your own words, typed or dictated.' },
      { x: 79.9, y: 28, text: 'When you pause, a coach estimates the score and points at the next gap.' },
      { x: 79.9, y: 56, text: 'The card’s essential ideas, marked as you cover them.' },
    ],
    gallery: [
      themed('knowgraph-card', 'KnowGraph study session on the Read stage for Controlled and uncontrolled forms: the concept’s heat cell and score sit in the header beside an Ask the mentor button, the three steps run across the top, and a side rail lists what the concept needs and unlocks.', { caption: 'Study session, Read stage' }),
      moving(
        themed('knowgraph-graph', 'KnowGraph graph view: hovering Controlled and uncontrolled forms lights its prerequisite chain and the concepts it unlocks, and the rest of the stage columns dim. The panel beside it explains why the concept comes next, and a minimap keeps the whole curriculum in view.', { caption: 'Dependency graph' }),
        'knowgraph-graph',
      ),
      themed('knowgraph-review', 'KnowGraph review: a flashcard for useRef, DOM and mutable values at 64 out of 120, with its key idea and the explanation saved for it. Under the answer, Again, Hard, Good and Easy schedule the next review, and the keys 1 to 4 rate the card.', { caption: 'Review: rate a card to schedule it' }),
    ],
  },
  {
    id: 'playsync',
    short: 'Synced YouTube watch parties, no accounts',
    name: 'PlaySync',
    face: 'face-bricolage',
    year: '2026',
    tagline: 'Same video, same second, from different places. Create a room, share a code, and watch YouTube together while you chat.',
    proof: 'Server-owned clock, drift correction, one process and no database',
    live: 'https://playsync.medanolabs.com/',
    liveNote: 'Hosted on a free Render instance behind a Cloudflare Worker that wakes it every 10 minutes. If it was asleep anyway, the first load can take up to a minute.',
    source: 'https://github.com/Felichz/PlaySync',
    role: 'Solo: product, design, frontend and realtime server',
    stack: ['React 19', 'TypeScript', 'Vite', 'Node (node:http + ws)', 'YouTube IFrame API', 'PWA with Workbox', 'Render', 'Cloudflare Workers'],
    scale: ['About 6,000 lines of TypeScript', 'One process, no database', '20-check two-client smoke test'],
    story: [
      'Everyone’s play, pause and seek stay locked while you chat, react and queue up the next video. A YouTube video never touches the server: each client streams it straight from YouTube, and only small sync and chat messages go through the room.',
      'The server owns the clock. It stores a position and when it last changed, and clients estimate server time NTP-style, discarding samples from throttled background tabs. A reconcile loop only seeks when drift passes 1.5 seconds, and waits 2.5 seconds after a local action so the player never fights its own echo.',
    ],
    highlights: [
      'Permissions on the server',
      'A Google Drive streaming proxy',
      'Hardened by default',
    ],
    engineering: [
      'The room’s rules live on the server. Host, control and viewer are roles it checks on every message, so a viewer’s player can’t play or seek for everyone even if it tries. The host keeps the role through a reload, by an ID the browser keeps, and if they leave, the role passes after 60 seconds to whoever has been in the room longest. A viewer can ask for control, at most once every 20 seconds.',
      'Videos from YouTube play straight from YouTube in each browser, and links to video files play from their own host. Google Drive files are the exception: they go through a streaming proxy on the server, which gets past Drive’s virus-scan page, forwards Range headers so seeking works, resolves the file’s address again when it expires and cuts a stream that stalls for 12 seconds.',
      'Every message is validated before it changes the room. Chat is limited to six messages every three seconds and 500 characters each, WebSocket frames to 16 KB, and a connection that stops answering pings is closed. Rooms live in memory and an empty one is deleted after two hours. On iOS, where autoplay with sound is blocked, joining turns into a tap to play. CI type-checks, runs the unit tests, builds, and runs a smoke test with two clients against a real server.',
    ],
    typefaces: ['Bricolage Grotesque', 'Figtree'],
    palette: ['#0F0B10', '#FFB08A', '#FF8497', '#7FDCAE', '#F7EEE9'],
    language: 'English and Spanish',
    accent: { light: '#C2562A', dark: '#FFB08A', onLight: '#FFFFFF', onDark: '#2B130C' },
    main: {
      ...themed(
        'playsync-main',
        'PlaySync room on desktop: Big Buck Bunny playing with custom controls, the room code, a Watching together status, a chat between Felix and Sofi, and Sofi’s popcorn reaction floating over the video.',
      ),
      tape: 'playsync',
    },
    callouts: [
      { x: 68.5, y: 4, text: 'Live presence: who is here, and whether the room is watching together.' },
      { x: 31.4, y: 4, text: 'The room code. No accounts, just share it.' },
      { x: 64.5, y: 13.8, text: 'Chat, queue and people share one panel; on phones they become a bottom tab bar.' },
    ],
    gallery: [
      themed('playsync-mobile', 'A PlaySync room on a phone, as a guest: the video, a view-only notice with a button to ask for control, and the chat.', { phone: true, caption: 'The guest, on a phone' }),
      themed('playsync-search', 'PlaySync YouTube search inside a room, with Blender open movie results.', { caption: 'Search without an API key' }),
      themed('playsync-landing', 'PlaySync landing page with the headline Same video, same second, and the room creation form.', { caption: 'Landing' }),
    ],
  },
  {
    id: 'lifeui',
    short: 'A personal assistant and coach, on your machine',
    name: 'LifeUI',
    face: 'face-inter',
    year: '2026',
    tagline: 'A personal assistant and coach on a language model that runs on your own machine by default. It puts your plans on the calendar only after your yes, and remembers what you told it.',
    proof: '288 commits, 440 tests, CI on every change, web and desktop',
    live: 'https://lifeui.medanolabs.com/',
    source: 'https://github.com/Felichz/life-ui',
    role: 'Solo: product, design system, frontend and tests',
    stack: ['React 18', 'TypeScript (strict)', 'Vite', 'Tailwind with CSS-variable tokens', 'Radix UI', 'Jest', 'Testing Library', 'Cypress', 'GitHub Actions', 'Tauri 2', 'Ollama or LM Studio, or a cloud API', 'Cloudflare Workers'],
    scale: ['288 commits', '440 tests (Jest and Cypress)', '27 tools the coach can use', 'Web, and desktop for Windows, macOS and Linux'],
    story: [
      'LifeUI wraps a language model with tools that change your day, notes on what you told it, and one rule held in code: nothing changes without your yes. The model runs on your own machine through Ollama or LM Studio, or through an API you choose, and then your conversations go to that provider. Tell the coach about a goal and it searches the web, builds a roadmap in phases and puts every session on your calendar. Each task ends with one question, did you complete it, and every yes moves its goal forward. There are no points, streaks or penalties.',
      'This year I rebuilt the whole interface around the conversation, on top of a domain core that doesn’t know React exists. It ships as a web app and as a desktop app for Windows, macOS and Linux, which keeps API keys in the system’s credential store and updates itself only after you say yes. CI runs typecheck, lint with zero warnings, Jest, the build and Cypress on every change.',
    ],
    highlights: [
      'A core that doesn’t know React',
      'Versioned persistence',
      'One question, counted once',
    ],
    engineering: [
      'The domain lives in a core of plain TypeScript, with immutable state, subscriptions and managers and no React in it. The interface reaches it through one adapter, and the tests drive a real core instead of mocks, so a flow test runs the same code the app does.',
      'The coach is the model plus 27 tools, from adding to the day and scheduling to planning a roadmap and searching the web. Every provider, a local server or a cloud API, is called through the same chat-completions interface with tools. Each change the model proposes waits on a card until you press Do it, and a roadmap whose phases or session counts don’t add up is sent back to the model before you see it.',
      'Nothing you saved is lost to a new version. Every load goes parse, validate, migrate through schema v1, v2 and v3, then sanitize, and fields an older version used are archived rather than dropped. Closing a task asks only whether it was done, and the roadmap’s progress, its bar and the coach all read that one answer from the core. English and Spanish share one typed set of keys, so a missing translation is a type error.',
    ],
    typefaces: ['Inter'],
    palette: ['#FCFCFD', '#16161A', '#5854D6', '#F59E0B', '#148054'],
    language: 'English and Spanish',
    accent: { light: '#5854D6', dark: '#7C79F0', onLight: '#FFFFFF', onDark: '#0E0F12' },
    main: {
      ...themed(
        'lifeui-main',
        'LifeUI, the coach’s roadmap card waiting for a yes: after the person said weekdays at 9, before work, the new roadmap Right elbow without pain, Monday to Friday at 09:00, 50 sessions from Monday November 16 to Friday January 22 in three phases, with No and Do it. Below, the composer with Ask first and Auto.',
      ),
      tape: 'lifeui',
    },
    callouts: [
      { x: 48.6, y: 34.6, text: 'Nothing changes without your yes: the coach’s plan waits on a card until you press Do it.' },
      { x: 70.4, y: 40.1, text: 'A yes puts every session on the calendar: 50 of them, on your days, at your time.' },
      { x: 24.4, y: 88.8, text: 'Ask first, or Auto: in Auto changes go through at once and the last one can be undone, while deleting or ending the day still ask.' },
    ],
    gallery: [
      moving(
        themed('lifeui-film', 'LifeUI product film, from the chat to the calendar in 33 seconds, in the app’s new shell with the conversation in the middle: the person tells the coach their right elbow hurts after long days at the mouse, the coach searches the web and answers from NHS guides with a 10-week plan in three phases, the person says weekdays at 9, and Do it puts 50 sessions on the calendar and a roadmap on Goals, each session with its exercises and links to the guides. The first session runs at 9:00 in the bar above the chat and is closed through the chat as done, which moves the goal to 2%, then the ten weeks pass on the roadmap, each phase reached on its date, until Goal reached on January 22. This frame shows the roadmap card: Monday to Friday at 9:00, 50 sessions from November 16 to January 22 in three phases, waiting for Do it.', { caption: 'From the chat to the calendar' }),
        'lifeui-film',
      ),
      themed('lifeui-goals', 'LifeUI Goals page: the roadmap Right elbow without pain in three phases, its first phase open with what a session holds and a link to the guide for each exercise.', { caption: 'A goal in phases' }),
      themed('lifeui-closing', 'LifeUI closing a session through the chat: the running session in the bar above, with its clock and the goal it moves, and the card Close Elbow exercises waiting for a yes.', { caption: 'Did you complete it?' }),
      themed('lifeui-review', 'LifeUI review screen: 3 of 3 completed, the day hour by hour, time by activity type and every task with Completed or not.', { caption: 'Review' }),
      themed('lifeui-mobile', 'LifeUI on a phone: the conversation is home, with the bar on top showing what is running.', { phone: true, caption: 'On a phone' }),
    ],
  },
  {
    id: 'lolimpact',
    short: 'League win probability, minute by minute',
    name: 'LoLImpact',
    face: 'face-inter',
    year: '2026',
    tagline: 'Which lane decided your League game, and which lanes to watch before the next one starts.',
    proof: 'Six per-minute models on 31,289 games, an interval on every win chance, no ML runtime in production',
    live: 'https://lolimpact.medanolabs.com/',
    liveNote: 'Riot hasn’t granted the public deploy a production API key yet, so it opens on a demo: 20 of Felix’s real games and one live game, captured on December 6, 2026 with a temporary key, the other players anonymized.',
    source: 'https://github.com/Felichz/LoL-Impact',
    role: 'Solo: product, statistics, design, frontend and backend',
    stack: ['Svelte 5', 'TypeScript', 'Vite', 'Python', 'FastAPI', 'NumPy', 'pandas (training only)', 'Riot API', 'Vercel', 'Cloudflare Workers'],
    scale: ['47 commits', '6 per-minute models, 173 champions', 'About 5,400 lines', 'Dark and light'],
    story: [
      'A win-probability model for League of Legends, trained on 31,289 Emerald+ ranked solo queue games from the LAS server, patches 16.1 to 16.19. You load your Riot ID and each game opens with its conclusion: which lane decided it, how your team’s chances moved minute by minute, and where the biggest swing came. On games it never saw, the model picks the winner 67.6% of the time at minute 8 and 77.1% at minute 20.',
      'The hard part was honesty. An earlier version named marksmen as the class whose gold turns into wins fastest; with five times the games, that effect could no longer be told apart from zero, and it went. What does separate champions is how strong they are at equal gold, so each of 173 champions gets that strength and a small change to its role’s gold slope, both pulled toward the average when a champion has few games. Before a game, the ten champions alone pick the winner about 52% of the time, so the draft view says which lanes can decide the game rather than who will win it. Everything comes with its range, and a plain “not sure” where the data can’t tell.',
    ],
    highlights: [
      'One model per minute',
      'Uncertainty without an ML runtime',
      'A Riot client that respects limits',
    ],
    engineering: [
      'There is one logistic model for each of minutes 8, 10, 12, 15, 18 and 20. A win chance is the draft’s part plus each lane’s gold lead times its slope, and a champion moves both: its strength at equal gold and how much its gold is worth next to its role’s. Those champion terms have zero-mean priors whose spread is estimated from the data, so a rarely played champion stays near the average. The training is hand-written in NumPy, Newton steps on the full Hessian, and each model exports its covariance with it.',
      'Serving needs only FastAPI, Pydantic and NumPy. A win chance gets its 95% interval from that covariance, and a lane’s effect counts as sure only when its interval leaves out zero. Before a game, the lane to watch is named alone only when it comes out biggest in at least 75% of draws from the model’s uncertainty; otherwise a second lane is named with it. Percentiles against your role come from 201 precomputed quantiles per role and minute, about 41,000 to 44,000 players each, instead of a 130 MB CSV.',
      'The Riot client is thread-safe and keeps to each key’s limits, 20 requests a second and 100 every two minutes, keeping each player’s ID with the key that issued it. A 429 waits for Retry-After, server errors back off, cache files are written atomically, and when no key works the site falls back to cached data and says so. The timeline is SVG drawn by hand, with no chart library. The site sits behind a Cloudflare Worker that forwards to Vercel, and CI runs the backend tests, svelte-check and the build.',
    ],
    typefaces: ['Mona Sans', 'Geist Mono'],
    palette: ['#08090B', '#F6F7F9', '#62B2FF', '#FF7566', '#1768D8'],
    language: 'English and Spanish',
    accent: { light: '#1768D8', dark: '#62B2FF', onLight: '#FFFFFF', onDark: '#08090B' },
    main: {
      ...themed(
        'lol-main',
        'LoLImpact match view, on the demo of Felix’s real games: a note that the games are a demo, the record of the last 20 games and a strip of them, each with a one-word story such as Win, comeback or Loss, behind early; the open game, a Vex win in mid lane, 17/6/10 in 30 minutes, says “You won mainly through mid lane.” and below it that mid was 3.4k gold ahead at minute 20, worth about +30% win chance, between +26 and +33.',
      ),
      tape: 'lolimpact',
    },
    callouts: [
      { x: 52, y: 29.4, text: 'Every game gets a short story, read from how its win chance moved.' },
      { x: 30, y: 67, text: 'The conclusion comes first: which lane decided the game, in plain words.' },
      { x: 37, y: 13, text: 'Without a production Riot key the site opens on a demo of real games, the other players anonymized.' },
    ],
    gallery: [
      themed('lol-draft', 'LoLImpact draft view after a random draft: The lanes to watch: top lane and the jungle. A 1.8k gold lead in top at minute 15 moves an even game by about 17%, the draft gives your team 61% with even gold, and the Rift on the right shows the ten champions in their lanes, with the win chance at even gold for each minute above it.', { caption: 'What the draft can decide' }),
      themed('lol-mobile', 'LoLImpact on a phone: the demo note, the games strip, Your Vex with its result and score, and “You won mainly through mid lane.” with what each lane was worth.', { phone: true, caption: 'On a phone' }),
    ],
  },
  {
    id: 'portfolio',
    short: 'The site you’re on, and how it opens the others',
    name: 'This portfolio',
    face: 'face-archivo',
    year: '2026',
    tagline:
      'A portfolio that shows its products running. Four previews are recordings of the real app that become the app under your pointer, three play the product’s film, and any of them opens in a window.',
    proof: 'Main-thread time while a preview plays cut from 63 to 74% down to under 15%',
    live: 'https://felix.medanolabs.com/',
    source: 'https://github.com/Felichz/portfolio-felix',
    role: 'Solo: design, frontend and the recording pipeline',
    stack: ['Astro', 'TypeScript', 'Hand-written CSS', 'Custom elements', 'Web Animations API', 'View Transitions', 'Puppeteer and the Chrome DevTools Protocol', 'Cloudflare Workers'],
    scale: ['About 8,700 lines of TypeScript, Astro and CSS, and 6,400 in scripts', '10 components', '7 previews: 4 recorded apps and 3 product films', 'Light and dark'],
    story: [
      'I wanted the portfolio to be one of the projects, not only the frame around them. It behaves like a desktop app: one window, sections that move one at a time, and a soft light that takes the color of whatever you’re looking at.',
      'The products are the point. Where a product can run in a browser on its own, its preview is a recording of the app itself, light enough to load in a moment and sharp at any size, and under your pointer the real app takes over where the recording was. That is KatArch, PlaySync, LoLImpact and this site. KnowGraph and LifeUI need a language model of the visitor’s own, so their previews play their product films, and BondiUY’s plays its film too, with the demo on its own site. A preview’s green light opens it in a window, and the theme toggle switches the site and every app in it together.',
      'Getting there meant teaching each product to be recorded and to start from a saved moment, including two that need a server behind them. Every change stayed only if it measured better than what it replaced, on the same machine.',
    ],
    highlights: [
      'One window, one gesture',
      'A theme switch that spreads',
      'Measured, not assumed',
    ],
    engineering: [
      'The page never scrolls as a whole. One gesture moves one section, whether it comes from a wheel, a trackpad, the keys or a link, and anything inside a section that can still scroll goes first. A trackpad keeps sending its inertia for a second or more after the fingers leave, so the rest of a gesture that already turned the page is spent, and a flick the other way starts a new one.',
      'Each preview runs in a stage, a small document the page embeds and talks to only through messages, so a recording, a live app and a film look the same to the page. An app boots only after your first move on the page, when your pointer rests on its preview, and one you leave is paused with its clock stopped.',
      'Effects stayed only when a Chrome trace said they could. The theme switch is a circle that spreads from the toggle; moved by transforms instead of an animated clip, it went from about 50 to about 130 frames a second on a 240 Hz laptop. A window flies as a picture over a still of the page, and the running app fades in as it lands. On a browser’s first visit the showcase is drawn once, out of sight, while you rest on the intro, which took the longest pause in the first scroll down from 151 to 298 ms to 26 to 66 ms.',
    ],
    deepDive: {
      title: 'From a video of the app to the app',
      intro: 'Every product preview here used to be a pair of videos. The question was whether it could be the product itself, without making the page heavier or slower, and what to show for the products that can’t run here.',
      steps: [
        {
          title: 'Record',
          body: 'A script uses each app the way a person would, and a recorder writes down what the screen shows at every moment.',
        },
        {
          title: 'Replay',
          body: 'The preview plays that recording back with the app’s own styles, so it looks exactly like the app, in either theme, at a fraction of a video’s size.',
        },
        {
          title: 'Go live',
          body: 'Once you start using the page, the real app loads quietly behind its preview and follows along. When your pointer arrives, the app takes over on the same frame, in the same state.',
        },
        {
          title: 'Bring the backend',
          body: 'Two products need more than a browser: a game stats API and a shared watch room. What they need from a server is recorded too, so they work here without one.',
        },
        {
          title: 'Or play the film',
          body: 'KnowGraph and LifeUI need a language model of the visitor’s own, so their previews play their product films, and so does BondiUY’s. The window plays the same film on the same clock, so opening it doesn’t start it over.',
        },
        {
          title: 'Open in a window',
          body: 'The green light grows the preview into a window over the page. The picture flies first and the running app fades in as it lands, with nothing reloaded. Closing it puts the app back in its preview.',
        },
        {
          title: 'Measure',
          body: 'Each step had to win a side-by-side measurement on the same machine before it stayed, and the apps load only after your first move on the page, so the first visit stays light.',
        },
      ],
      numbers: [
        { value: '152 KB', label: 'the four recordings of live apps, gzipped, each one playing in both themes' },
        { value: 'Under 15%', label: 'main-thread time while a preview plays, from 63 to 74% before the stages' },
        { value: '~130 fps', label: 'in the theme circle, moved by transforms, from about 50 (240 Hz laptop)' },
        { value: '26 to 66 ms', label: 'longest pause in the first scroll on a first visit, from 151 to 298 ms' },
      ],
    },
    typefaces: ['Archivo', 'Newsreader'],
    palette: ['#F2F1ED', '#0A0A0C', '#111114', '#0D7A5F', '#5FD6B0'],
    language: 'English',
    accent: { light: '#0D7A5F', dark: '#5FD6B0', onLight: '#FFFFFF', onDark: '#04140F' },
    main: {
      ...themed('portfolio-main', 'This portfolio’s Intro: the name set in Archivo, the role and a short lede, four strengths, and the portrait on the right.'),
      tape: 'portfolio',
    },
    callouts: [
      { x: 32.5, y: 20.7, text: 'The name is set one letter at a time, and widens toward the pointer along Archivo’s width axis.' },
      { x: 3, y: 42.3, text: 'One gesture moves one section. These dots are the only navigation chrome.' },
      { x: 75.2, y: 31.6, text: 'Two portraits, one per edition; the other one loads only after your first move on the page, ready for a theme switch.' },
    ],
    gallery: [
      themed('portfolio-work', 'The work showcase with KatArch selected: its preview, a recording of the course’s player, with the transcript open beside the video.', { caption: 'A recording in the showcase' }),
      themed('portfolio-thaw', 'KatArch open in a window over the portfolio, which dims behind it, with links to the case study, the website and the source below.', { caption: 'An app in its window' }),
      themed('portfolio-case', 'A case study overview: LifeUI’s name, facts and actions next to its preview.', { caption: 'A case study' }),
      themed('portfolio-mobile', 'This portfolio’s Intro on a phone, with the tab bar at the bottom.', { phone: true, caption: 'On a phone' }),
    ],
  },
];

export const byId = (id: string) => projects.find((p) => p.id === id);
