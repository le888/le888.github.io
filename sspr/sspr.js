(() => {
  const comparison = document.getElementById('comparison');
  const range = document.getElementById('compare-range');
  if (!comparison || !range) return;
  const off = document.getElementById('compare-off');
  const on = document.getElementById('compare-on');
  const caption = document.getElementById('compare-caption');
  const buttons = [...document.querySelectorAll('[data-scene]')];
  const scenes = {
    pools: {label:'Terraced pools', file:'pool'},
    gallery: {label:'Mirror gallery', file:'gallery'}
  };
  let active = 'pools';
  let generation = 0;
  const update = () => {
    comparison.style.setProperty('--split', range.value + '%');
    range.setAttribute('aria-valuetext', range.value + '% off, ' + (100 - Number(range.value)) + '% on');
  };
  range.addEventListener('input', update);
  document.querySelectorAll('[data-cut]').forEach(button => {
    button.addEventListener('click', () => {range.value = button.dataset.cut; update();});
  });
  async function switchScene(key) {
    if (!scenes[key]) return;
    if (key === active) {
      ++generation;
      caption.textContent = scenes[active].label + ' · left disabled, right Shared Array. Drag or use arrow keys.';
      return;
    }
    const currentGeneration = ++generation;
    const scene = scenes[key];
    caption.textContent = 'Loading ' + scene.label.toLowerCase() + '…';
    const sources = ['off','on'].map(mode => 'assets/' + scene.file + '-' + mode + '.webp');
    try {
      await Promise.all(sources.map(src => { const img = new Image(); img.src = src; return img.decode(); }));
      if (currentGeneration !== generation) return;
      off.src = sources[0]; on.src = sources[1];
      off.alt = scene.label + ' on iPhone 12, SSPR disabled';
      on.alt = 'Same ' + scene.label.toLowerCase() + ' on iPhone 12, SSPR enabled';
      active = key;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scene === key)));
      range.value = '50'; update();
      caption.textContent = scene.label + ' · left disabled, right Shared Array. Drag or use arrow keys.';
    } catch (error) {
      if (currentGeneration === generation) caption.textContent = 'Could not load that comparison. The previous scene is still displayed.';
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => switchScene(button.dataset.scene)));
  update();
})();
