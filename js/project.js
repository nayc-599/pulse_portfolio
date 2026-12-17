// Project page: threshold slider demo.
// The samples themselves live as data attributes on the static markup
// (project.html) so there is one copy of the demo dataset, not two.

const slider = document.querySelector('#thr');
const bars = document.querySelectorAll('.threshold-bar');

if (slider && bars.length) {
  const samples = Array.from(bars).map((el) => ({
    fill: el.querySelector('.threshold-bar__fill'),
    v: Number(el.dataset.v),
    pain: el.dataset.pain === '1',
  }));
  const totalPain = samples.filter((s) => s.pain).length;

  const labelEl = document.querySelector('[data-threshold-label]');
  const firedEl = document.querySelector('[data-fired]');
  const missedEl = document.querySelector('[data-missed]');
  const falsesEl = document.querySelector('[data-falses]');
  const verdictEl = document.querySelector('[data-verdict]');

  function render() {
    const thr = Number(slider.value);
    let fired = 0, missed = 0, falses = 0;
    samples.forEach((s) => {
      const fires = s.v >= thr;
      if (fires) fired++;
      if (s.pain && !fires) missed++;
      if (!s.pain && fires) falses++;
      s.fill.style.height = Math.round(s.v * 100) + '%';
      s.fill.style.background = fires ? 'var(--amber)' : 'rgba(var(--amber-dim-rgb),0.3)';
      s.fill.style.borderTop = '2px solid ' + (s.pain ? (fires ? 'var(--amber)' : 'var(--amber-dim)') : 'transparent');
    });

    if (labelEl) labelEl.textContent = 'Threshold ' + thr.toFixed(2);
    if (firedEl) firedEl.textContent = String(fired);
    if (missedEl) missedEl.textContent = String(missed);
    if (falsesEl) falsesEl.textContent = String(falses);
    if (verdictEl) {
      const count = (n, one, many) => n + ' ' + (n === 1 ? one : many);
      const alarms = count(falses, 'false alarm', 'false alarms');
      let verdict;
      if (thr <= 0.3) {
        verdict = 'Almost everything sets off an alert, even sneezes, yawns and moving in bed. Nurses may end up muting the alerts.';
      } else if (missed === 0) {
        verdict = 'Every labelled pain event is caught, but there are ' + alarms + '. Nurses may stop trusting the alerts.';
      } else if (falses === 0) {
        verdict = 'There are no false alarms, but ' + (missed === totalPain ? 'all ' + totalPain : missed + ' of ' + totalPain) + ' pain events are missed, so no alert goes out for them.';
      } else {
        verdict = 'There ' + (falses === 1 ? 'is ' : 'are ') + alarms + ' and ' + count(missed, 'missed pain event', 'missed pain events') + '. No setting gives zero of both. For now, we think 0.65 is the best balance.';
      }
      verdictEl.textContent = verdict;
    }
  }

  slider.addEventListener('input', render);
  render();
}
