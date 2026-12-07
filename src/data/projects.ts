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
  highlights: { title: string; body: string }[];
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
    stack: ['Astro', 'React islands', 'TypeScript', 'HyperFrames', 'GSAP', 'ElevenLabs', 'Cloudflare R2'],
    scale: ['120 commits', '17 blocks, 73 minutes', '102 animated scenes', 'Spanish and English'],
    story: [
      'I wanted to learn software architecture from real cases instead of a textbook. The Architecture Katas, presented by Neal Ford and Mark Richards, are a contest where teams design a system from a real request and a jury picks the winner. The course is built from what the twelve winning teams left in writing, and every case in it comes from one of them.',
      'It runs in two acts. The first is how a decision is made: what makes it architectural, which qualities matter, how a trade-off gets written down. The second walks the territory, one region per block, with the families of solutions that exist there and two winners who chose differently. One rule holds throughout: no concept appears before the case that needs it.',
    ],
    highlights: [
      {
        title: 'Scenes timed to the voice',
        body: 'Each block is a HyperFrames composition, HTML animated with GSAP. Animations are anchored to words of the narration instead of fixed seconds, so when a take is regenerated the scene follows the new timing.',
      },
      {
        title: 'Captions drawn by the player',
        body: 'Subtitles are not burned into the video. The player draws them from word timings, marking each word as it is spoken, in the size and style the viewer picks and keeps.',
      },
      {
        title: 'One player, two languages',
        body: 'Sections on the progress bar, a transcript that follows the narration and seeks on click, keyboard controls and saved progress. Switching the language swaps the video and picks up at the same point of the block.',
      },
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
    id: 'knowgraph',
    short: 'Interview prep as a map of 142 concepts',
    name: 'KnowGraph',
    face: 'face-bricolage',
    year: '2026',
    tagline:
      'Senior React and Rails interview prep as a map of 142 concepts. Each one is read, explained from memory, and graded by an AI against a rubric.',
    proof: '167 commits, 142 concepts and 266 links, 10 ADRs, 48 Playwright tests',
    live: 'https://knowgraph.medanolabs.com/',
    liveNote: 'It needs your own LLM, so it runs on your machine: the website has the demo video, the Windows download and the source.',
    source: 'https://github.com/Felichz/KnowGraph',
    role: 'Solo: product, curriculum, design, frontend and AI gateway',
    stack: ['React 19', 'Vite', 'Node gateway', 'Zod', 'Server-sent events', 'IndexedDB', 'Mermaid', 'Playwright', 'Electron'],
    scale: ['167 commits', '142 concepts, 266 links', '10 ADRs', '48 Playwright tests'],
    story: [
      'I built it to prepare my own senior interviews. 142 concepts across React and Rails, linked by what you need to understand first. The map opens on one next step, and below it a heat grid of every concept: each cell fills with its area’s color as you master it. Studying a concept takes three steps: read it, explain it in your own words, then get it evaluated against a rubric. A Socratic mentor is one click away while you work.',
      'Scores run from 0 to 120. 100 means the base is covered and the concept counts as mastered; 101 to 120 is extra depth, marked with a star, there to push back on the grade inflation LLMs tend toward. Flashcards run on spaced repetition: each rating reschedules the card, and it comes back on the day it is due. Everything is local-first and bring-your-own-key: progress stays in IndexedDB, and the AI gateway never stores anything.',
    ],
    highlights: [
      {
        title: 'Graph layout without D3',
        body: 'Kahn topological ranking that tolerates cycles, then eight barycenter sweeps to cut edge crossings. Hovering a node lights its whole prerequisite chain and what it unlocks; a minimap keeps the rest of the curriculum in view.',
      },
      {
        title: 'Rendering JSON as it streams',
        body: 'The evaluation arrives as structured JSON over SSE and is parsed incrementally, so rubric fields fill in while the model is still writing. Zod validates the final object.',
      },
      {
        title: 'A headless core',
        body: 'A framework-free controller wired to React through useSyncExternalStore replaced a 2,642-line App.jsx. Evaluations keep running in the background and stay in sync across tabs with BroadcastChannel.',
      },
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
    tagline: 'Same video, same second, from two different time zones. Create a room, share a code, and watch YouTube together while you chat.',
    proof: 'Server-owned clock, drift correction, one process and no database',
    live: 'https://playsync.medanolabs.com/',
    liveNote: 'Hosted on a free Render instance, so the first load can take up to a minute while it wakes up.',
    source: 'https://github.com/Felichz/PlaySync',
    role: 'Solo: product, design, frontend and realtime server',
    stack: ['React 19', 'TypeScript', 'Vite', 'Node (node:http + ws)', 'YouTube IFrame API', 'PWA with Workbox', 'Render'],
    scale: ['~8,300 lines', 'One process, no database', '20-check two-client smoke test'],
    story: [
      'Everyone’s play, pause and seek stay locked while you chat, react and queue up the next video. The video never touches the server: each client streams straight from YouTube, and only small sync and chat messages go through the room.',
      'The server owns the clock. It stores a position and when it last changed, and clients estimate server time NTP-style, discarding samples from throttled background tabs. A reconcile loop only seeks when drift passes 1.5 seconds, and waits 2.5 seconds after a local action so the player never fights its own echo.',
    ],
    highlights: [
      {
        title: 'Permissions on the server',
        body: 'Host, control and viewer roles are enforced server-side. The host survives a reload through a per-browser ID and hands over to the longest-present guest after a 60-second grace period.',
      },
      {
        title: 'A Google Drive streaming proxy',
        body: 'Gets past Drive’s virus-scan page, forwards Range headers so seeking works, re-resolves expiring URLs, and cuts stalled streams after 12 seconds.',
      },
      {
        title: 'Hardened by default',
        body: 'Every intent is validated, chat is rate limited, messages are capped at 16 KB, static serving blocks path traversal, and blocked autoplay on iOS turns into a clear tap-to-play state.',
      },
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
    tagline: 'A local AI harness for your life: a personal assistant and coach that runs on your own machine, puts your plans on the calendar only after your yes, and remembers what you told it.',
    proof: '277 commits, 440 tests, CI on every push, light and dark',
    live: 'https://lifeui.medanolabs.com/',
    source: 'https://github.com/Felichz/life-ui',
    role: 'Solo: product, design system, frontend and tests',
    stack: ['React 18', 'TypeScript (strict)', 'Vite', 'Tailwind with CSS-variable tokens', 'Radix UI', 'Jest', 'Testing Library', 'Cypress', 'GitHub Actions'],
    scale: ['277 commits', '440 tests (Jest and Cypress)', '44 components', 'Light and dark'],
    story: [
      'Not a todo app, not a habit tracker, not a chatbot. LifeUI wraps a language model on your own machine with tools that change your day, notes on what you told it, and one rule held in code: nothing changes without your yes. Tell the coach about a goal and it looks things up, builds a roadmap and puts every session on your calendar. Each task ends with one question, did you complete it, and every yes moves its goal forward. No points, no streaks, no penalties.',
      'This year I rebuilt the whole interface from scratch to the standard of a tool like Linear, on top of a domain core that doesn’t know React exists. CI runs typecheck, lint with zero warnings, Jest, the build and Cypress on every push.',
    ],
    highlights: [
      {
        title: 'A core that doesn’t know React',
        body: 'Immutable state, subscriptions and managers in plain TypeScript. The UI reaches it through one adapter, and tests drive a real core instead of mocks.',
      },
      {
        title: 'Versioned persistence',
        body: 'Every load goes parse, validate, migrate through schema v1, v2 and v3, then sanitize. Legacy fields are archived rather than dropped, and JSON import runs through the same path.',
      },
      {
        title: 'One question, counted once',
        body: 'Closing a task asks only whether it was done. A roadmap counts its progress from those answers in the core, and the close, the bar and the coach read the same number. The typed i18n layer makes English and Spanish keep exactly the same keys.',
      },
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
      { x: 24.4, y: 88.8, text: 'Ask first, or Auto: in Auto each change goes through at once and can be undone.' },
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
    id: 'bondiuy',
    short: 'Bus trips across Montevideo, step by step',
    name: 'BondiUY',
    face: 'face-inter',
    year: '2026',
    tagline:
      'A bus companion for Montevideo: it plans the trip, follows the bus you are waiting for, and walks you through each step until you get off.',
    proof: 'Trips planned on the phone in 39 ms, 441 tests, Android and web, Spanish and English',
    live: 'https://bondiuy.medanolabs.com/',
    liveNote: 'The demo replays five trips recorded from Malvín, so it needs no GPS and no server. Time can be sped up to 30x.',
    source: 'https://github.com/Felichz/bondi-uy',
    role: 'Solo: product, trip planner, trip logic, map rendering, app and backend',
    stack: ['Flutter', 'Dart', 'Riverpod', 'RAPTOR on the phone', 'Cloudflare Workers', 'Montevideo bus API', 'OpenFreeMap vector tiles'],
    scale: ['118 commits', '441 tests', 'Seven styles, light and dark', 'Spanish and English'],
    story: [
      'In Montevideo the bus is called a bondi, and a trip on one is several steps: walk to a stop, wait, ride, get off at the right corner, walk again. The city publishes where every bus is. BondiUY plans the trip on the phone, over the day’s timetable and the city’s walkable streets, then follows it as it happens, one step on screen at a time.',
      'Most of the work is in the handover between steps. Your GPS and the bus reports arrive at their own pace, sometimes late or not at all, and from those samples the app has to decide when you reached the stop, when you boarded and when to get off. The trip logic lives in plain Dart with no Flutter imports, and the interface reads it through one state contract, so the same logic runs on a phone, in the tests and in this demo.',
    ],
    highlights: [
      {
        title: 'Planned on the phone',
        body: 'The day’s timetable and the walkable streets of Montevideo ship with the app, about 820 KB, and a RAPTOR search over them returns five options in 39 ms (median, on a mid-range Android phone). Against OpenTripPlanner 2.7 it gives the same earliest arrival within a minute in 98.7% of 2000 test trips. A small Cloudflare Worker only holds the city’s keys for the live buses and the address search.',
      },
      {
        title: 'It compares them for you',
        body: 'A search can return eight ways to get there, and a list of times and lines leaves the choice to you. BondiUY recommends the first to arrive and says in two lines what it wins and what it costs: “The first to arrive: 18:34, no changing, but another one walks 500 m and arrives 12 min later.” When the options really disagree, a button for each reason to choose (Arrive sooner, Walk less, Fewer transfers) goes to the one that wins it, and an option that another beats on every count says so.',
      },
      {
        title: 'Made to be heard, too',
        body: 'With a screen reader on, each step of the trip is read out when it changes, the bus minutes count down from ten, and on the bus it says how many stops are left. Every text color passes 4.5:1 on every background in all seven styles, and a test walks the whole trip at 200% text, failing on any cut line, unnamed button or target under 48 dp. Its own settings add bold text, high contrast at 7:1, reduced motion, vibration and a warning before your stop.',
      },
    ],
    typefaces: ['Roboto'],
    palette: ['#FFFFFF', '#111318', '#E0412F', '#2563EB', '#1E2128'],
    language: 'English and Spanish',
    accent: { light: '#C7361F', dark: '#FF6B57', onLight: '#FFFFFF', onDark: '#1A0705' },
    main: themed(
      'bondiuy-main',
      'BondiUY on a phone, in English: step 2 of 4, Wait for the D1, with the bus arriving in 2 minutes and 740 m away, a bar from the bus to your stop, the bus approaching along its route on the map, You’re at the stop, and the button I’m on the bus.',
      { device: true },
    ),
    callouts: [
      { x: 10, y: 21, text: 'The wait counts down from the bus’s live position and its distance to your stop.' },
      { x: 85, y: 62, text: 'Between reports the bus keeps moving along its route, but never past your stop.' },
      { x: 62, y: 95, text: 'The trip moves on by itself from the GPS, and one tap says you boarded if it hasn’t noticed yet.' },
    ],
    gallery: [
      moving(
        themed('bondiuy-film', 'BondiUY product film, 63 seconds, recorded from the real app in demo mode. It opens on the problem: eight ways to get across Montevideo in a plain list, and which one is best? Then the app: Tres Cruces is typed into the search, the suggestion is picked and the trip options appear, planned on the phone in 39 ms. A light walks down the options card, from the choices (Arrive sooner, Walk less) to the verdict to the trade-off, and one tap on each choice shows why each option wins. The trip then runs sped up, step by step: walk, wait for the 526, ride, walk, arrival. The options screen changes through the seven styles of its edition and two of the other one, then the accessibility options are turned on one by one: larger text, bold text and high contrast at 7:1. This frame shows the options card with the trade-off lit: but another one walks 500 m and arrives 12 min later.', { caption: 'From the search to the stop, compared for you' }),
        'bondiuy-film',
      ),
      themed('bondiuy-options', 'BondiUY trip options to Plaza Independencia: the recommended one, the first to arrive at 18:32, walk, D1 and walk, the D1 due in 6 minutes and 3 km away, the route on the map, five more options and Start trip.', { phone: true, caption: 'Choosing a trip' }),
      themed('bondiuy-ride', 'BondiUY riding the D1, step 3 of 4: 8 stops to go and 4 km to Ciudadela y Rincon, the next stop named, the bus moving along the red route on the map, and the button I got off.', { phone: true, caption: 'On the bus' }),
      themed('bondiuy-mobile', 'BondiUY home on a phone: Where to? over the map around home, and a demo card, Try a trip, offering recorded trips to Plaza Independencia and Terminal Tres Cruces.', { phone: true, caption: 'Home, with the demo trips' }),
    ],
  },
  {
    id: 'lolimpact',
    short: 'League win probability, minute by minute',
    name: 'LoLImpact',
    face: 'face-martian',
    wordmark: ['LOL', 'IMPACT'],
    year: '2026',
    tagline: 'Which lane decided your League game, and which enemy to watch before the next one starts.',
    proof: 'Six per-minute models, intervals on every number, no ML runtime in production',
    live: 'https://lolimpact.medanolabs.com/',
    liveNote: 'Riot hasn’t granted the public deploy a production API key yet, so it opens on a demo: 20 of Felix’s real games and one live game, captured on December 6, 2026 with a temporary key, the other players anonymized.',
    source: 'https://github.com/Felichz/LoL-Impact',
    role: 'Solo: product, statistics, design, frontend and backend',
    stack: ['Svelte 5', 'TypeScript', 'Vite', 'Python', 'FastAPI', 'numpy', 'scikit-learn', 'Riot API', 'Vercel'],
    scale: ['6 per-minute models', '~4,700 lines', '21 Svelte components', 'Dark and light'],
    story: [
      'A win-probability model for League of Legends, trained on recent Emerald+ LAS solo queue games. You load your Riot ID and each game opens with its conclusion: which lane decided it, how your team’s chances moved minute by minute, and which enemy was the biggest threat at each minute. Held-out accuracy climbs from 62.8% at minute 8 to 74.9% at minute 20.',
      'The hard part was honesty. A model with one slope per champion turned out to be unidentifiable, so slopes are grouped by role and champion class, and one finding survived the audit: an enemy marksman turns gold into wins faster than anyone else in their role. The draft tool and every game name that marksman as the win condition before the first minute. Everything else comes with its range, and a plain “not sure” where the data can’t tell.',
    ],
    highlights: [
      {
        title: 'One model per minute',
        body: 'Logistic models at minutes 8, 10, 12, 15, 18 and 20, trained on a time-based split with regularization picked on a validation slice. Each exports its full covariance matrix, computed from the Hessian.',
      },
      {
        title: 'Uncertainty without an ML runtime',
        body: 'Error bars come from the delta method at request time. Percentiles use 201 precomputed quantiles instead of a 130 MB CSV, so production only needs FastAPI, pydantic and numpy.',
      },
      {
        title: 'A Riot client that respects limits',
        body: 'Thread-safe rate limiting (20 per second, 100 per two minutes), key rotation tied to the key that issued each ID, Retry-After on 429, backoff on 5xx, atomic cache writes and a degraded mode.',
      },
    ],
    typefaces: ['Geist', 'Martian Mono'],
    palette: ['#0A0E14', '#EEF0F3', '#4FA3FF', '#FF4E5F', '#C8AA6E'],
    language: 'English and Spanish',
    accent: { light: '#7D6227', dark: '#C8AA6E', onLight: '#FFFFFF', onDark: '#0A0E14' },
    main: {
      ...themed(
        'lol-main',
        'LoLImpact match view, on the demo of Felix’s real games: recent games on the left, each with a one-word story such as Dominated or Lead lost; the open game, a Vex win, says “You won mainly through mid lane.” above a chart of the team’s win chance by minute, with its margin of error as a grey band.',
      ),
      tape: 'lolimpact',
    },
    callouts: [
      { x: 29.6, y: 21.4, text: 'Every game gets a short story, read from how its win chance moved.' },
      { x: 35, y: 64.6, text: 'The conclusion comes first: which lane decided the game, in plain words.' },
      { x: 50, y: 16, text: 'Without a production Riot key the site opens on a demo of real games, the other players anonymized.' },
    ],
    gallery: [
      moving(
        themed('lolimpact-film', 'LoLImpact product film, 46 seconds, on the demo of Felix’s real games: the landing’s Open the demo, a Vex win picked from the list that opens with “You won mainly through mid lane.”, the win chance by minute with its grey band, a click on minute 12 that ranks what each lane’s gold was worth then, and the enemy marksman named as the win condition. Then Draft fills both teams with one click and names the rival’s win condition, and Live opens a captured Challenger game with every champion ranked by what an early 2-0 is worth. This frame shows the verdict: You won mainly through mid lane, Mid 3.4k gold ahead at minute 20, worth about 26% win chance.', { caption: 'From a game to the next draft' }),
        'lolimpact-film',
      ),
      themed('lol-draft', 'LoLImpact draft tool after a random draft: ten champions with what a 1,000-gold lead on each is worth to their team, and below them the rival win condition, their marksman Ezreal.', { caption: 'Draft and win condition' }),
      themed('lol-mobile', 'LoLImpact on a phone: a Vex win opens with “You won mainly through mid lane.” above the win chance by minute.', { phone: true, caption: 'On a phone' }),
    ],
  },
  {
    id: 'portfolio',
    short: 'The site you’re on, and how it opens the others',
    name: 'This portfolio',
    face: 'face-archivo',
    year: '2026',
    tagline:
      'A portfolio that shows its products by running them: every preview is a recording of the real app, and under your pointer it becomes the app itself, in the same state.',
    proof: '17.7 MB of preview videos replaced by 216 KB of recordings, and every product live in its preview',
    live: 'https://felix.medanolabs.com/',
    source: 'https://github.com/Felichz/portfolio-felix',
    role: 'Solo: design, frontend and the recording pipeline',
    stack: ['Astro', 'TypeScript', 'Hand-written CSS', 'Custom elements', 'Web Animations API', 'View Transitions', 'Puppeteer and the Chrome DevTools Protocol', 'Vercel'],
    scale: ['~7,900 lines of TypeScript, Astro, CSS and scripts', '9 components', '6 tapes, 216 KB gzipped for the five products', 'Light and dark'],
    story: [
      'I wanted the portfolio to be one of the projects, not only the frame around them. It behaves like a desktop app: one window, sections that move one at a time, and a soft light that takes the color of whatever you’re looking at.',
      'The products are the point. A video can only show what an app looked like, so every preview here is a recording of the app itself, light enough to load in a moment and sharp at any size. Move your pointer onto one and the real app takes over where the recording was, ready to click. Its green light opens it in a window, still running, and the theme toggle switches the site and every app in it together.',
      'Getting there meant teaching each product to be recorded and to start from a saved moment, including the three that need a server behind them. Every change stayed only if it measured better than what it replaced, on the same machine.',
    ],
    highlights: [
      {
        title: 'One window, one gesture',
        body: 'The page never scrolls as a whole: each turn of the wheel moves one full section. Anything inside a section that can still scroll goes first, and the page waits for the wheel to rest before it moves again.',
      },
      {
        title: 'A theme switch that spreads',
        body: 'The new theme spreads in a circle from the toggle, over the page and the running apps alike, without restarting anything that was playing.',
      },
      {
        title: 'Measured, not assumed',
        body: 'Effects stayed only after a Chrome trace said they could. Moving the cursor light off a full-window canvas took the page from 82 to 235 fps, and the résumé PDF went from 27 soft-masked images to one.',
      },
    ],
    deepDive: {
      title: 'From a video of the app to the app',
      intro: 'Every product preview here used to be a pair of videos. The question was whether it could be the product itself, without making the page heavier or slower.',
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
          body: 'Three products need more than a browser: a game stats API, a study history and a shared watch room. What they need from a server is recorded too, so they work here without one.',
        },
        {
          title: 'Open in a window',
          body: 'The green light grows the preview into a window over the page, with the app still running and nothing reloaded. Closing it puts the app back in its preview.',
        },
        {
          title: 'Measure',
          body: 'Each step had to win a side-by-side measurement on the same machine before it stayed, and the apps load only after your first move on the page, so the first visit stays light.',
        },
      ],
      numbers: [
        { value: '216 KB', label: 'the five products’ recordings, gzipped, in place of 17.7 MB of video' },
        { value: '100', label: 'Lighthouse accessibility, best practices and SEO, in every run with live apps in place' },
        { value: '235 fps', label: 'with the cursor light on, after moving it off a full-window canvas (82 before)' },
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
      themed('portfolio-work', 'The work showcase with LifeUI selected: its preview, a tape of the app’s own DOM, is in the middle of the closing ritual.', { caption: 'A tape in the showcase' }),
      themed('portfolio-thaw', 'Opening LifeUI: the live preview grows into a window over the portfolio, which dims behind it.', { caption: 'Opening an app in place' }),
      themed('portfolio-case', 'A case study overview: LifeUI’s name, facts and actions next to its preview.', { caption: 'A case study' }),
      themed('portfolio-mobile', 'This portfolio’s Intro on a phone, with the tab bar at the bottom.', { phone: true, caption: 'On a phone' }),
    ],
  },
];

export const byId = (id: string) => projects.find((p) => p.id === id);
