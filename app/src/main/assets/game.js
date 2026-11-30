(() => {
  const status = document.getElementById('status');
  const game = document.getElementById('game');
  let player;
  const active = new Map();
  const keyInfo = key => {
    if (key === 'ArrowLeft') return {key:'ArrowLeft', code:'ArrowLeft', keyCode:37};
    if (key === 'ArrowRight') return {key:'ArrowRight', code:'ArrowRight', keyCode:39};
    if (key === 'ArrowUp') return {key:'ArrowUp', code:'ArrowUp', keyCode:38};
    if (key === 'ArrowDown') return {key:'ArrowDown', code:'ArrowDown', keyCode:40};
    if (key === 'Delete') return {key:'Delete', code:'Delete', keyCode:46};
    if (key === 'Tab') return {key:'Tab', code:'Tab', keyCode:9};
    return {key, code:'Key'+key.toUpperCase(), keyCode:key.toUpperCase().charCodeAt(0)};
  };
  function send(key, type) {
    if (!player) return;
    const k = keyInfo(key);
    const ev = new KeyboardEvent(type, {key:k.key, code:k.code, keyCode:k.keyCode, which:k.keyCode, bubbles:true, cancelable:true});
    player.dispatchEvent(ev);
    document.dispatchEvent(new KeyboardEvent(type, {key:k.key, code:k.code, keyCode:k.keyCode, which:k.keyCode, bubbles:true, cancelable:true}));
  }
  function press(key) { if (!active.has(key)) { active.set(key, true); send(key,'keydown'); } }
  function release(key) { if (active.has(key)) { active.delete(key); send(key,'keyup'); } }
  window.releaseAllKeys = () => [...active.keys()].forEach(release);
  document.querySelectorAll('[data-key]').forEach(button => {
    const key = button.dataset.key;
    button.addEventListener('pointerdown', e => { e.preventDefault(); button.setPointerCapture(e.pointerId); press(key); });
    ['pointerup','pointercancel','lostpointercapture','pointerleave'].forEach(name => button.addEventListener(name, e => { if (name !== 'pointerleave' || !button.hasPointerCapture(e.pointerId)) release(key); }));
    button.addEventListener('contextmenu', e => e.preventDefault());
  });
  document.getElementById('reload').addEventListener('click', () => location.reload());
  window.addEventListener('blur', window.releaseAllKeys);
  try {
    window.RufflePlayer = window.RufflePlayer || {};
    window.RufflePlayer.config = {autoplay:'on', splashScreen:false, backgroundColor:'#101820', unmuteOverlay:'hidden', allowScriptAccess:false, letterbox:'on'};
    const ruffle = window.RufflePlayer.newest();
    player = ruffle.createPlayer();
    player.style.width='100%'; player.style.height='100%';
    game.appendChild(player);
    player.ruffle().load('bomberman.swf').then(() => { status.textContent='Hra načítaná · Hráč 1: WASD + Delete · Hráč 2: šípky + Tab'; setTimeout(()=>status.style.opacity='0',7000); }).catch(err => { status.textContent='Hru sa nepodarilo spustiť: '+err; });
    player.addEventListener('loadedmetadata', () => { status.textContent='Bomberko'; });
  } catch (e) { status.textContent='Chyba prehrávača: '+e.message; }
})();
