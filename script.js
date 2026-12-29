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

  const discordLinks = [
    document.getElementById('discordLink'),
    document.getElementById('aboutDiscord')
  ].filter(Boolean);

  discordLinks.forEach((link) => {
    if (config.discordInvite && /^https:\/\/(discord\.gg|discord\.com\/invite)\//i.test(config.discordInvite)) {
      link.href = config.discordInvite;
    } else {
      link.href = '#';
      link.addEventListener('click', (event) => {
        event.preventDefault();
        showNotice('The Discord invite will be connected when the server is ready.');
      });
    }
  });

  const coffee = document.getElementById('coffeeLink');
  if (coffee) {
    if (config.buyMeACoffee && /^https:\/\/(www\.)?buymeacoffee\.com\//i.test(config.buyMeACoffee)) {
      coffee.href = config.buyMeACoffee;
    } else {
      coffee.href = '#';
      coffee.addEventListener('click', (event) => {
        event.preventDefault();
        showNotice('The Buy Me a Coffee page link has not been added yet.');
      });
    }
  }
})();