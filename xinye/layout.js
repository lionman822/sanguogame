const paneButtons = document.querySelectorAll('[data-pane]');
const roomButtons = document.querySelectorAll('[data-room]');

function switchView(buttons, key, selected) {
 for (const button of buttons) {
  const id = button.dataset[key];
  const active = id === selected;
  button.setAttribute('aria-pressed', String(active));
  $(id).hidden = !active;
 }
}

function openSection(id) {
 const target = $(id);
 const pane = target.closest('.pane');
 if (!pane) return;
 switchView(paneButtons, 'pane', pane.id);
 const scroll = $('panelScroll');
 const section = target.closest('section') || target;
 scroll.scrollTop = 0;
 if (matchMedia('(max-width: 900px)').matches) {
  if (target === pane) $('ledger').scrollIntoView({block:'start'});
  else section.scrollIntoView({block:'start'});
 } else if (target !== pane) {
  scroll.scrollTop = section.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 12;
 }
}
for (const button of paneButtons) button.onclick = () => openSection(button.dataset.pane);
$('headline').onclick = () => openSection('news');
$('goInn').onclick = () => $('enterInn').click();
for (const button of roomButtons) {
 button.onclick = () => {
  switchView(roomButtons, 'room', button.dataset.room);
  $('innRoom').scrollTop = 0;
 };
}
$('innRoom').addEventListener('close', () => {
 switchView(roomButtons, 'room', 'counter');
 $('innRoom').scrollTop = 0;
});
$('zoomMap').onclick = () => {
 const view = $('mapscroll');
 const zoomed = view.classList.toggle('zoomed');
 $('zoomMap').textContent = zoomed ? '全城视图' : '放大地图';
 $('zoomMap').setAttribute('aria-pressed', String(zoomed));
 const actor = agents[selected];
 view.scrollLeft = view.scrollWidth * actor.x/100 - view.clientWidth/2;
 view.scrollTop = view.scrollHeight * actor.y/100 - view.clientHeight/2;
};
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && !inn.open && focusPerson) $('dismissIntent').click();
});
