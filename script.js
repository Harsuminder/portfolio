// ============================================
// Dark Mode Toggle
// ============================================

(function() {
    'use strict';

    // Initialize theme from localStorage or default to light
    const savedTheme = localStorage.getItem('theme') || 'light';
    const html = document.documentElement;
    
    if (savedTheme === 'dark') {
        html.classList.add('dark-theme');
        html.classList.remove('light-theme');
    } else {
        html.classList.add('light-theme');
        html.classList.remove('dark-theme');
    }

    // Theme toggle button
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle?.querySelector('.theme-icon');

    function updateThemeIcon(isDark) {
        if (themeIcon) {
            themeIcon.textContent = isDark ? '☀️' : '🌙';
        }
    }

    updateThemeIcon(savedTheme === 'dark');

    themeToggle?.addEventListener('click', () => {
        const isDark = html.classList.contains('dark-theme');
        
        if (isDark) {
            html.classList.remove('dark-theme');
            html.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
            updateThemeIcon(false);
        } else {
            html.classList.remove('light-theme');
            html.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
            updateThemeIcon(true);
        }
    });
})();

// ============================================
// Mobile Navigation
// ============================================

(function() {
    'use strict';

    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    navToggle?.addEventListener('click', () => {
        navMenu?.classList.toggle('active');
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth < 768) {
                navMenu?.classList.remove('active');
            }
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (window.innerWidth < 768 && 
            navMenu?.classList.contains('active') &&
            !navMenu.contains(e.target) &&
            !navToggle?.contains(e.target)) {
            navMenu.classList.remove('active');
        }
    });
})();

// ============================================
// Scroll Animations (Intersection Observer)
// ============================================

(function() {
    'use strict';

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all fade-in elements
    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
})();

// ============================================
// Simple Markdown Parser
// ============================================

function parseMarkdown(markdown) {
    let html = markdown;
    
    // Headers
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    
    // Lists (simple)
    html = html.replace(/^\- (.*$)/gim, '<li>$1</li>');
    html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
    
    // Paragraphs
    html = html.split('\n\n').map(para => {
        if (!para.trim()) return '';
        if (para.startsWith('<')) return para;
        return `<p>${para.trim()}</p>`;
    }).join('\n');
    
    return html;
}

// ============================================
// Load Content from Markdown Files
// ============================================

