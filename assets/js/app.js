document.addEventListener('DOMContentLoaded', function () {
  // Set one of these so the contact form can deliver messages.
  // FORMSPREE_ENDPOINT (e.g. 'https://formspree.io/f/xxxxxxx') is preferred;
  // CONTACT_EMAIL is a mailto: fallback that needs a desktop mail app.
  var CONTACT_EMAIL = '';
  var FORMSPREE_ENDPOINT = '';

  // --- Mobile navigation ---
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');
  function setNav(open) {
    if (!navToggle || !nav) return;
    nav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  }
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setNav(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNav(false);
    });
  }

  // --- FAQ accordion ---
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      var icon = btn.querySelector('.faq-icon');
      if (icon) icon.textContent = open ? '\u2212' : '+';
    });
  });

  // --- Scroll to top ---
  var scrollTop = document.querySelector('.scroll-top');
  if (scrollTop) {
    window.addEventListener('scroll', function () {
      scrollTop.classList.toggle('visible', window.scrollY > 600);
    }, { passive: true });
    scrollTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Contact form ---
  var form = document.getElementById('contact-form');
  if (!form) return;
  var status = document.getElementById('form-status');
  var message = document.getElementById('contact-message');
  var counter = document.getElementById('char-count');

  function setStatus(text, isError) {
    if (!status) return;
    status.textContent = text;
    status.classList.toggle('error', !!isError);
  }

  if (message && counter) {
    message.addEventListener('input', function () {
      counter.textContent = message.value.length + '/' + message.maxLength;
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      setStatus('Please complete all required fields.', true);
      return;
    }
    var data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      role: form.role.value,
      message: form.message.value.trim()
    };

    if (FORMSPREE_ENDPOINT) {
      setStatus('Sending…', false);
      fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (res) {
        if (!res.ok) throw new Error('Request failed');
        form.reset();
        if (counter) counter.textContent = '0/' + message.maxLength;
        setStatus('Thank you — your message was sent.', false);
      }).catch(function () {
        setStatus('Sorry, something went wrong. Please try again later.', true);
      });
    } else if (CONTACT_EMAIL) {
      var subject = encodeURIComponent('Demandable Web inquiry — ' + data.role);
      var body = encodeURIComponent(
        'Name: ' + data.name + '\nEmail: ' + data.email + '\nRole: ' + data.role + '\n\n' + data.message
      );
      window.location.href = 'mailto:' + CONTACT_EMAIL + '?subject=' + subject + '&body=' + body;
      setStatus('Opening your email app…', false);
    } else {
      setStatus('Contact delivery is not configured yet.', true);
    }
  });
});
