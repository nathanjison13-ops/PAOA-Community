(() => {
  const config = window.PAOA_CONFIG || {};
  const notice = document.getElementById('notice');
  let noticeTimer;
  function showNotice(message) {
    if (!notice) return;
    notice.textContent = message;
    notice.classList.add('show');
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.classList.remove('show'), 3200);
  }

  const discordLinks = ['discordLink', 'finalDiscordLink'].map(id => document.getElementById(id)).filter(Boolean);
  discordLinks.forEach(link => {
    if (config.discordInvite && /^https:\/\/(discord\.gg|discord\.com\/invite)\//i.test(config.discordInvite)) {
      link.href = config.discordInvite;
    } else {
      link.href = '#';
      link.addEventListener('click', event => {
        event.preventDefault();
        showNotice('The Discord invite will be connected when the server is ready.');
      });
    }
  });

  const coffee = document.getElementById('coffeeLink');
  if (coffee) {
    if (config.buyMeACoffee && /^https:\/\/(www\.)?buymeacoffee\.com\//i.test(config.buyMeACoffee)) coffee.href = config.buyMeACoffee;
    else {
      coffee.href = '#';
      coffee.addEventListener('click', event => {
        event.preventDefault();
        showNotice('The Buy Me a Coffee page link has not been added yet.');
      });
    }
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const typingText = document.getElementById('typingText');
  const terminalText = document.getElementById('terminalText');
  const phrases = ['connect(developers);', 'share(whatYouBuild);', 'ship(theNextIdea);'];
  if (typingText && !reducedMotion) {
    let phrase = 0, character = 0, deleting = false;
    const type = () => {
      const current = phrases[phrase];
      typingText.textContent = current.slice(0, character);
      if (!deleting && character < current.length) { character++; setTimeout(type, 62); }
      else if (!deleting) { deleting = true; setTimeout(type, 1450); }
      else if (character > 0) { character--; setTimeout(type, 28); }
      else { deleting = false; phrase = (phrase + 1) % phrases.length; setTimeout(type, 360); }
    };
    setTimeout(type, 650);
  } else if (typingText) typingText.textContent = 'connect(developers);';
  if (terminalText && !reducedMotion) {
    const message = 'Building something meaningful...';
    let i = 0;
    const write = () => { terminalText.textContent = message.slice(0, i++); if (i <= message.length) setTimeout(write, 75); };
    setTimeout(write, 900);
  }

  const revealSections = document.querySelectorAll('.reveal-section');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.18 });
    revealSections.forEach(section => observer.observe(section));
  } else revealSections.forEach(section => section.classList.add('is-visible'));

  const ascii = document.getElementById('asciiArt');
  if (ascii && !reducedMotion) {
    const frames = [
`       .----------------------.
       |  PAOA COMMUNITY       |
       |  BUILD  /  SHARE      |
       |  IMPROVE              |
       '-----------.----------'
                   |
              ____/ \\____
             |  _     _  |
             | | |___| | |
             | |_______| |
             |___________|`,
`       .----------------------.
       |  PAOA COMMUNITY  *    |
       |  BUILD  /  SHARE      |
       |  IMPROVE       +      |
       '-----------.----------'
                   |
              ____/ \\____
             |  o     o  |
             | | |___| | |
             | |_______| |
             |___________|`,
`       .----------------------.
       |  PAOA COMMUNITY       |
       |  BUILD  /  SHARE  *   |
       |  IMPROVE              |
       '-----------.----------'
                   |
              ____/ \\____
             |  ^     ^  |
             | | |___| | |
             | |_______| |
             |___________|`,
`       .----------------------.
       |  PAOA COMMUNITY  +    |
       |  BUILD  /  SHARE      |
       |  IMPROVE       *      |
       '-----------.----------'
                   |
              ____/ \\____
             |  o     o  |
             | | |___| | |
             | |_______| |
             |___________|`
    ];
    let frame = 0, last = 0;
    const tick = now => {
      if (now - last > 420) { ascii.textContent = frames[frame++ % frames.length]; last = now; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const progress = document.getElementById('progressFill');
  const transformation = document.getElementById('transformation');
  if (progress && transformation && 'IntersectionObserver' in window) {
    const progressObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) progress.style.width = '100%';
    }), { threshold: 0.25 });
    progressObserver.observe(transformation);
  }
})();