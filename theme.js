(() => {
    const STORAGE_KEY = 'theme';
    const htmlElement = document.documentElement;
    const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

    const THEME_OPTIONS = [
        { value: 'light', label: 'Light Theme', icon: 'fa-sun' },
        { value: 'dark', label: 'Dark Theme', icon: 'fa-moon' },
        { value: 'system', label: 'System Default', icon: 'fa-desktop' }
    ];

    function getSavedPreference() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark' || saved === 'system') {
            return saved;
        }
        return 'light';
    }

    function applyTheme(preference) {
        const useDark = preference === 'dark' || (preference === 'system' && mediaQuery && mediaQuery.matches);
        if (useDark) {
            htmlElement.setAttribute('data-theme', 'dark');
        } else {
            htmlElement.removeAttribute('data-theme');
        }
    }

    // Apply immediately to minimize flash before DOMContentLoaded
    applyTheme(getSavedPreference());

    document.addEventListener('DOMContentLoaded', () => {
        const themeToggle = document.getElementById('theme-toggle');
        if (!themeToggle) return;

        // Wrap toggle button in .theme-switcher so dropdown anchors cleanly on desktop & mobile
        const wrapper = document.createElement('div');
        wrapper.className = 'theme-switcher';
        themeToggle.parentNode.insertBefore(wrapper, themeToggle);
        wrapper.appendChild(themeToggle);

        themeToggle.setAttribute('aria-haspopup', 'menu');
        themeToggle.setAttribute('aria-expanded', 'false');

        const menu = document.createElement('div');
        menu.className = 'theme-menu';
        menu.hidden = true;
        menu.setAttribute('role', 'menu');
        menu.setAttribute('aria-label', 'Choose theme');

        THEME_OPTIONS.forEach(({ value, label, icon }) => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'theme-option';
            item.setAttribute('role', 'menuitemradio');
            item.setAttribute('data-theme-choice', value);
            item.innerHTML = `
                <span class="theme-option-left">
                    <i class="fa-solid ${icon}" aria-hidden="true"></i>
                    <span>${label}</span>
                </span>
                <i class="fa-solid fa-check theme-option-check" aria-hidden="true"></i>
            `;
            menu.appendChild(item);
        });

        wrapper.appendChild(menu);

        const toggleIcon = themeToggle.querySelector('i');
        const optionButtons = Array.from(menu.querySelectorAll('.theme-option'));

        function syncUI(preference) {
            applyTheme(preference);

            if (toggleIcon) {
                const activeOption = THEME_OPTIONS.find(opt => opt.value === preference) || THEME_OPTIONS[2];
                toggleIcon.className = `fa-solid ${activeOption.icon}`;
            }

            optionButtons.forEach(btn => {
                const isSelected = btn.getAttribute('data-theme-choice') === preference;
                btn.classList.toggle('active', isSelected);
                btn.setAttribute('aria-checked', String(isSelected));
            });
        }

        function setMenuOpen(open) {
            menu.hidden = !open;
            menu.classList.toggle('open', open);
            themeToggle.setAttribute('aria-expanded', String(open));

            // Close mobile nav drawer if open so menus never overlap on mobile
            if (open) {
                const navMenu = document.querySelector('.nav-menu');
                const mobileIcon = document.querySelector('.mobile-toggle i');
                if (navMenu && navMenu.classList.contains('active')) {
                    navMenu.classList.remove('active');
                    if (mobileIcon) mobileIcon.classList.replace('fa-xmark', 'fa-bars');
                }
            }
        }

        syncUI(getSavedPreference());

        themeToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            setMenuOpen(!menu.classList.contains('open'));
        });

        optionButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const choice = btn.getAttribute('data-theme-choice');
                localStorage.setItem(STORAGE_KEY, choice);
                syncUI(choice);
                setMenuOpen(false);
            });
        });

        document.addEventListener('click', (e) => {
            if (menu.classList.contains('open') && !wrapper.contains(e.target)) {
                setMenuOpen(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                setMenuOpen(false);
                themeToggle.focus();
            }
        });

        if (mediaQuery) {
            const onSystemChange = () => {
                if (getSavedPreference() === 'system') {
                    syncUI('system');
                }
            };
            if (mediaQuery.addEventListener) {
                mediaQuery.addEventListener('change', onSystemChange);
            } else if (mediaQuery.addListener) {
                mediaQuery.addListener(onSystemChange);
            }
        }
    });
})();
