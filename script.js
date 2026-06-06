/* ==========================================================================
   Ronit Charola Portfolio - Main JavaScript & Interactive Elements
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    initTypingAnimation();
    initNeuralCanvas();
    initScrollAnimations();
    initProjectModals();
    initGithubGraph();
    initContactForm();
});

/* ==========================================================================
   1. Theme Management (Dark / Light)
   ========================================================================== */
function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        body.className = savedTheme;
    } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        body.className = prefersDark ? 'dark-theme' : 'light-theme';
    }
    
    updateThemeIcon();

    themeToggle.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
        updateThemeIcon();
        // Trigger redrawing particle canvas with new color schemes
        if (window.resizeCanvas) window.resizeCanvas();
    });
}

function updateThemeIcon() {
    const themeToggle = document.getElementById('theme-toggle');
    const icon = themeToggle.querySelector('i');
    if (document.body.classList.contains('dark-theme')) {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

/* ==========================================================================
   2. Mobile Navigation Menu
   ========================================================================== */
function initMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    menuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        const isOpen = navMenu.classList.contains('open');
        menuBtn.querySelector('i').className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars-staggered';
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            menuBtn.querySelector('i').className = 'fa-solid fa-bars-staggered';
            
            // Update active link state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Scroll active link detection
    window.addEventListener('scroll', () => {
        let current = '';
        const sections = document.querySelectorAll('section');
        const scrollPosition = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

/* ==========================================================================
   3. Typing Animation (Hero Section)
   ========================================================================== */
function initTypingAnimation() {
    const textElement = document.getElementById('typing-text');
    const titles = ['AI Engineer', 'ML Developer', 'GenAI Builder', 'Frontend Developer'];
    let titleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentTitle = titles[titleIdx];
        
        if (isDeleting) {
            textElement.textContent = currentTitle.substring(0, charIdx - 1);
            charIdx--;
            typingSpeed = 50; // Deletes faster
        } else {
            textElement.textContent = currentTitle.substring(0, charIdx + 1);
            charIdx++;
            typingSpeed = 120; // Types slower
        }

        if (!isDeleting && charIdx === currentTitle.length) {
            isDeleting = true;
            typingSpeed = 2000; // Pause at full string
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            titleIdx = (titleIdx + 1) % titles.length;
            typingSpeed = 500; // Pause before typing next word
        }

        setTimeout(type, typingSpeed);
    }

    setTimeout(type, 1000);
}

/* ==========================================================================
   4. Neural Network Particle Canvas
   ========================================================================== */
function initNeuralCanvas() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    const maxParticles = 60;
    const connectionDistance = 120;
    let mouse = { x: null, y: null, radius: 150 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.size = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce off boundaries
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }

        draw(color) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        }
    }

    function setupParticles() {
        particles = [];
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
    }

    function getThemeColor() {
        const isDark = document.body.classList.contains('dark-theme');
        return {
            particleColor: isDark ? 'rgba(99, 102, 241, 0.4)' : 'rgba(79, 70, 229, 0.25)',
            lineColor: isDark ? 'rgba(99, 102, 241, ' : 'rgba(79, 70, 229, ',
            accentColor: isDark ? 'rgba(6, 182, 212, ' : 'rgba(8, 145, 178, '
        };
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const colors = getThemeColor();

        // Update and draw particles
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw(colors.particleColor);
        }

        // Draw connections
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDistance) {
                    const alpha = (1 - dist / connectionDistance) * 0.15;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = colors.lineColor + alpha + ')';
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }

            // Mouse interaction
            if (mouse.x !== null && mouse.y !== null) {
                const dxMouse = particles[i].x - mouse.x;
                const dyMouse = particles[i].y - mouse.y;
                const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

                if (distMouse < mouse.radius) {
                    const alpha = (1 - distMouse / mouse.radius) * 0.25;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = colors.accentColor + alpha + ')';
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animate);
    }

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        setupParticles();
    }

    window.resizeCanvas = resize;
    window.addEventListener('resize', resize);
    resize();
    animate();
}

/* ==========================================================================
   5. Scroll-Triggered Fade-In Animations
   ========================================================================== */
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const animateObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // If it has a delay attribute, set it
                const delay = entry.target.getAttribute('data-delay');
                if (delay) {
                    entry.target.style.transitionDelay = `${delay}ms`;
                }
                
                entry.target.classList.add('animated');
                
                // If this entry contains progress bars, trigger their loading
                const progressBars = entry.target.querySelectorAll('.progress-bar-fill');
                if (progressBars.length > 0) {
                    progressBars.forEach(bar => {
                        const targetPercent = bar.getAttribute('data-percent');
                        bar.style.width = `${targetPercent}%`;
                    });
                }
                
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatableElements = document.querySelectorAll('[data-animate]');
    animatableElements.forEach(el => animateObserver.observe(el));
}

