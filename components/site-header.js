class SiteHeader extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.render();
    this.setupIntersectionObserver();
    this.setupEventListeners();
  }

  disconnectedCallback() {
    if (this.observer) this.observer.disconnect();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          position: fixed;
          bottom: 2rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
          font-family: 'JetBrains Mono', monospace;
          width: auto;
          max-width: 95vw;
        }

        .caliper-body {
          position: relative;
          background: #ffffff;
          border: 2px solid #1a1a1a;
          display: flex;
          align-items: center;
          padding: 0;
          box-shadow: 0 10px 20px -5px rgba(0,0,0,0.15);
          user-select: none;
        }

        /* The Ruler Scale */
        .ruler-scale {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 6px;
          display: flex;
          justify-content: space-between;
          padding: 0 10px;
          pointer-events: none;
          opacity: 0.3;
        }

        .tick {
          width: 1px;
          height: 100%;
          background: #000;
        }
        .tick.major { height: 100%; background: #000; width: 1px; }
        .tick.minor { height: 50%; background: #000; margin-top: 0; }

        /* The Sliding Jaw (Active Indicator) */
        .caliper-jaw {
          position: absolute;
          top: -4px;
          bottom: -4px;
          border: 2px solid #000;
          background: rgba(255, 255, 255, 0.9);
          width: 0; /* Set dynamically */
          transform: translateX(0); /* Set dynamically */
          transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1), width 0.3s ease;
          pointer-events: none;
          z-index: 1;
          
          /* Mechanical detail: The red indicator line */
          display: flex;
          justify-content: center;
        }
        
        .caliper-jaw::before {
          content: '';
          position: absolute;
          top: -6px;
          width: 2px;
          height: 6px;
          background: #ff3333; /* Red precision marker */
        }
        
        .caliper-jaw::after {
          content: '';
          position: absolute;
          bottom: -6px;
          width: 2px;
          height: 6px;
          background: #ff3333;
        }

        /* Navigation Links */
        .nav-items {
          display: flex;
          position: relative;
          z-index: 2;
        }

        .nav-link {
          text-decoration: none;
          color: #666;
          font-weight: 500;
          font-size: 0.85rem;
          padding: 1rem 1.5rem;
          transition: color 0.2s;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          position: relative;
        }
        
        /* Add tick marks between items */
        .nav-link:not(:last-child)::after {
          content: '';
          position: absolute;
          right: 0;
          top: 25%;
          bottom: 25%;
          width: 1px;
          background: #ddd;
        }

        .nav-link:hover {
          color: #000;
        }

        .nav-link.active {
          color: #000;
          font-weight: 800;
        }

        @media (max-width: 600px) {
          :host {
            bottom: 1.5rem;
            width: 90%;
          }
          .caliper-body {
            width: 100%;
          }
          .nav-items {
            width: 100%;
            justify-content: space-between;
          }
          .nav-link {
            padding: 1rem 0;
            flex: 1;
            text-align: center;
            font-size: 0.75rem;
          }
          .nav-link:not(:last-child)::after {
             display: none;
          }
          .ruler-scale {
             display: none; /* Too busy for mobile */
          }
        }
      </style>

      <div class="caliper-body">
        <!-- Decorative Ruler Scale (Top) -->
        <div class="ruler-scale">
          ${Array(50).fill('<div class="tick minor"></div>').join('')}
        </div>

        <!-- The Sliding Indicator -->
        <div class="caliper-jaw" id="jaw"></div>

        <!-- Links -->
        <nav class="nav-items" id="navItems">
          <a href="#about" class="nav-link" data-target="about">About</a>
          <a href="#experience" class="nav-link" data-target="experience">Exp</a>
          <a href="#projects" class="nav-link" data-target="projects">Work</a>
          <a href="#contact" class="nav-link" data-target="contact">Mail</a>
        </nav>
      </div>
    `;
  }

  setupEventListeners() {
    // Smooth Scroll Click Handler
    const links = this.shadowRoot.querySelectorAll('.nav-link');
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const target = document.querySelector(targetId);
        
        if (target) {
          // Calculate center offset? Or just simple scroll
          // Since header is at bottom, we don't need top offset usually.
          // But let's give it a little breathing room.
          const offset = 40;
          const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
          
          window.scrollTo({
            top: top,
            behavior: 'smooth'
          });
        }
      });
    });
    
    // Update jaw on resize to keep it aligned
    window.addEventListener('resize', () => {
        const active = this.shadowRoot.querySelector('.nav-link.active');
        if (active) this.moveJawTo(active);
    });
  }

  moveJawTo(element) {
    const jaw = this.shadowRoot.getElementById('jaw');
    const navRect = this.shadowRoot.getElementById('navItems').getBoundingClientRect();
    const elemRect = element.getBoundingClientRect();
    
    // Calculate relative position within the container
    const left = elemRect.left - navRect.left;
    const width = elemRect.width;
    
    jaw.style.width = `${width}px`;
    jaw.style.transform = `translateX(${left}px)`;
  }

  setupIntersectionObserver() {
    const sections = ['about', 'experience', 'projects', 'contact'];
    
    // Observer options: Trigger when section is roughly in the middle of viewport
    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -30% 0px',
      threshold: 0
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          
          // Update active classes
          this.shadowRoot.querySelectorAll('.nav-link').forEach(link => {
            if (link.dataset.target === id) {
                link.classList.add('active');
                this.moveJawTo(link);
            } else {
                link.classList.remove('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(id => {
      const el = document.querySelector(`#${id}`);
      if (el) this.observer.observe(el);
    });
    
    // Initialize jaw position (default to first item if nothing intersected yet)
    setTimeout(() => {
        const first = this.shadowRoot.querySelector('.nav-link');
        if (first && !this.shadowRoot.querySelector('.nav-link.active')) {
            this.moveJawTo(first);
        }
    }, 100);
  }
}

customElements.define('site-header', SiteHeader);
