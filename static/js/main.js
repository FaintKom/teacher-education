// ============================================================
// Theme
// ============================================================
const html = document.documentElement;
const savedTheme = localStorage.getItem('textbook-theme') || 'light';
setTheme(savedTheme);

function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('textbook-theme', theme);
    document.querySelectorAll('.theme-btn').forEach(btn =>
        btn.classList.toggle('active', btn.dataset.theme === theme)
    );
}

document.querySelectorAll('.theme-btn').forEach(btn =>
    btn.addEventListener('click', () => setTheme(btn.dataset.theme))
);

// ============================================================
// Mobile menu
// ============================================================
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

if (menuToggle && sidebar && sidebarOverlay) {
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        sidebarOverlay.classList.toggle('open');
    });
    sidebarOverlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('open');
    });
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('open');
                sidebarOverlay.classList.remove('open');
            }
        });
    });
}

// ============================================================
// Copy code / prompts
// ============================================================
function copyCode(elementId, btn) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const text = el.value !== undefined ? el.value : el.textContent;
    navigator.clipboard.writeText(text)
        .then(() => showCopySuccess(btn))
        .catch(() => showCopyError(btn));
}

function copyText(btn) {
    const block = btn.closest('.prompt-text');
    if (!block) return;
    const text = block.childNodes[0].textContent.trim();
    navigator.clipboard.writeText(text)
        .then(() => showCopySuccess(btn))
        .catch(() => showCopyError(btn));
}

function showCopySuccess(btn) {
    const orig = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = '✓ Скопировано!';
    setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = orig; }, 2000);
}

function showCopyError(btn) {
    const orig = btn.innerHTML;
    btn.style.background = 'var(--error)';
    btn.style.borderColor = 'var(--error)';
    btn.style.color = 'white';
    btn.innerHTML = '✗ Ошибка';
    setTimeout(() => {
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.color = '';
        btn.innerHTML = orig;
    }, 2000);
}

// ============================================================
// Prompt editors (auto-resize + reset)
// ============================================================
document.querySelectorAll('.prompt-editor').forEach(textarea => {
    textarea.dataset.original = textarea.value;
    textarea.addEventListener('input', function () {
        this.style.height = 'auto';
        this.style.height = this.scrollHeight + 'px';
    });
    textarea.style.height = textarea.scrollHeight + 'px';
});

function resetPrompt(elementId) {
    const ta = document.getElementById(elementId);
    if (!ta) return;
    ta.value = ta.dataset.original;
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
}

// ============================================================
// Accordion
// ============================================================
function toggleAccordion(header) {
    header.parentElement.classList.toggle('open');
}

// ============================================================
// Checklist (localStorage per-part)
// ============================================================
function toggleCheck(checkbox) {
    checkbox.classList.toggle('checked');
    checkbox.parentElement.classList.toggle('completed');
    saveChecklistState();
}

function saveChecklistState() {
    const partKey = document.body.dataset.part;
    if (!partKey) return;
    const state = Array.from(document.querySelectorAll('.checkbox')).map(cb =>
        cb.classList.contains('checked')
    );
    localStorage.setItem('textbook-checklist-' + partKey, JSON.stringify(state));
}

function loadChecklistState() {
    const partKey = document.body.dataset.part;
    if (!partKey) return;
    const state = JSON.parse(localStorage.getItem('textbook-checklist-' + partKey) || '[]');
    document.querySelectorAll('.checkbox').forEach((cb, i) => {
        if (state[i]) {
            cb.classList.add('checked');
            cb.parentElement.classList.add('completed');
        }
    });
}

// ============================================================
// Navigation: IntersectionObserver + nav dots
// ============================================================
function initNavigation() {
    const sections = document.querySelectorAll('.section');
    const navLinks = document.querySelectorAll('.sidebar .nav-link[href^="#"]');
    const navDots = document.querySelectorAll('.nav-dot');

    if (!sections.length) return;

    function updateActive() {
        let cur = 0;
        sections.forEach((s, i) => {
            if (s.getBoundingClientRect().top <= 150) cur = i;
        });
        navLinks.forEach((l, i) => l.classList.toggle('active', i === cur));
        navDots.forEach((d, i) => d.classList.toggle('active', i === cur));
    }

    window.addEventListener('scroll', updateActive);
    updateActive();

    navDots.forEach((dot, i) =>
        dot.addEventListener('click', () => sections[i]?.scrollIntoView({ behavior: 'smooth' }))
    );

    navLinks.forEach(link => {
        link.addEventListener('click', e => {
            e.preventDefault();
            const target = document.getElementById(link.getAttribute('href').substring(1));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ============================================================
// Init
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    loadChecklistState();
    initNavigation();
});
