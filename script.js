const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!expanded));
  menuButton.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !expanded);
});
nav.addEventListener('click', event => {
  if (event.target.closest('a')) {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();

const form = document.querySelector('#contact-form');
const status = document.querySelector('#form-status');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('button[type="submit"]');
  const payload = Object.fromEntries(new FormData(form).entries());
  button.disabled = true;
  button.querySelector('span:first-child').textContent = 'Sending…';
  status.className = 'form-status';
  status.textContent = 'Sending your message…';
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    let result = {};
    try { result = await response.json(); } catch {}
    if (!response.ok || !result.ok) {
      throw new Error(result.error || 'Your message could not be sent. Please try again.');
    }
    status.className = 'form-status success';
    status.textContent = result.message || 'Thanks! Your message has been sent.';
    form.reset();
  } catch (error) {
    status.className = 'form-status error';
    status.textContent = error.message === 'Failed to fetch'
      ? 'The contact service is offline. Please email y08.khushboo@gmail.com instead.'
      : error.message;
  } finally {
    button.disabled = false;
    button.querySelector('span:first-child').textContent = 'Send your message';
  }
});