/* ==========================================================================
   6. Project Modals & Case Studies
   ========================================================================== */
const projectsData = {
    1: {
        title: "AI PDF Chatbot",
        subtitle: "RAG-Based Conversational AI",
        description: "An intelligent multi-document assistant built on a Retrieval-Augmented Generation (RAG) architecture. It enables users to upload several business or technical PDF documents and chat with them in real time.",
        highlights: [
            "LangChain-driven retrieval QA chain orchestration",
            "FAISS similarity vector index mapping and query matching",
            "Hugging Face embeddings for deep contextual token conversion",
            "Natural language query parsing matching document metadata",
            "Responsive and easy-to-use Streamlit web client"
        ],
        impact: "Reduced information extraction time from multiple long manuals and documents by over 70%, boosting productivity.",
        tech: ["Python", "LangChain", "FAISS", "Hugging Face Spaces", "Streamlit", "LLMs"],
        role: "Lead AI Developer"
    },
    2: {
        title: "Alzheimer's Disease Prediction System",
        subtitle: "Predictive Machine Learning Dashboard",
        description: "A clinical decision support tool designed to analyze demographic, cognitive, and genetic data to predict Alzheimer's disease risks. Evaluated performance parameters to identify key early biomarkers.",
        highlights: [
            "Machine learning Logistic Regression model optimization",
            "ADNI (Alzheimer's Disease Neuroimaging Initiative) dataset cleaning",
            "Diagnostic telemetry feature mapping and classification",
            "Real-time evaluation dashboard mapping risk probability metrics",
            "Streamlit server deployment for research accessibility"
        ],
        impact: "Enabled high-accuracy early-stage patient assessments, presenting a scalable method for preventative clinical workflows.",
        tech: ["Python", "Scikit-Learn", "Pandas", "Logistic Regression", "Streamlit", "Matplotlib"],
        role: "ML Engineer"
    },
    3: {
        title: "Fake News Detection System",
        subtitle: "Natural Language Classifier Dashboard",
        description: "An NLP pipeline engineered to classify real vs. fake news articles using text processing, feature engineering, and statistical modeling with a metrics-rich web frontend.",
        highlights: [
            "TF-IDF text feature extraction and processing pipeline",
            "Advanced text preprocessing (tokenization, stopword removal, lemmatization)",
            "Multi-algorithm classification benchmarking (Naïve Bayes, SVM, Passive-Aggressive)",
            "Interactive prediction console and performance metric visualizer",
            "Streamlit cloud server execution"
        ],
        impact: "Enhanced article veracity tracking, offering a robust solution to combat online misinformation with real-time classification visual charts.",
        tech: ["Python", "NLP", "Scikit-Learn", "TF-IDF Vectorizer", "Streamlit", "NLTK"],
        role: "NLP Engineer & Frontend Builder"
    }
};

function initProjectModals() {
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close');
    const modalContent = document.getElementById('modal-content-area');
    const projectCards = document.querySelectorAll('.project-card');

    function openModal(projectId) {
        const data = projectsData[projectId];
        if (!data) return;

        let chipsHtml = data.tech.map(t => `<span class="tag">${t}</span>`).join('');
        let highlightsHtml = data.highlights.map(h => `<li>${h}</li>`).join('');

        modalContent.innerHTML = `
            <h3 class="case-study-title">${data.title}</h3>
            <p class="case-study-subtitle">${data.subtitle}</p>
            <div class="case-study-grid">
                <div class="case-study-info">
                    <h4>Overview</h4>
                    <p>${data.description}</p>
                    <h4>Key Highlights</h4>
                    <ul class="case-highlights">
                        ${highlightsHtml}
                    </ul>
                </div>
                <div class="case-sidebar">
                    <div class="sidebar-block">
                        <h5>Role</h5>
                        <p><strong>${data.role}</strong></p>
                    </div>
                    <div class="sidebar-block">
                        <h5>Technologies Used</h5>
                        <div class="sidebar-chips">
                            ${chipsHtml}
                        </div>
                    </div>
                    <div class="sidebar-block">
                        <h5>Business Impact</h5>
                        <div class="impact-badge">
                            <i class="fa-solid fa-chart-line"></i> ${data.impact}
                        </div>
                    </div>
                </div>
            </div>
        `;

        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Disable scroll background
    }

    function closeModal() {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Enable scroll
    }

    projectCards.forEach(card => {
        const btn = card.querySelector('.open-modal-btn');
        const projId = card.getAttribute('data-project-id');
        
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openModal(projId);
        });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
            closeModal();
        }
    });
}

