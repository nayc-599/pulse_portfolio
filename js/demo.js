// Home page "See it working": the video shows its still with one play button
// over it. Pressing it hands over to the browser's own controls. Nothing
// plays by itself; without JavaScript the browser's controls show from the
// start.

const stage = document.querySelector('[data-demo]');

if (stage) {
  const video = stage.querySelector('[data-demo-video]');
  const play = stage.querySelector('[data-demo-play]');
  video.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => {
    video.controls = true;
    play.hidden = true;
    video.focus({ preventScroll: true });
    video.play().catch(() => { /* the controls are there to try again */ });
  });
}
