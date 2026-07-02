const body = document.body;
const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const progress = document.querySelector('.scroll-progress');
const themeToggle = document.querySelector('.theme-toggle');
const counters = [...document.querySelectorAll('[data-count]')];
const filterButtons = [...document.querySelectorAll('.filter-button')];
const roles = [...document.querySelectorAll('.role')];
const copyEmailButton = document.querySelector('.copy-email');
const revealTargets = [
  ...document.querySelectorAll('.section, .role, .impact-grid article, .education-grid article, .signal-panel')
];

const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'dark') {
  body.classList.add('dark-mode');
  themeToggle?.setAttribute('aria-pressed', 'true');
}

themeToggle?.addEventListener('click', () => {
  const isDark = body.classList.toggle('dark-mode');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  localStorage.setItem('portfolio-theme', isDark ? 'dark' : 'light');
});

const updateScrollProgress = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const percent = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  progress.style.transform = `scaleX(${percent / 100})`;
};

window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const active = navLinks.find((link) => link.getAttribute('href') === `#${entry.target.id}`);
    if (!active) return;
    navLinks.forEach((link) => link.classList.toggle('is-active', link === active));
  });
}, { rootMargin: '-42% 0px -50% 0px' });

document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.12 });

revealTargets.forEach((target) => {
  target.classList.add('reveal');
  revealObserver.observe(target);
});

const animateCounter = (counter) => {
  const target = Number(counter.dataset.count);
  let startTime = null;
  const duration = 900;

  const tick = (time) => {
    startTime ??= time;
    const progressValue = Math.min((time - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progressValue, 3);
    counter.textContent = `${Math.round(target * eased)}+`;
    if (progressValue < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    animateCounter(entry.target);
    counterObserver.unobserve(entry.target);
  });
}, { threshold: 0.7 });

counters.forEach((counter) => counterObserver.observe(counter));

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle('is-active', item === button));
    roles.forEach((role) => {
      const categories = role.dataset.category.split(' ');
      const show = filter === 'all' || categories.includes(filter);
      role.hidden = !show;
    });
  });
});

copyEmailButton?.addEventListener('click', async () => {
  const email = copyEmailButton.dataset.copy;
  try {
    await navigator.clipboard.writeText(email);
    copyEmailButton.textContent = 'Copied';
  } catch {
    copyEmailButton.textContent = email;
  }

  window.setTimeout(() => {
    copyEmailButton.textContent = 'Copy email';
  }, 1800);
});
