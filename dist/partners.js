(() => {
  const invite = document.getElementById('invitation');
  const openButton = document.getElementById('partner-open');
  const dismiss = invite.querySelector('.invite-close');
  const talk = document.getElementById('invite-talk');
  const back = document.getElementById('invite-back');
  const shownKey = 'jh-partner-invitation-v1';

  function changeView(contact) {
    document.getElementById('invite-front').hidden = contact;
    document.getElementById('invite-contact').hidden = !contact;
    invite.setAttribute('aria-labelledby', contact ? 'talk-title' : 'invite-title');
    invite.setAttribute('aria-describedby', contact ? 'talk-copy' : 'invite-copy');
    invite.scrollTop = 0;
    if (invite.open) {
      const focusTarget = contact ? invite : talk;
      focusTarget.focus({ preventScroll: true });
    }
  }
  function show() {
    if (document.querySelector('dialog[open]')) return;
    changeView(false);
    invite.showModal();
    invite.scrollTop = 0;
    try { sessionStorage.setItem(shownKey, '1'); } catch {}
  }
  openButton.addEventListener('click', show);
  talk.addEventListener('click', () => changeView(true));
  back.addEventListener('click', () => changeView(false));
  dismiss.onclick = document.getElementById('invite-browse').onclick = () => invite.close();
  invite.addEventListener('click', event => {
    if (event.target !== invite) return;
    const box = invite.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) invite.close();
  });
  // Show once per tab. An explicit preview link and the masthead always reopen it.
  let seen = false;
  try { seen = sessionStorage.getItem(shownKey) === '1'; } catch {}
  if (location.hash === '#partner' || (!location.hash && !seen)) show();
  window.addEventListener('hashchange', () => {
    if (location.hash === '#partner') show();
  });
})();
