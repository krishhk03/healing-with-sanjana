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
       Render Blogs from Data
    ========================================== */
    const blogsContainer = document.getElementById('blogs-container');
    const categoryFilters = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('blog-search');

    // Function to render blogs
    function renderBlogs(blogsToRender) {
        blogsContainer.innerHTML = '';
        
        if (blogsToRender.length === 0) {
            blogsContainer.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">No blogs found matching your criteria.</p>';
            return;
        }

        blogsToRender.forEach((blog, index) => {
            const delay = index * 0.1;
            const blogCard = `
                <article class="blog-card reveal-up active" style="transition-delay: ${delay}s">
                    <img src="${blog.image}" alt="${blog.title}" class="blog-image">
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

    // Initial render (Assuming 'blogs' array is available from blog-data.js)
    if (typeof blogs !== 'undefined') {
        renderBlogs(blogs);

        /* ==========================================
           Blog Filtering & Searching
        ========================================== */
        let currentCategory = 'all';
        let searchQuery = '';

        function filterBlogs() {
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
                e.target.classList.add('active');

                currentCategory = e.target.getAttribute('data-filter');
                filterBlogs();
            });
        });

        // Search Input
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.trim();
            filterBlogs();
        });
    }

});
