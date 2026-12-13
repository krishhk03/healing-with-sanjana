document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================
       Smooth Scrolling (Lenis)
    ========================================== */
    const lenis = new Lenis({
        lerp: 0.05,
        smoothWheel: true,
        wheelMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            lenis.scrollTo(this.getAttribute('href'));
        });
    });

    /* ==========================================
       Set Current Year in Footer
    ========================================== */
    document.getElementById('current-year').textContent = new Date().getFullYear();

    /* ==========================================
       Theme Toggle (Dark/Light Mode)
    ========================================== */
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const themeIcon = themeToggle.querySelector('i');

    // Check for saved user preference, if any, on load of the website
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        htmlElement.setAttribute('data-theme', currentTheme);
        if (currentTheme === 'dark') {
            themeIcon.classList.replace('fa-moon', 'fa-sun');
        }
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        // Fallback to system preference
        htmlElement.setAttribute('data-theme', 'dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    themeToggle.addEventListener('click', () => {
        if (htmlElement.getAttribute('data-theme') === 'dark') {
            htmlElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            themeIcon.classList.replace('fa-sun', 'fa-moon');
        } else {
            htmlElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeIcon.classList.replace('fa-moon', 'fa-sun');
        }
    });

    /* ==========================================
       Mobile Menu Toggle
    ========================================== */
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const mobileIcon = mobileToggle.querySelector('i');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        if (navMenu.classList.contains('active')) {
            mobileIcon.classList.replace('fa-bars', 'fa-xmark');
        } else {
            mobileIcon.classList.replace('fa-xmark', 'fa-bars');
        }
    });

    // Close mobile menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileIcon.classList.replace('fa-xmark', 'fa-bars');
        });
    });

    // Close mobile menu when clicking outside the tray
    document.addEventListener('click', (event) => {
        if (navMenu.classList.contains('active') && !navMenu.contains(event.target) && !mobileToggle.contains(event.target)) {
            navMenu.classList.remove('active');
            mobileIcon.classList.replace('fa-xmark', 'fa-bars');
        }
    });

    /* ==========================================
       Sticky Header & Active Nav Link
    ========================================== */
    const header = document.getElementById('header');
    const sections = document.querySelectorAll('section');

    let isScrolling = false;
    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            window.requestAnimationFrame(() => {
                // Sticky Header
                if (window.scrollY > 50) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }

                // Active Nav Link based on scroll position
                let current = '';
                sections.forEach(section => {
                    const sectionTop = section.offsetTop;
                    const sectionHeight = section.clientHeight;
                    if (window.scrollY >= (sectionTop - 150)) {
                        current = section.getAttribute('id');
                    }
                });

                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href').substring(1) === current) {
                        link.classList.add('active');
                    }
                });

                isScrolling = false;
            });
            isScrolling = true;
        }
    }, { passive: true });

    /* ==========================================
       Scroll Reveal Animations
    ========================================== */
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, {
        root: null,
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));

    /* 3D card hover/tilt behavior removed — intentional no-op to keep cards static */

    /* ==========================================
       Render & Filter Blogs (preserving static HTML links)
    ========================================== */
    const blogsContainer = document.getElementById('blogs-container');
    const categoryFilters = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('blog-search');

    // Function to render blogs when no matching static cards are present
    function renderBlogs(blogsToRender) {
        blogsContainer.innerHTML = '';
        
        if (blogsToRender.length === 0) {
            blogsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No blogs found matching your criteria.</p>';
            return;
        }

        blogsToRender.forEach((blog, index) => {
            const delay = index * 0.1;
            const blogCard = `
                <article class="blog-card reveal-up active" data-category="${blog.category}" style="transition-delay: ${delay}s">
                    <img src="${blog.image}" alt="${blog.title}" class="blog-image" loading="lazy" decoding="async">
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span class="blog-category">${blog.category}</span>
                            <span class="blog-date">${blog.date}</span>
                        </div>
                        <h3 class="blog-title">${blog.title}</h3>
                        <p class="blog-excerpt">${blog.excerpt}</p>
                        <a href="${blog.link}" class="read-more">Read Article <i class="fa-solid fa-arrow-right-long"></i></a>
                    </div>
                </article>
            `;
            blogsContainer.insertAdjacentHTML('beforeend', blogCard);
        });
    }

    if (blogsContainer) {
        const staticCards = Array.from(blogsContainer.querySelectorAll('.blog-card'));
        const hasStaticCards = staticCards.length > 0 && (typeof blogs === 'undefined' || staticCards.length >= blogs.length);

        if (!hasStaticCards && typeof blogs !== 'undefined') {
            renderBlogs(blogs);
        }

        /* ==========================================
           Blog Filtering & Searching
        ========================================== */
        let currentCategory = 'all';
        let searchQuery = '';

        function filterStaticCards() {
            const lowerQuery = searchQuery.toLowerCase();
            let visibleCount = 0;

            staticCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category') || (card.querySelector('.blog-category')?.textContent.trim() ?? '');
                const title = card.querySelector('.blog-title')?.textContent.toLowerCase() ?? '';
                const excerpt = card.querySelector('.blog-excerpt')?.textContent.toLowerCase() ?? '';

                const matchesCategory = currentCategory === 'all' || cardCategory === currentCategory;
                const matchesQuery = !lowerQuery || title.includes(lowerQuery) || excerpt.includes(lowerQuery);
                const isVisible = matchesCategory && matchesQuery;

                card.style.display = isVisible ? '' : 'none';
                if (isVisible) visibleCount++;
            });

            let emptyMsg = blogsContainer.querySelector('.blogs-empty-message');
            if (visibleCount === 0) {
                if (!emptyMsg) {
                    emptyMsg = document.createElement('p');
                    emptyMsg.className = 'blogs-empty-message';
                    emptyMsg.style.cssText = 'grid-column: 1/-1; text-align: center; color: var(--text-muted);';
                    emptyMsg.textContent = 'No blogs found matching your criteria.';
                    blogsContainer.appendChild(emptyMsg);
                }
                emptyMsg.style.display = '';
            } else if (emptyMsg) {
                emptyMsg.style.display = 'none';
            }
        }

        function filterBlogs() {
            if (hasStaticCards) {
                filterStaticCards();
                return;
            }
            if (typeof blogs === 'undefined') return;

            let filtered = blogs;

            if (currentCategory !== 'all') {
                filtered = filtered.filter(blog => blog.category === currentCategory);
            }

            if (searchQuery) {
                const lowerQuery = searchQuery.toLowerCase();
                filtered = filtered.filter(blog => 
                    blog.title.toLowerCase().includes(lowerQuery) || 
                    blog.excerpt.toLowerCase().includes(lowerQuery)
                );
            }

            renderBlogs(filtered);
        }

        // Category Filter Buttons
        categoryFilters.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Update active state
                categoryFilters.forEach(f => f.classList.remove('active'));
                e.currentTarget.classList.add('active');

                currentCategory = e.currentTarget.getAttribute('data-filter');
                filterBlogs();
            });
        });

        // Search Input
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                searchQuery = e.target.value.trim();
                filterBlogs();
            });
        }
    }

});
