// Keep track of whatever button opened the modal so we can return focus on close
let lastFocusedTrigger = null;

document.addEventListener('DOMContentLoaded', () => {
    // Dark / light mode switcher
    const htmlEl = document.documentElement;
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');

    function updateThemeIcon() {
        if (htmlEl.classList.contains('dark')) {
            themeIcon.className = 'fa-solid fa-sun text-base';
        } else {
            themeIcon.className = 'fa-solid fa-moon text-base';
        }
    }
    updateThemeIcon();

    themeToggleBtn.addEventListener('click', () => {
        htmlEl.classList.toggle('dark');
        updateThemeIcon();
    });

    // Mobile drawer menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    mobileMenuBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
    });

    // Fade-up elements as they scroll into view
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // Custom cursor follower (desktop only; disables itself if user tabs with keyboard)
    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    if (dot && ring && window.matchMedia('(pointer: fine)').matches) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;
        let cursorVisible = false;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            if (!cursorVisible) {
                cursorVisible = true;
                document.body.classList.add('custom-cursor-enabled');
                dot.style.opacity = '1';
                ring.style.opacity = '1';
            }
            dot.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0)`;
        }, { passive: true });

        // Bring back normal cursor when navigating with Tab
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                cursorVisible = false;
                document.body.classList.remove('custom-cursor-enabled', 'cursor-active');
                dot.style.opacity = '0';
                ring.style.opacity = '0';
            }
        });

        // Smooth trailing ring loop
        function renderCursor() {
            ringX += (mouseX - ringX) * 0.18;
            ringY += (mouseY - ringY) * 0.18;
            const halfRing = document.body.classList.contains('cursor-active') ? 26 : 18;
            ring.style.transform = `translate3d(${ringX - halfRing}px, ${ringY - halfRing}px, 0)`;
            requestAnimationFrame(renderCursor);
        }
        requestAnimationFrame(renderCursor);

        document.querySelectorAll('.interactive-el, a, button, input').forEach(el => {
            el.addEventListener('mouseenter', () => {
                if (cursorVisible) document.body.classList.add('cursor-active');
            });
            el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
        });
    }

    // Promo countdown timer (starts at 2d 14h 45m 30s)
    let totalSeconds = (2 * 86400) + (14 * 3600) + (45 * 60) + 30;
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-mins');
    const secsEl = document.getElementById('cd-secs');

    setInterval(() => {
        if (totalSeconds > 0) totalSeconds--;
        const d = Math.floor(totalSeconds / 86400);
        const h = Math.floor((totalSeconds % 86400) / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;

        daysEl.textContent = String(d).padStart(2, '0');
        hoursEl.textContent = String(h).padStart(2, '0');
        minsEl.textContent = String(m).padStart(2, '0');
        secsEl.textContent = String(s).padStart(2, '0');
    }, 1000);

    // Macro & 90-day progress calculator
    const weightSlider = document.getElementById('weight-slider');
    const weightVal = document.getElementById('weight-val');
    const weightLbs = document.getElementById('weight-lbs');
    const resCalories = document.getElementById('res-calories');
    const resProtein = document.getElementById('res-protein');
    const resOutcome = document.getElementById('res-outcome');
    const goalBtns = document.querySelectorAll('.goal-btn');

    let currentGoal = 'recomp';

    function updateEstimator() {
        const kg = parseInt(weightSlider.value, 10);
        const lbs = Math.round(kg * 2.20462);
        weightVal.textContent = kg;
        weightLbs.textContent = lbs;

        // Default multipliers for recomp
        let calMultiplier = 32;
        let proteinMultiplier = 2.2;
        let outcomeText = '+3.5kg Lean / -4% BF';

        if (currentGoal === 'cut') {
            calMultiplier = 26;
            proteinMultiplier = 2.4;
            outcomeText = '-7.5kg Fat / Razor Sharp';
        } else if (currentGoal === 'bulk') {
            calMultiplier = 38;
            proteinMultiplier = 2.0;
            outcomeText = '+5.5kg Hypertrophy Mass';
        }

        resCalories.textContent = (kg * calMultiplier).toLocaleString();
        resProtein.textContent = `${Math.round(kg * proteinMultiplier)}g`;
        resOutcome.textContent = outcomeText;
    }

    weightSlider.addEventListener('input', updateEstimator);

    goalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            goalBtns.forEach(b => {
                b.classList.remove('active', 'border-gold-500', 'bg-gold-500/15', 'text-gold-600', 'dark:text-gold-400');
                b.classList.add('border-zinc-200', 'dark:border-zinc-700');
            });
            btn.classList.add('active', 'border-gold-500', 'bg-gold-500/15', 'text-gold-600', 'dark:text-gold-400');
            btn.classList.remove('border-zinc-200', 'dark:border-zinc-700');
            currentGoal = btn.dataset.goal;
            updateEstimator();
        });
    });

    // Claim modal form & keyboard trap
    const claimModal = document.getElementById('claim-modal');
    const claimForm = document.getElementById('promo-claim-form');

    claimForm.addEventListener('submit', (e) => {
        e.preventDefault();
        resetCopyButtonState();
        document.getElementById('modal-form-view').classList.add('hidden');
        document.getElementById('modal-success-view').classList.remove('hidden');
        setTimeout(() => {
            const copyBtn = document.getElementById('copy-code-btn');
            if (copyBtn) copyBtn.focus();
        }, 50);
    });

    // Close modal when clicking outside the card
    claimModal.addEventListener('click', (e) => {
        if (e.target === claimModal) {
            closeClaimModal();
        }
    });

    // Handle Escape key and keep Tab focus inside the modal while open
    document.addEventListener('keydown', (e) => {
        if (claimModal.classList.contains('hidden')) return;

        if (e.key === 'Escape') {
            e.preventDefault();
            closeClaimModal();
            return;
        }

        if (e.key === 'Tab') {
            const focusable = Array.from(
                claimModal.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
            ).filter(el => el.offsetParent !== null);

            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });
});

// Copy voucher code helper
let copyResetTimer = null;
function resetCopyButtonState() {
    const label = document.getElementById('copy-code-label');
    const icon = document.getElementById('copy-code-icon');
    if (copyResetTimer) clearTimeout(copyResetTimer);
    if (label) label.textContent = 'Copy Code';
    if (icon) icon.className = 'fa-regular fa-copy';
}

function copyPromoCode() {
    const codeText = document.getElementById('promo-code-value').textContent.trim();
    const label = document.getElementById('copy-code-label');
    const icon = document.getElementById('copy-code-icon');

    function showCopiedFeedback() {
        if (label) label.textContent = 'Copied!';
        if (icon) icon.className = 'fa-solid fa-check';
        if (copyResetTimer) clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(resetCopyButtonState, 2200);
    }

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(codeText).then(showCopiedFeedback).catch(() => fallbackCopyText(codeText, showCopiedFeedback));
    } else {
        fallbackCopyText(codeText, showCopiedFeedback);
    }
}

// Fallback copy method for older browsers or non-HTTPS local files
function fallbackCopyText(text, onSuccess) {
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    onSuccess();
}

// Open/close modal functions (called from inline onclick attributes)
function openClaimModal(planName, triggerEl = null) {
    lastFocusedTrigger = triggerEl || document.activeElement;
    const modal = document.getElementById('claim-modal');
    resetCopyButtonState();
    document.getElementById('selected-plan-label').textContent = planName;
    document.getElementById('modal-form-view').classList.remove('hidden');
    document.getElementById('modal-success-view').classList.add('hidden');
    modal.classList.remove('hidden');
    modal.classList.add('flex');

    setTimeout(() => {
        const nameInput = document.getElementById('member-name');
        if (nameInput) {
            nameInput.focus();
        } else {
            document.getElementById('close-modal-btn').focus();
        }
    }, 50);
}

function closeClaimModal() {
    const modal = document.getElementById('claim-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');

    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
        lastFocusedTrigger = null;
    }
}