/* ==========================================================================
   7. Simulated GitHub Contributions Heatmap
   ========================================================================== */
function initGithubGraph() {
    const graphContainer = document.getElementById('github-graph');
    if (!graphContainer) return;

    // We generate 53 columns (weeks) x 7 rows (days) = 371 cells
    const weeksCount = 53;
    const daysInWeek = 7;
    const totalCells = weeksCount * daysInWeek;
    
    // Dates calculation
    const today = new Date();
    const startDate = new Date();
    startDate.setDate(today.getDate() - totalCells + 1);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    let activeDaysCount = 0;
    let totalContribs = 0;

    for (let i = 0; i < totalCells; i++) {
        const cellDate = new Date(startDate.getTime());
        cellDate.setDate(startDate.getDate() + i);

        // Generate contribution level (0 to 4) with weighted randomness
        // Weekend days get lower probability, mid-week days get higher
        const dayOfWeek = cellDate.getDay(); // 0 is Sunday, 6 is Saturday
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        
        let contribLevel = 0;
        let randomVal = Math.random();

        if (isWeekend) {
            if (randomVal > 0.85) contribLevel = 1;
            else if (randomVal > 0.95) contribLevel = 2;
        } else {
            if (randomVal > 0.9) contribLevel = 4;
            else if (randomVal > 0.75) contribLevel = 3;
            else if (randomVal > 0.5) contribLevel = 2;
            else if (randomVal > 0.25) contribLevel = 1;
        }

        // Keep cells close to today empty if we want to simulate some gaps
        if (i > totalCells - 5 && Math.random() > 0.5) {
            contribLevel = 0;
        }

        // Calculate actual contribution count
        let count = 0;
        if (contribLevel === 1) count = Math.floor(Math.random() * 2) + 1; // 1-2
        else if (contribLevel === 2) count = Math.floor(Math.random() * 3) + 3; // 3-5
        else if (contribLevel === 3) count = Math.floor(Math.random() * 4) + 6; // 6-9
        else if (contribLevel === 4) count = Math.floor(Math.random() * 6) + 10; // 10-15

        if (contribLevel > 0) {
            activeDaysCount++;
            totalContribs += count;
        }

        // Cell element
        const cell = document.createElement('div');
        cell.className = `git-cell color-${contribLevel}`;
        
        const dateString = `${monthNames[cellDate.getMonth()]} ${cellDate.getDate()}, ${cellDate.getFullYear()}`;
        const tooltipText = count > 0 ? `${count} contributions on ${dateString}` : `No contributions on ${dateString}`;
        cell.setAttribute('data-tooltip', tooltipText);

        graphContainer.appendChild(cell);
    }

    // Update counter labels
    document.getElementById('total-contributions').textContent = totalContribs.toLocaleString();
    document.getElementById('active-days').textContent = activeDaysCount;
}

/* ==========================================================================
   8. Contact Form Validator & Toast Alert Notifications
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('form-name');
        const emailInput = document.getElementById('form-email');
        const messageInput = document.getElementById('form-message');
        const submitBtn = form.querySelector('.btn-submit');
        const submitText = submitBtn.querySelector('.btn-text');
        const submitIcon = submitBtn.querySelector('i');

        // Simple validation
        if (nameInput.value.trim() === '' || emailInput.value.trim() === '' || messageInput.value.trim() === '') {
            showToast('Please fill out all fields.', 'error');
            return;
        }

        // Visual feedback state
        submitBtn.disabled = true;
        submitText.textContent = 'Sending...';
        submitIcon.className = 'fa-solid fa-spinner fa-spin';

        // Mocking API email submission delay
        setTimeout(() => {
            // Success response
            showToast(`Thank you, ${nameInput.value}! Your message has been sent successfully.`, 'success');
            
            // Clear inputs
            form.reset();
            
            // Reset button
            submitBtn.disabled = false;
            submitText.textContent = 'Send Message';
            submitIcon.className = 'fa-solid fa-paper-plane';
        }, 1500);
    });
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
    toast.innerHTML = `
        <i class="${iconClass}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Auto-remove toast after 4.5 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInToast 0.3s forwards reverse';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 4200);
}
