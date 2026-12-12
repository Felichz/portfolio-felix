/**
 * Primes the GPU for the showcase. The first time a browser draws the showcase (its rail, its slides,
 * its recording), the GPU compiles the shaders for it, and the screen holds still meanwhile: about
 * 150 to 450 ms, which landed on the visitor's first scroll from the intro, as a scroll stuck halfway.
 * With those shaders compiled, the same scroll holds at most about 60 ms (a profile that had them
 * against an empty one, on the Windows laptop).
 *
 * So the showcase is drawn once beforehand, while the visitor rests on the intro: lifted out of the
 * deck to the same box, its content shown, under a veil of the page's own color that sits below the
 * room's light, so nothing on screen changes. Then it goes back as it was, its entrance still to come.
 * Once per page, only on a desktop deck that opened on the intro, and never while the visitor acts:
 * any input puts it back at once.
 */
export function initPrime() {
  const stage = document.querySelector<HTMLElement>('[data-deck]');
  const work = document.getElementById('work');
  const panels = stage ? [...stage.children].filter((p) => p.classList.contains('panel')) : [];
  if (!stage || !work || panels[0] === work) return;
  if (!matchMedia('(min-width: 761px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;

  const QUIET = 500; // ms without input before it runs
  const HOLD = 600; // ms it stays drawn: the shaders compile on its first frames
  let lastInput = 0;
  let done = false;
  let undo: (() => void) | undefined;

  const ready = () =>
    !done &&
    !document.hidden &&
    stage.scrollTop < 2 &&
    !stage.hasAttribute('data-moving') &&
    !work.hasAttribute('data-seen') &&
    !root.hasAttribute('data-lite') &&
    !root.hasAttribute('data-thawing') &&
    !root.hasAttribute('data-theme-switching');

  const prime = () => {
    if (!ready()) return;
    done = true;
    const box = work.getBoundingClientRect();
    const hole = document.createElement('div');
    hole.style.height = `${box.height}px`;
    const veil = document.createElement('div');
    veil.setAttribute('aria-hidden', 'true');
    // (Not quite opaque: a layer the GPU finds opaque hides what's under it, and nothing under it is drawn.)
    veil.style.cssText = 'position:fixed;inset:0;z-index:-2;background:var(--bg);opacity:0.999;pointer-events:none';
    const lift = document.createElement('style');
    lift.textContent = `#work{position:fixed!important;top:0;left:${box.left}px;width:${box.width}px;height:${box.height}px;z-index:-3;pointer-events:none!important}
#work [data-reveal]{opacity:1!important;transform:none!important}`;
    const still = document.createElement('style');
    still.textContent = '#work [data-reveal]{transition:none!important}';
    work.before(hole);
    document.body.append(veil);
    document.head.append(still, lift);
    let timer = 0;
    undo = () => {
      undo = undefined;
      clearTimeout(timer);
      lift.remove();
      hole.remove();
      veil.remove();
      // The entrance stays as it was, without a transition back to hidden.
      requestAnimationFrame(() => requestAnimationFrame(() => still.remove()));
    };
    timer = window.setTimeout(() => undo?.(), HOLD);
  };

  const onInput = (e: Event) => {
    if (e.type !== 'pointermove') undo?.();
    lastInput = performance.now();
  };
  const types = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'];
  // From the visitor's first input, like the page's other preparations: never at load.
  const start = () => {
    removeEventListener('pointermove', start, true);
    removeEventListener('pointerdown', start, true);
    removeEventListener('keydown', start, true);
    const tick = () => {
      if (done) return;
      if (performance.now() - lastInput < QUIET || !ready()) return void setTimeout(tick, 250);
      if ('requestIdleCallback' in window) requestIdleCallback(prime, { timeout: 1000 });
      else prime();
    };
    setTimeout(tick, QUIET);
  };
  for (const t of types) addEventListener(t, onInput, { capture: true, passive: true });
  for (const t of ['pointermove', 'pointerdown', 'keydown']) addEventListener(t, start, { capture: true, passive: true });
  // A deck that moves before it ran: the visitor scrolled first, and nothing is left to prime for.
  stage.addEventListener('scroll', () => (done ||= stage.scrollTop > 2), { passive: true });
}