async function loadMarkdownContent() {
    try {
        // Load about.md
        const aboutResponse = await fetch('content/about.md');
        if (aboutResponse.ok) {
            const aboutText = await aboutResponse.text();
            const aboutContent = document.getElementById('about-content');
            if (aboutContent) {
                aboutContent.innerHTML = parseMarkdown(aboutText);
            }
        }

        // Load publications.md
        const pubResponse = await fetch('content/publications.md');
        if (pubResponse.ok) {
            const pubText = await pubResponse.text();
            const pubContent = document.getElementById('publications-content');
            if (pubContent) {
                // Parse publications - split by ### Publication
                const sections = pubText.split(/### Publication \d+/);
                let html = '';
                sections.forEach((section, index) => {
                    if (index === 0) return; // Skip everything before first publication
                    
                    const lines = section.split('\n').filter(l => l.trim() && !l.startsWith('---'));
                    let title = '';
                    let titleLink = '#';
                    let authors = '';
                    let venue = '';
                    let year = '';
                    let link = '#';
                    let abstract = '';
                    
                    lines.forEach(line => {
                        if (line.startsWith('**Title**:')) {
                            const titleMatch = line.match(/\[([^\]]+)\]\(([^)]+)\)/);
                            if (titleMatch) {
                                title = titleMatch[1];
                                titleLink = titleMatch[2];
                            } else {
                                title = line.replace('**Title**:', '').trim();
                            }
                        } else if (line.startsWith('**Authors**:')) {
                            authors = line.replace('**Authors**:', '').trim();
                        } else if (line.startsWith('**Venue**:')) {
                            venue = line.replace('**Venue**:', '').trim();
                        } else if (line.startsWith('**Year**:')) {
                            year = line.replace('**Year**:', '').trim();
                        } else if (line.startsWith('**Link**:')) {
                            const linkMatch = line.match(/\[([^\]]+)\]\(([^)]+)\)/);
                            if (linkMatch) {
                                link = linkMatch[2];
                            } else {
                                link = line.replace('**Link**:', '').trim();
                            }
                        } else if (line.startsWith('**Abstract**:')) {
                            abstract = line.replace('**Abstract**:', '').trim();
                        }
                    });
                    
                    const metaParts = [authors, venue, year].filter(p => p && p !== '[Placeholder]');
                    
                    html += `<div class="publication-item fade-in">
                        <h3 class="publication-title">
                            <a href="${titleLink !== '#' ? titleLink : link}" target="_blank" rel="noopener noreferrer">${title}</a>
                        </h3>
                        <div class="publication-meta">${metaParts.join(' • ')}</div>
                        ${abstract ? `<p class="publication-abstract">${abstract}</p>` : ''}
                    </div>`;
                });
                pubContent.innerHTML = html;
                
                // Observe new fade-in elements
                pubContent.querySelectorAll('.fade-in').forEach(el => {
                    const observer = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                entry.target.classList.add('visible');
                                observer.unobserve(entry.target);
                            }
                        });
                    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
                    observer.observe(el);
                });
            }
        }

        // Load projects.md (YAML frontmatter)
        const projectsResponse = await fetch('content/projects.md');
        if (projectsResponse.ok) {
            const projectsText = await projectsResponse.text();
            const projectsContent = document.getElementById('projects-content');
            if (projectsContent) {
                // Parse YAML frontmatter and projects
                const frontmatterMatch = projectsText.match(/^---\n([\s\S]*?)\n---/);
                if (frontmatterMatch) {
                    const yamlContent = frontmatterMatch[1];
                    // Simple YAML parsing for projects array
                    const projectsMatch = yamlContent.match(/projects:\s*\n((?:[\s\S](?!---))*)/);
                    if (projectsMatch) {
                        // Parse projects (simplified - using regex)
                        const projects = [];
                        const projectBlocks = projectsMatch[1].split(/- title:/);
                        
                        projectBlocks.forEach((block, index) => {
                            if (index === 0) return;
                            
                            const titleMatch = block.match(/title:\s*"([^"]+)"/);
                            const descMatch = block.match(/description:\s*"([^"]+)"/);
                            const techMatch = block.match(/tech:\s*\[(.*?)\]/s);
                            const githubMatch = block.match(/github:\s*"([^"]*)"/);
                            const externalMatch = block.match(/external:\s*"([^"]*)"/);
                            const dateMatch = block.match(/date:\s*"([^"]+)"/);
                            const featuredMatch = block.match(/featured:\s*(true|false)/);
                            
                            if (titleMatch) {
                                projects.push({
                                    title: titleMatch[1],
                                    description: descMatch ? descMatch[1] : '',
                                    tech: techMatch ? techMatch[1].split(',').map(t => t.trim().replace(/"/g, '')) : [],
                                    github: githubMatch ? githubMatch[1] : '',
                                    external: externalMatch ? externalMatch[1] : '',
                                    date: dateMatch ? dateMatch[1] : '',
                                    featured: featuredMatch ? featuredMatch[1] === 'true' : false
                                });
                            }
                        });
                        
                        // Render projects
                        let html = '';
                        projects.forEach(project => {
                            html += `
                                <div class="project-card fade-in">
                                    <div class="project-header">
                                        <div class="project-icon">📁</div>
                                        <div class="project-links">
                                            ${project.github ? `<a href="${project.github}" class="project-link" target="_blank" rel="noopener noreferrer" aria-label="GitHub">🔗</a>` : ''}
                                            ${project.external ? `<a href="${project.external}" class="project-link" target="_blank" rel="noopener noreferrer" aria-label="External">↗</a>` : ''}
                                        </div>
                                    </div>
                                    <h3 class="project-title">${project.title}</h3>
                                    <p class="project-description">${project.description}</p>
                                    <div class="project-tech">
                                        ${project.tech.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                                    </div>
                                    ${project.date ? `<div class="project-date">${project.date}</div>` : ''}
                                </div>
                            `;
                        });
                        projectsContent.innerHTML = html;
                        
                        // Observe new fade-in elements
                        projectsContent.querySelectorAll('.fade-in').forEach(el => {
                            const observer = new IntersectionObserver((entries) => {
                                entries.forEach(entry => {
                                    if (entry.isIntersecting) {
                                        entry.target.classList.add('visible');
                                        observer.unobserve(entry.target);
                                    }
                                });
                            }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
                            observer.observe(el);
                        });
                    }
                }
            }
        }

        // Load skills.md
        const skillsResponse = await fetch('content/skills.md');
        if (skillsResponse.ok) {
            const skillsText = await skillsResponse.text();
            const skillsContent = document.getElementById('skills-content');
            if (skillsContent) {
                // Parse skills
                const sections = skillsText.split('## ');
                let html = '';
                sections.forEach((section, index) => {
                    if (index === 0) return; // Skip title
                    const lines = section.split('\n').filter(l => l.trim());
                    const categoryTitle = lines[0]?.replace(/^# /, '').trim();
                    const skills = lines.slice(1).filter(l => l.startsWith('-')).map(l => l.replace(/^-\s*/, ''));
                    
                    if (categoryTitle && skills.length > 0) {
                        html += `
                            <div class="skills-category fade-in">
                                <h3>${categoryTitle}</h3>
                                <div class="skills-list">
                                    ${skills.map(skill => `<span class="skill-item">${skill}</span>`).join('')}
                                </div>
                            </div>
                        `;
                    }
                });
                skillsContent.innerHTML = html;
                
                // Observe new fade-in elements
                skillsContent.querySelectorAll('.fade-in').forEach(el => {
                    const observer = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                entry.target.classList.add('visible');
                                observer.unobserve(entry.target);
                            }
                        });
                    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
                    observer.observe(el);
                });
            }
        }
    } catch (error) {
        console.error('Error loading markdown content:', error);
    }
}

