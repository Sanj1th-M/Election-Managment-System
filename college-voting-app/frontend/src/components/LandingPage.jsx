/**
 * =====================================================
 * MODEL RESIDENTIAL POLYTECHNIC COLLEGE
 * Premium Landing Page Component - Dribbble Inspired
 * =====================================================
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

// Particle class for animated background
class Particle {
    constructor(x, y, canvasWidth, canvasHeight) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 0.3 - 0.15;
        this.speedY = Math.random() * 0.3 - 0.15;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > this.canvasWidth) this.x = 0;
        if (this.x < 0) this.x = this.canvasWidth;
        if (this.y > this.canvasHeight) this.y = 0;
        if (this.y < 0) this.y = this.canvasHeight;
    }

    draw(ctx) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function LandingPage() {
    const canvasRef = useRef(null);
    const [activeFeature, setActiveFeature] = useState(null);
    const [activeTech, setActiveTech] = useState(null);

    useEffect(() => {
        const handleScroll = () => window.scrollY;
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Scroll animations with Intersection Observer
    useEffect(() => {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observerCallback = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                } else {
                    // Remove class when element leaves viewport so animation can replay
                    entry.target.classList.remove('animate-in');
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        // Observe all sections with the animate-on-scroll class
        const elements = document.querySelectorAll('.animate-on-scroll');
        elements.forEach(el => observer.observe(el));

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let particlesArray = [];
        let animationFrameId;

        const initCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;

            particlesArray = [];
            const numberOfParticles = (canvas.width * canvas.height) / 15000;

            for (let i = 0; i < numberOfParticles; i++) {
                const x = Math.random() * canvas.width;
                const y = Math.random() * canvas.height;
                particlesArray.push(new Particle(x, y, canvas.width, canvas.height));
            }
        };

        const connectParticles = () => {
            for (let a = 0; a < particlesArray.length; a++) {
                for (let b = a + 1; b < particlesArray.length; b++) {
                    const dx = particlesArray[a].x - particlesArray[b].x;
                    const dy = particlesArray[a].y - particlesArray[b].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 120) {
                        ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 * (1 - distance / 120)})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                        ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                        ctx.stroke();
                    }
                }
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < particlesArray.length; i++) {
                particlesArray[i].update();
                particlesArray[i].draw(ctx);
            }

            connectParticles();
            animationFrameId = requestAnimationFrame(animate);
        };

        const handleResize = () => {
            initCanvas();
        };

        initCanvas();
        animate();

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    const features = [
        {
            icon: 'lock',
            title: 'ACID Compliance',
            description: 'Atomic transactions ensure vote integrity with all-or-nothing recording',
            gradient: 'from-gray-700 to-gray-900',
            impl: (
                <>
                    We use PostgreSQL <code className="bg-blue-500/20 text-blue-200 px-1 rounded">BEGIN</code> and{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">COMMIT</code> transaction blocks for every vote.
                    If any part fails, the entire transaction is <code className="bg-blue-500/20 text-blue-200 px-1 rounded">ROLLBACK</code>ed.
                    This guarantees zero partial data or "hanging" votes.
                </>
            )
        },
        {
            icon: 'settings',
            title: 'Pessimistic Locking',
            description: 'Database-level locks prevent race conditions and double voting',
            gradient: 'from-gray-600 to-gray-800',
            impl: (
                <>
                    In our Node.js backend, we use the SQL command{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">SELECT ... FOR UPDATE</code>.
                    This strictly locks the voter's row during the transaction. Even if a user clicks "Vote" twice instantly,
                    the second request waits and then fails as the vote is already recorded.
                </>
            )
        },
        {
            icon: 'person',
            title: 'Secret Ballot',
            description: 'True anonymity through architectural data decoupling',
            gradient: 'from-gray-700 to-gray-900',
            impl: (
                <>
                    We maintain two decoupled tables: <code className="bg-blue-500/20 text-blue-200 px-1 rounded">voter_participation</code>{' '}
                    (tracks WHO voted) and <code className="bg-blue-500/20 text-blue-200 px-1 rounded">votes</code> (tracks WHAT was voted).
                    <strong>There is NO foreign key</strong> linking these tables, making it mathematically impossible to trace a vote back to a student.
                </>
            )
        },
        {
            icon: 'schedule',
            title: 'Timezone Integrity',
            description: 'Server-enforced IST prevents client-side manipulation',
            gradient: 'from-gray-600 to-gray-800',
            impl: (
                <>
                    We enforce <code className="bg-blue-500/20 text-blue-200 px-1 rounded">process.env.TZ = 'Asia/Kolkata'</code>{' '}
                    at application startup. All election start/end checks are performed against the trusted Server Time, not the Client Time.
                </>
            )
        },
        {
            icon: 'shield',
            title: 'Defense in Depth',
            description: 'Multi-layer security with Bcrypt, secure sessions, and SQL protection',
            gradient: 'from-gray-700 to-gray-900',
            impl: (
                <>
                    1. <strong>Input Validation:</strong> Strict regex for all inputs.<br />
                    2. <strong>Bcrypt:</strong> Industry-standard hashing for passwords.<br />
                    3. <strong>Helmet.js:</strong> Sets secure HTTP headers (HSTS, X-Frame-Options).<br />
                    4. <strong>HttpOnly Cookies:</strong> Prevents XSS attacks from stealing session tokens.
                </>
            )
        },
        {
            icon: 'analytics',
            title: 'Real-time Analytics',
            description: 'Live monitoring dashboards with instant vote tallying',
            gradient: 'from-gray-600 to-gray-800',
            impl: (
                <>
                    Our efficient SQL queries allow for instant vote tallying. The Admin Dashboard polls the{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">/api/admin/stats</code> endpoint,
                    which runs optimized aggregation queries (<code className="bg-blue-500/20 text-blue-200 px-1 rounded">COUNT(*)</code>,{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">GROUP BY</code>) to return live results in milliseconds.
                </>
            )
        },
    ];

    const techStack = [
        {
            name: 'React',
            icon: '/react-icon.svg',
            color: 'from-gray-300 to-gray-400',
            isImage: true,
            desc: 'Our dynamic, component-based UI library.',
            impl: (
                <>
                    We use <code className="bg-blue-500/20 text-blue-200 px-1 rounded">React 18</code> with{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">React Router v6</code> for client-side routing.
                    State is managed with React's built-in <code className="bg-blue-500/20 text-blue-200 px-1 rounded">useState</code> and{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">useEffect</code> hooks. Protected routes ensure unauthenticated users cannot access voter or admin pages.
                </>
            )
        },
        {
            name: 'Node.js',
            icon: '/nodejs-icon.svg',
            color: 'from-gray-400 to-gray-500',
            isImage: true,
            desc: 'Our high-performance server-side JavaScript runtime.',
            impl: (
                <>
                    Node.js powers our backend. We enforce{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">process.env.TZ = 'Asia/Kolkata'</code>{' '}
                    at startup to lock all timestamps to IST, preventing timezone-based deadline exploits. All secrets are loaded from <code className="bg-blue-500/20 text-blue-200 px-1 rounded">.env</code> via <code className="bg-blue-500/20 text-blue-200 px-1 rounded">dotenv</code>.
                </>
            )
        },
        {
            name: 'Express',
            icon: 'bolt',
            color: 'from-gray-300 to-gray-400',
            isImage: false,
            desc: 'Fast, minimal web framework for our REST API.',
            impl: (
                <>
                    Our Express API uses layered middleware: <strong>Helmet.js</strong> for secure HTTP headers,{' '}
                    <strong>express-session</strong> with <code className="bg-blue-500/20 text-blue-200 px-1 rounded">HttpOnly</code> and{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">Secure</code> cookie flags,
                    and a custom <code className="bg-blue-500/20 text-blue-200 px-1 rounded">isAuthenticated</code> middleware that guards all protected routes.
                </>
            )
        },
        {
            name: 'PostgreSQL',
            icon: 'storage',
            color: 'from-gray-400 to-gray-500',
            isImage: false,
            desc: 'Our ACID-compliant, production-grade database.',
            impl: (
                <>
                    We use PostgreSQL's strict <strong>ACID guarantees</strong>. Every vote is wrapped in a{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">BEGIN / COMMIT</code> block.
                    We use <code className="bg-blue-500/20 text-blue-200 px-1 rounded">SELECT ... FOR UPDATE</code>{' '}
                    for row-level pessimistic locking, and <code className="bg-blue-500/20 text-blue-200 px-1 rounded">pg</code>{' '}
                    (node-postgres) with parameterized queries to prevent SQL injection.
                </>
            )
        },
        {
            name: 'Tailwind',
            icon: 'palette',
            color: 'from-gray-300 to-gray-400',
            isImage: false,
            desc: 'Utility-first CSS for our glassmorphism UI.',
            impl: (
                <>
                    All UI components follow a consistent <strong>Glassmorphism</strong> design system:{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">backdrop-blur</code>,{' '}
                    <code className="bg-blue-500/20 text-blue-200 px-1 rounded">bg-white/5</code>,{' '}
                    and <code className="bg-blue-500/20 text-blue-200 px-1 rounded">border-white/10</code>.
                    Custom keyframe animations (shimmer, modalIn) are defined directly in the component's style block for zero-dependency motion.
                </>
            )
        },
        {
            name: 'Cloud',
            icon: 'cloud',
            color: 'from-gray-400 to-gray-500',
            isImage: false,
            desc: 'Deployed on modern cloud infrastructure.',
            impl: (
                <>
                    The stack is deployable to <strong>Vercel</strong> (frontend),{' '}
                    <strong>Render</strong> (backend Node.js server), and <strong>Neon</strong> (serverless PostgreSQL).
                    Environment variables are managed via the platform's secret store,
                    keeping credentials out of the repository.
                </>
            )
        },
    ];

    return (
        <div className="landing min-h-screen bg-black text-white overflow-x-hidden">
            {/* Animated Network Background */}
            <canvas ref={canvasRef} className="fixed inset-0 z-0" />

            {/* Gradient Overlay */}
            <div className="fixed inset-0 bg-gradient-to-br from-gray-900/20 via-black to-gray-800/20 pointer-events-none z-0" />

            {/* Content */}
            <div className="relative z-10">
                {/* Hero Section */}
                <section className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
                    <div className="max-w-6xl mx-auto text-center relative z-10">
                        {/* Main Heading */}
                        <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight">
                            <span className="text-shimmer inline-block">
                                Secure Digital
                            </span>
                            <br />
                            <span className="text-shimmer inline-block [animation-delay:0.5s]">
                                Democracy
                            </span>
                        </h1>

                        {/* Subtitle */}
                        <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
                            Production-grade electronic voting built with{' '}
                            <span className="text-white font-semibold">ACID compliance</span>,{' '}
                            <span className="text-gray-300 font-semibold">pessimistic locking</span>, and
                            <span className="text-gray-400 font-semibold"> defense-in-depth</span> security
                        </p>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                            <Link
                                to="/login"
                                className="group relative px-8 py-4 rounded-2xl font-bold text-lg overflow-hidden transition-all duration-300 hover:scale-105"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-black rounded-2xl" />
                                <div className="absolute inset-0 bg-gradient-to-r from-gray-700 to-gray-900 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300 opacity-75" />
                                <span className="relative flex items-center gap-2">
                                    Launch Application
                                    <svg
                                        className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M13 7l5 5m0 0l-5 5m5-5H6"
                                        />
                                    </svg>
                                </span>
                            </Link>

                            <a
                                href="#features"
                                className="group px-8 py-4 rounded-2xl font-bold text-lg border-2 border-white/30 backdrop-blur-xl hover:border-white/60 hover:bg-white/10 transition-all duration-300"
                            >
                                Explore Features
                            </a>
                        </div>


                    </div>

                    {/* Scroll Indicator */}
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
                        <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </section>

                {/* Features Section */}
                <section id="features" className="relative py-32 px-6">
                    <div className="max-w-7xl mx-auto">
                        {/* Section Header */}
                        <div className="text-center mb-20 animate-on-scroll">
                            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                                Security Architecture                            </h2>
                            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                                Every layer designed to prevent fraud and guarantee integrity
                            </p>
                        </div>

                        {/* Features Grid */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-on-scroll">
                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    onClick={() => setActiveFeature(feature)}
                                    className="group relative p-8 rounded-3xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-xl hover:border-white/50 transition-all duration-500 hover:-translate-y-2 hover:scale-105 cursor-pointer"
                                >
                                    {/* Glow effect */}
                                    <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-white/0 to-gray-600/0 group-hover:from-white/5 group-hover:to-gray-600/5 transition-all duration-500 pointer-events-none" />

                                    {/* Icon */}
                                    <div
                                        className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                                    >
                                        <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} blur-xl opacity-50 group-hover:opacity-75 transition-opacity`} />
                                        <span className="material-symbols-outlined relative text-4xl text-white">{feature.icon}</span>
                                    </div>

                                    {/* Content */}
                                    <h3 className="relative text-2xl font-bold mb-3">{feature.title}</h3>
                                    <p className="relative text-gray-400 leading-relaxed mb-4">{feature.description}</p>

                                    <div className="relative flex items-center text-sm font-bold text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                                        <span className="material-symbols-outlined text-lg mr-1">touch_app</span>
                                        Click to reveal implementation
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Tech Stack Section */}
                <section className="relative py-32 px-6">
                    <div className="max-w-7xl mx-auto">
                        {/* Section Header */}
                        <div className="text-center mb-20 animate-on-scroll">
                            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                                Modern Technology
                            </h2>
                            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                                Built with the PERN stack for scale, security, and performance
                            </p>
                        </div>

                        {/* Tech Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 animate-on-scroll">
                            {techStack.map((tech, index) => (
                                <div
                                    key={index}
                                    onClick={() => setActiveTech(tech)}
                                    className="group relative p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl text-center hover:bg-white/10 hover:border-white/50 transition-all duration-300 hover:-translate-y-2 cursor-pointer"
                                >
                                    {tech.isImage ? (
                                        <img
                                            src={tech.icon}
                                            alt={tech.name}
                                            className="w-12 h-12 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 opacity-90 pointer-events-none"
                                        />
                                    ) : (
                                        <span className="material-symbols-outlined text-5xl mb-4 inline-block group-hover:scale-110 transition-transform duration-300 text-white pointer-events-none">
                                            {tech.icon}
                                        </span>
                                    )}
                                    <div className={`text-lg font-bold bg-gradient-to-r ${tech.color} bg-clip-text text-transparent`}>
                                        {tech.name}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        tap to explore
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Problem/Solution Section */}
                <section className="relative py-32 px-6">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid md:grid-cols-2 gap-8 animate-on-scroll">
                            {/* Problem */}
                            <div className="group relative p-10 rounded-3xl bg-gradient-to-br from-gray-500/10 to-gray-600/5 border border-gray-500/20 backdrop-blur-xl hover:border-gray-500/40 transition-all duration-300">
                                <h3 className="text-3xl font-black mb-8 flex items-center gap-3">
                                    <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                    <span className="bg-gradient-to-r from-gray-300 to-gray-400 bg-clip-text text-transparent">
                                        The Problem
                                    </span>
                                </h3>
                                <ul className="space-y-4">
                                    {[
                                        'Race conditions enable double voting',
                                        'Compromised anonymity through traceable data',
                                        'Client-side manipulation vulnerabilities',
                                        'SQL injection and session hijacking',
                                        'Timezone exploits for deadline bypass',
                                    ].map((problem, index) => (
                                        <li key={index} className="flex gap-3 text-gray-300">
                                            <span className="text-gray-400 font-bold mt-1">→</span>
                                            <span>{problem}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Solution */}
                            <div className="group relative p-10 rounded-3xl bg-gradient-to-br from-white/10 to-gray-400/5 border border-white/20 backdrop-blur-xl hover:border-white/40 transition-all duration-300">
                                <h3 className="text-3xl font-black mb-8 flex items-center gap-3">
                                    <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                        The Solution
                                    </span>
                                </h3>
                                <ul className="space-y-4">
                                    {[
                                        'Pessimistic locking prevents concurrent votes',
                                        'Architectural anonymity via data decoupling',
                                        'Server-side validation eliminates fraud',
                                        'Parameterized queries and secure sessions',
                                        'IST enforcement at the server level',
                                    ].map((solution, index) => (
                                        <li key={index} className="flex gap-3 text-gray-300">
                                            <svg className="w-5 h-5 text-green-400 mt-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                            </svg>
                                            <span>{solution}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Buttons Section */}
                <section className="relative py-20 px-6">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center animate-on-scroll">
                            <Link
                                to="/login"
                                className="group relative px-8 py-4 rounded-2xl font-bold text-lg overflow-hidden transition-all duration-300 hover:scale-105"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-gray-800 to-black rounded-2xl" />
                                <div className="absolute inset-0 bg-gradient-to-r from-gray-700 to-gray-900 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300 opacity-75" />
                                <span className="relative flex items-center gap-2">
                                    Launch Application
                                    <svg
                                        className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M13 7l5 5m0 0l-5 5m5-5H6"
                                        />
                                    </svg>
                                </span>
                            </Link>

                            <a
                                href="https://github.com/Sanj1th-M/Election-Managment-System"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group px-8 py-4 rounded-2xl font-bold text-lg border-2 border-white/30 backdrop-blur-xl hover:border-white/60 hover:bg-white/10 transition-all duration-300"
                            >
                                View on GitHub
                            </a>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="relative py-12 px-6 border-t border-white/10">
                    <div className="max-w-7xl mx-auto text-center">
                        <p className="text-gray-500">© 2026 Model Residential Polytechnic College. All rights reserved.</p>
                    </div>
                </footer>
            </div>


            {/* Modal */}
            {activeFeature && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                    onClick={() => setActiveFeature(null)}
                >
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

                    <div
                        className="relative w-full max-w-2xl bg-zinc-950/95 border border-white/5 rounded-3xl p-8 shadow-2xl animate-modal-in"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setActiveFeature(null)}
                            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
                        >
                            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Header */}
                        <div className="flex items-center gap-4 mb-6">
                            <div className={`p-4 rounded-2xl bg-gradient-to-br ${activeFeature.gradient}`}>
                                <span className="material-symbols-outlined text-3xl text-white">{activeFeature.icon}</span>
                            </div>
                            <h3 className="text-3xl font-bold">{activeFeature.title}</h3>
                        </div>

                        {/* Description */}
                        <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                            {activeFeature.description}
                        </p>

                        {/* Implementation Details */}
                        <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
                            <h4 className="flex items-center gap-2 text-blue-300 font-bold mb-4">
                                <span className="material-symbols-outlined text-xl">code</span>
                                Technical Implementation
                            </h4>
                            <div className="text-gray-400 leading-7">
                                {activeFeature.impl}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tech Modal */}
            {activeTech && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                    onClick={() => setActiveTech(null)}
                >
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

                    <div
                        className="relative w-full max-w-2xl bg-zinc-950/95 border border-white/5 rounded-3xl p-8 shadow-2xl animate-modal-in"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setActiveTech(null)}
                            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
                        >
                            <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Header */}
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-4 rounded-2xl bg-white/10">
                                {activeTech.isImage ? (
                                    <img src={activeTech.icon} alt={activeTech.name} className="w-10 h-10 object-contain" />
                                ) : (
                                    <span className="material-symbols-outlined text-4xl text-white">{activeTech.icon}</span>
                                )}
                            </div>
                            <h3 className="text-3xl font-bold">{activeTech.name}</h3>
                        </div>

                        {/* Description */}
                        <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                            {activeTech.desc}
                        </p>

                        {/* Implementation Details */}
                        <div className="bg-black/40 rounded-2xl p-6 border border-white/5">
                            <h4 className="flex items-center gap-2 text-blue-300 font-bold mb-4">
                                <span className="material-symbols-outlined text-xl">code</span>
                                Technical Implementation
                            </h4>
                            <div className="text-gray-400 leading-7">
                                {activeTech.impl}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Custom Styles */}
            <style jsx>{`
                /* Scroll Animation Styles */
                .animate-on-scroll {
                    opacity: 0;
                    transform: translateY(50px);
                    transition: opacity 0.8s ease-out, transform 0.8s ease-out;
                }

                .animate-on-scroll.animate-in {
                    opacity: 1;
                    transform: translateY(0);
                }

                /* Stagger animations for grid items */
                .animate-on-scroll > * {
                    opacity: 0;
                    transform: translateY(30px);
                    transition: opacity 0.6s ease-out, transform 0.6s ease-out;
                }

                .animate-on-scroll.animate-in > *:nth-child(1) { transition-delay: 0.1s; }
                .animate-on-scroll.animate-in > *:nth-child(2) { transition-delay: 0.2s; }
                .animate-on-scroll.animate-in > *:nth-child(3) { transition-delay: 0.3s; }
                .animate-on-scroll.animate-in > *:nth-child(4) { transition-delay: 0.4s; }
                .animate-on-scroll.animate-in > *:nth-child(5) { transition-delay: 0.5s; }
                .animate-on-scroll.animate-in > *:nth-child(6) { transition-delay: 0.6s; }

                .animate-on-scroll.animate-in > * {
                    opacity: 1;
                    transform: translateY(0);
                }

                @keyframes modalIn {
                    from {
                        opacity: 0;
                        transform: scale(0.92) translateY(16px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }

                .animate-modal-in {
                    animation: modalIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                }
            `}</style>
        </div>
    );
}

export default LandingPage;
