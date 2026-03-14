document.addEventListener('DOMContentLoaded', () => {
    // --- MOBILE MENU TOGGLE ---
    const mobileToggle = document.getElementById('mobile-toggle');
    const navList = document.querySelector('.nav-list');

    mobileToggle.addEventListener('click', () => {
        navList.classList.toggle('show');
        const isShowing = navList.classList.contains('show');
        mobileToggle.innerHTML = isShowing ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });

    // Close mobile menu when a link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 1350) {
                navList.classList.remove('show');
                mobileToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    });

    // --- HERO CANVAS ANIMATION ---
    const canvas = document.getElementById('hero-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width, height;
        let particles = [];
        const numParticles = 900;
        const baseRadius = 350;

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = document.querySelector('.hero').offsetHeight;
        }

        window.addEventListener('resize', resize);
        resize();

        class Particle {
            constructor() {
                // Create a sweeping curve/arch based on the NIC logo
                const t = Math.random() * Math.PI; // Half circle parameter
                const spreadRadius = Math.random() * 80 + 20; // Thickness of the curve
                
                // Arch formula (upside down U / sweeping C shape)
                const arcRadius = baseRadius * 1.2;
                
                // Main arc path
                let centerX = arcRadius * Math.cos(t);
                let centerY = -(arcRadius * Math.sin(t)) + 150; // Inverted Y, pushed down slightly
                
                // Add random spread around the main arc to create volume
                const spreadAngle = Math.random() * Math.PI * 2;
                
                this.x = centerX + (spreadRadius * Math.cos(spreadAngle));
                this.y = centerY + (spreadRadius * Math.sin(spreadAngle));
                // Z-depth spreads out the curve in 3D
                this.z = (Math.random() - 0.5) * arcRadius;

                // Color based on X position to create a gradient along the arc
                // Left side (Reds), Right side (Oranges/Yellows)
                const normalizedX = (this.x + arcRadius) / (arcRadius * 2);

                if (normalizedX < 0.3) {
                    // Left side (Deep Reds)
                    this.color = ['#dc2626', '#b91c1c', '#991b1b'][Math.floor(Math.random() * 3)];
                } else if (normalizedX < 0.6) {
                    // Mid-left (Bright Reds/Red-Orange)
                    this.color = ['#ef4444', '#f87171', '#ea580c'][Math.floor(Math.random() * 3)];
                } else if (normalizedX < 0.85) {
                    // Mid-right (Oranges)
                    this.color = ['#f97316', '#fb923c', '#fdba74'][Math.floor(Math.random() * 3)];
                } else {
                    // Right end (Yellows/Golds)
                    this.color = ['#f59e0b', '#fbbf24', '#fcd34d'][Math.floor(Math.random() * 3)];
                }
                
                this.origX = this.x;
                this.origY = this.y;
                this.origZ = this.z;
            }

            update(time) {
                const angleY = time * 0.0003;
                const angleX = time * 0.00015;

                let tempX = this.origX * Math.cos(angleY) - this.origZ * Math.sin(angleY);
                let tempZ = this.origZ * Math.cos(angleY) + this.origX * Math.sin(angleY);
                
                let finalY = this.origY * Math.cos(angleX) - tempZ * Math.sin(angleX);
                let finalZ = tempZ * Math.cos(angleX) + this.origY * Math.sin(angleX);
                
                this.x = tempX;
                this.y = finalY;
                this.z = finalZ;
            }

            draw() {
                const fov = 800;
                const scale = fov / (fov + this.z + 200);
                if (scale < 0) return;

                const projectedX = (this.x * scale) + (width / 2);
                const projectedY = (this.y * scale) + (height / 2);
                
                // Draw as small short lines pointing parallel to rotation
                const tailLen = 3 * scale;
                const dx = -this.y * 0.015 * scale;
                const dy = this.x * 0.015 * scale;

                ctx.beginPath();
                ctx.moveTo(projectedX, projectedY);
                ctx.lineTo(projectedX + dx, projectedY + dy);
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 2.5 * scale;
                ctx.lineCap = 'round';
                
                // Fade particles further back in 3D space
                ctx.globalAlpha = Math.max(0.1, Math.min(1, (this.z + baseRadius) / (baseRadius * 1.2)));
                ctx.stroke();
            }
        }

        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }

        function animate(time) {
            ctx.clearRect(0, 0, width, height);

            // Sort particles to draw back ones first
            particles.sort((a, b) => b.z - a.z);

            particles.forEach(p => {
                p.update(time);
                p.draw();
            });

            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);
    }

    // --- SMOOTH SCROLLING & ACTIVE LINK HIGHLIGHT ---
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const header = document.querySelector('.header');

    window.addEventListener('scroll', () => {
        let current = '';

        // Add shadow to header on scroll
        if (window.scrollY > 50) {
            header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
        } else {
            header.style.boxShadow = 'none';
        }

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 150)) {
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

    // --- ANIMATED COUNTERS ---
    const counters = document.querySelectorAll('.counter');
    const statsContainer = document.getElementById('stats-container');
    let hasAnimated = false;

    const animateCounters = () => {
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const duration = 2000; // ms
            const step = target / (duration / 16); // 60fps
            
            let current = 0;
            const updateCounter = () => {
                current += step;
                if (current < target) {
                    counter.innerText = Math.ceil(current) + '+';
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.innerText = target + '+';
                }
            };
            updateCounter();
        });
    };

    const counterObserver = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
            animateCounters();
            hasAnimated = true;
        }
    }, { threshold: 0.5 });

    if (statsContainer) {
        counterObserver.observe(statsContainer);
    }

    // --- INTERACTIVE FAQ ACCORDION ---
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            // Close other open items
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            // Toggle current item
            item.classList.toggle('active');
        });
    });

    // --- RECRUITMENT FORM SUBMISSION ---
    const recruitmentForm = document.getElementById('recruitment-form');
    const formSuccess = document.getElementById('form-success');

    if (recruitmentForm) {
        recruitmentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const btn = recruitmentForm.querySelector('button');
            const originalText = btn.innerText;
            btn.innerText = 'Submitting...';
            btn.disabled = true;

            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                branch: document.getElementById('branch').value,
                year: document.getElementById('year').value,
                wing: document.getElementById('wing').value,
                message: document.getElementById('message').value
            };

            try {
                const response = await fetch('/api/join', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    formSuccess.style.display = 'block';
                    formSuccess.style.color = 'var(--success)';
                    formSuccess.style.borderColor = 'var(--success)';
                    formSuccess.innerHTML = '<i class="fas fa-check-circle"></i> Application submitted successfully! We will contact you soon.';
                    recruitmentForm.reset();
                } else {
                    throw new Error('Server returned an error');
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                formSuccess.style.display = 'block';
                formSuccess.style.color = '#ff4d4d';
                formSuccess.style.borderColor = '#ff4d4d';
                formSuccess.innerHTML = '<i class="fas fa-exclamation-circle"></i> Failed to submit application. Please try again.';
            } finally {
                btn.innerText = originalText;
                btn.disabled = false;
                
                setTimeout(() => {
                    formSuccess.style.display = 'none';
                }, 5000);
            }
        });
    }

    // --- RANDOM PROJECT IDEA GENERATOR ---
    const generateBtn = document.getElementById('generate-btn');
    const ideaDisplay = document.getElementById('idea-display');
    
    const ideas = [
        "AI Resume Analyzer",
        "Smart Parking System",
        "IoT Plant Monitor",
        "Campus Event App",
        "Blockchain Voting System",
        "AR Interior Designer app",
        "Mental Health Chatbot",
        "Automated PDF Summarizer",
        "Skill Swap Platform",
        "Waste Segregation Robot"
    ];

    if (generateBtn && ideaDisplay) {
        generateBtn.addEventListener('click', () => {
            // Add animation class
            ideaDisplay.style.opacity = '0';
            ideaDisplay.style.transform = 'scale(0.95)';
            
            setTimeout(() => {
                const randomIndex = Math.floor(Math.random() * ideas.length);
                ideaDisplay.innerHTML = `<span style="color: var(--accent); font-size: 1.5rem;">💡</span> ${ideas[randomIndex]}`;
                
                // Remove animation class to trigger reflow and animate in
                setTimeout(() => {
                     ideaDisplay.style.transition = 'all 0.3s ease';
                     ideaDisplay.style.opacity = '1';
                     ideaDisplay.style.transform = 'scale(1)';
                }, 50);
            }, 300);
        });
    }
});