// ============================================
// Update Current Year
// ============================================

(function() {
    'use strict';
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
})();

// ============================================
// Smooth Scroll for Anchor Links
// ============================================

(function() {
    'use strict';
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offset = 80; // Account for fixed nav
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
})();

// ============================================
// Medium Articles Carousel
// ============================================

async function loadMediumArticles() {
    const carouselContent = document.querySelector('.articles-carousel-content');
    if (!carouselContent) return;

    try {
        // Use RSS2JSON API to fetch Medium RSS feed (handles CORS)
        const rssUrl = 'https://medium.com/feed/@harsuminder';
        const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
        
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error('Failed to fetch RSS feed');
        
        const data = await response.json();
        
        if (data.status === 'ok' && data.items && data.items.length > 0) {
            // Limit to top 6 articles
            const articles = data.items.slice(0, 6);
            
            // Create article cards
            let html = '';
            articles.forEach(article => {
                const title = article.title || 'Untitled';
                const link = article.link || '#';
                const pubDate = article.pubDate ? new Date(article.pubDate).toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                }) : '';
                
                // Extract thumbnail from content or use default
                let thumbnail = '';
                if (article.thumbnail) {
                    thumbnail = article.thumbnail;
                } else if (article.content) {
                    const imgMatch = article.content.match(/<img[^>]+src="([^">]+)"/i);
                    if (imgMatch && imgMatch[1]) {
                        thumbnail = imgMatch[1];
                    }
                }
                
                html += `
                    <a href="${link}" target="_blank" rel="noopener noreferrer" class="article-card">
                        ${thumbnail ? `<img src="${thumbnail}" alt="${title}" class="article-thumbnail" onerror="this.style.display='none'">` : ''}
                        <h4 class="article-title">${title}</h4>
                        ${pubDate ? `<div class="article-date">${pubDate}</div>` : ''}
                    </a>
                `;
            });
            
            // Duplicate content for seamless infinite scroll
            html += html;
            
            carouselContent.innerHTML = html;
        } else {
            // Fallback: Show message if no articles found
            carouselContent.innerHTML = `
                <div class="article-card" style="flex: 1; max-width: 100%;">
                    <p class="text-slate-400 text-center">Articles coming soon!</p>
                    <a href="https://medium.com/@harsuminder" target="_blank" rel="noopener noreferrer" class="text-teal-400 hover:text-teal-300 font-mono text-sm mt-4 text-center block">
                        Visit Medium Profile →
                    </a>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading Medium articles:', error);
        // Fallback: Show link to Medium profile
        carouselContent.innerHTML = `
            <div class="article-card" style="flex: 1; max-width: 100%;">
                <p class="text-slate-400 text-center">Unable to load articles at the moment.</p>
                <a href="https://medium.com/@harsuminder" target="_blank" rel="noopener noreferrer" class="text-teal-400 hover:text-teal-300 font-mono text-sm mt-4 text-center block">
                    Visit Medium Profile →
                </a>
            </div>
        `;
    }
}

// ============================================
// Initialize on DOM Load
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    loadMarkdownContent();
    loadMediumArticles();
});
