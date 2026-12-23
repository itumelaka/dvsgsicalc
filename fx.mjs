// 3D loading, welcome, success and question popups. All text goes in as text, never as HTML.
const $ = id => document.getElementById(id);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const egg = '<div class="egg3d"><i class="shell bottom back"></i><span class="bird">🐓</span><i class="shell bottom"></i><i class="shell top"></i></div>';

document.body.insertAdjacentHTML('beforeend', `
<div class="fx fx-load" id="fxLoad" role="status" hidden><div class="stage" aria-hidden="true">${egg}<i class="ground"></i></div><p id="fxLoadText"></p></div>
<div class="fx fx-reveal" id="fxReveal" role="status" hidden><i class="flash"></i><div class="stage" aria-hidden="true"><div class="bits">${'<i></i>'.repeat(18)}</div>${egg}</div><p>Jom mula di</p><b id="fxRevealName"></b></div>
<div class="fx-done" id="fxDone" role="status" hidden><div class="done-card"><span class="tick" aria-hidden="true">✓</span><strong id="fxDoneTitle"></strong><span id="fxDoneText"></span></div></div>
<dialog class="fx-ask" id="fxAsk" aria-labelledby="fxAskTitle"><span class="ask-icon" id="fxAskIcon" aria-hidden="true"></span><h2 id="fxAskTitle"></h2><p id="fxAskText"></p><div class="ask-buttons"><button class="btn" id="fxNo" type="button"></button><button class="btn red" id="fxYes" type="button"></button></div></dialog>`);

[...document.querySelectorAll('.bits i')].forEach((bit, index) => {
  const angle = index / 18 * Math.PI * 2;
  const far = 150 + index * 53 % 110;
  bit.style.setProperty('--x', Math.round(Math.cos(angle) * far) + 'px');
  bit.style.setProperty('--y', Math.round(Math.sin(angle) * far) + 'px');
  bit.style.setProperty('--z', index * 71 % 260 + 'px');
  bit.style.setProperty('--r', index * 97 % 720 + 'deg');
});

let loadTimer;
export function loading(text) {
  clearTimeout(loadTimer);
  if (!text) {
    $('fxLoad').hidden = true;
    return;
  }
  $('fxLoadText').textContent = text;
  // Quick answers should not flash an overlay.
  loadTimer = setTimeout(() => { $('fxLoad').hidden = false; }, 180);
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const painted = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

// Resolves when the named animation has really finished; the timer only covers a browser that never says so.
function finished(name, limit) {
  const box = $('fxReveal');
  return new Promise(resolve => {
    const stop = () => {
      clearTimeout(timer);
      box.removeEventListener('animationend', heard);
      resolve();
    };
    const heard = event => { if (event.animationName === name) stop(); };
    const timer = setTimeout(stop, limit);
    box.addEventListener('animationend', heard);
  });
}

let show = 0;
// One stage at a time: a slow phone makes the show longer, never shorter.
export async function reveal(name) {
  const box = $('fxReveal');
  const page = document.body.classList;
  const current = ++show;
  const over = () => current !== show;
  page.remove('enter');
  if (calm()) return;
  const play = async (stage, animation, limit) => {
    await painted();
    if (over()) return;
    const end = animation && finished(animation, limit);
    box.dataset.stage = stage;
    await end;
  };
  box.onclick = null;
  box.dataset.stage = 'ready';
  $('fxRevealName').textContent = name;
  box.hidden = false;
  await wait(400); // The phone keyboard slides away and the picture is prepared.
  await play('drop', 'drop', 4000);
  await play('shake', 'shake', 5000);
  await play('pop', 'leap', 6000);
  if (over()) return;
  let skip;
  const tapped = new Promise(resolve => { skip = resolve; });
  box.onclick = skip; // Only once the rooster is out.
  await Promise.race([wait(1500), tapped]);
  if (over()) return;
  page.add('enter');
  await play('out', 'fx-out', 2500);
  if (!over()) box.hidden = true;
}

let doneTimer;
// Does not block typing: the next bird can be entered while this is showing.
export function done(title, text, range = 'in') {
  clearTimeout(doneTimer);
  $('fxDone').hidden = true;
  $('fxDoneTitle').textContent = title;
  $('fxDoneText').textContent = text;
  $('fxDone').dataset.range = range;
  void document.body.offsetWidth;
  $('fxDone').hidden = false;
  doneTimer = setTimeout(() => { $('fxDone').hidden = true; }, 1900);
}

export function ask({ icon = '⚠️', title, text, yes = 'OK', no = '' }) {
  const box = $('fxAsk');
  if (box.open) box.close();
  $('fxAskIcon').textContent = icon;
  $('fxAskTitle').textContent = title;
  $('fxAskText').textContent = text;
  $('fxYes').textContent = yes;
  $('fxNo').textContent = no;
  $('fxNo').hidden = !no;
  return new Promise(resolve => {
    let answer = false;
    $('fxYes').onclick = () => { answer = true; box.close(); };
    $('fxNo').onclick = () => box.close();
    box.addEventListener('close', () => resolve(answer), { once: true });
    box.showModal();
    (no ? $('fxNo') : $('fxYes')).focus();
  });
}

export function flip(element) {
  if (!calm()) element.animate?.([{ transform: 'perspective(400px) rotateX(-95deg)' }, { transform: 'perspective(400px) rotateX(18deg)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
}
