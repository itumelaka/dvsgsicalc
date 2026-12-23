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

let revealTimer;
export function reveal(name) {
  const page = document.body.classList;
  page.remove('enter');
  if (calm()) return;
  const finish = () => {
    clearTimeout(revealTimer);
    $('fxReveal').hidden = true;
  };
  $('fxRevealName').textContent = name;
  $('fxReveal').hidden = false;
  // End with the animation itself: a clock runs ahead on a phone that starts drawing late.
  $('fxReveal').onanimationend = event => { if (event.animationName === 'fx-out') finish(); };
  const shown = performance.now();
  $('fxReveal').onclick = () => {
    if (performance.now() - shown < 900) return; // The second half of a double tap is not a skip.
    finish();
    page.remove('enter');
  };
  void document.body.offsetWidth; // Restart the animation on every visit.
  page.add('enter');
  clearTimeout(revealTimer);
  revealTimer = setTimeout(finish, 12000); // Only if the browser never reports the end.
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
