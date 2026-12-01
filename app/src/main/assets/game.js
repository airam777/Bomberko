(() => {
  const status = document.getElementById('status');
  const game = document.getElementById('game');
  let player;
  // A key remains down until every pointer holding its button has released it.
  const heldPointers = new Map();

  const keyInfo = key => {
    if (key === 'ArrowLeft') return {key:'ArrowLeft', code:'ArrowLeft', keyCode:37};
    if (key === 'ArrowRight') return {key:'ArrowRight', code:'ArrowRight', keyCode:39};
    if (key === 'ArrowUp') return {key:'ArrowUp', code:'ArrowUp', keyCode:38};
    if (key === 'ArrowDown') return {key:'ArrowDown', code:'ArrowDown', keyCode:40};
    if (key === 'Delete') return {key:'Delete', code:'Delete', keyCode:46};
    if (key === 'Tab') return {key:'Tab', code:'Tab', keyCode:9};
    return {key, code:'Key' + key.toUpperCase(), keyCode:key.toUpperCase().charCodeAt(0)};
  };

  function send(key, type) {
    if (!player) return;
    const k = keyInfo(key);
    // Ruffle only accepts keyboard input while its player element has focus.
    player.focus();
    const event = new KeyboardEvent(type, {
      key:k.key, code:k.code, keyCode:k.keyCode, which:k.keyCode,
      bubbles:true, cancelable:true, composed:true, repeat:false
    });
    // Ruffle listens at window level and filters events using its focus state.
    window.dispatchEvent(event);
  }

  function press(key, pointerId) {
    let pointers = heldPointers.get(key);
    if (!pointers) {
      pointers = new Set();
      heldPointers.set(key, pointers);
      send(key, 'keydown');
    }
    pointers.add(pointerId);
  }

  function release(key, pointerId) {
    const pointers = heldPointers.get(key);
    if (!pointers) return;
    pointers.delete(pointerId);
    if (pointers.size === 0) {
      heldPointers.delete(key);
      send(key, 'keyup');
    }
  }

  window.releaseAllKeys = () => {
    for (const key of heldPointers.keys()) send(key, 'keyup');
    heldPointers.clear();
  };

  document.querySelectorAll('[data-key]').forEach(button => {
    const key = button.dataset.key;
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press(key, event.pointerId);
      if (key === 'Tab' || key === 'Delete') window.bomberAudio?.bombPlaced();
      else window.bomberAudio?.unlock();
    });
    const finish = event => release(key, event.pointerId);
    button.addEventListener('pointerup', finish);
    button.addEventListener('pointercancel', finish);
    button.addEventListener('lostpointercapture', finish);
    button.addEventListener('contextmenu', event => event.preventDefault());
  });

  document.getElementById('reload').addEventListener('click', () => location.reload());
  window.addEventListener('blur', window.releaseAllKeys);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) window.releaseAllKeys();
  });

  try {
    window.RufflePlayer = window.RufflePlayer || {};
    window.RufflePlayer.config = {
      autoplay:'on', splashScreen:false, backgroundColor:'#101820',
      unmuteOverlay:'hidden', allowScriptAccess:false, letterbox:'on'
    };
    const ruffle = window.RufflePlayer.newest();
    player = ruffle.createPlayer();
    player.tabIndex = 0;
    player.style.width = '100%';
    player.style.height = '100%';
    game.appendChild(player);
    player.ruffle().load('bomberman.swf').then(() => {
      player.focus();
      status.textContent = 'Hra načítaná · Hráč 1: šípky + bomba · Hráč 2: WASD + bomba';
      setTimeout(() => status.style.opacity = '0', 7000);
    }).catch(error => {
      status.textContent = 'Hru sa nepodarilo spustiť: ' + error;
    });
    player.addEventListener('loadedmetadata', () => { status.textContent = 'Bomberko'; });
  } catch (error) {
    status.textContent = 'Chyba prehrávača: ' + error.message;
  }
})();