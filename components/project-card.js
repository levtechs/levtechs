class ProjectCard extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'link', 'status', 'tech', 'description'];
  }
  
  attributeChangedCallback() {
    if (this.shadowRoot) {
      this.render();
    }
  }
  
  connectedCallback() {
    this.render();
  }
  
  render() {
    const title = this.getAttribute('title') || '';
    const link = this.getAttribute('link') || '#';
    const status = this.getAttribute('status') || '';
    const tech = this.getAttribute('tech') || '';
    const description = this.getAttribute('description') || '';
    
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: flex;
          flex-direction: column;
          border: 4px solid black;
          padding: 2rem;
          height: 100%;
          background: white;
          transition: all 0.15s ease;
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }
        :host(:hover) {
          transform: translate(-4px, -4px);
          box-shadow: 8px 8px 0 0 black;
        }
        .card-link {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1;
        }
        .status-badge {
          position: absolute;
          top: 0;
          right: 0;
          background: black;
          color: white;
          padding: 0.25rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          z-index: 2;
        }
        .content {
          position: relative;
          z-index: 2;
          pointer-events: none;
        }
        .title {
          color: black;
          font-weight: 800;
          font-size: 1.5rem;
          line-height: 1.2;
          margin-bottom: 0.75rem;
          border-bottom: 3px solid black;
          padding-bottom: 0.5rem;
          text-transform: uppercase;
          letter-spacing: -0.02em;
        }
        .tech {
          font-size: 0.75rem;
          font-weight: 700;
          color: #555;
          margin-bottom: 1.25rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          line-height: 1.4;
        }
        .description {
          flex: 1;
          line-height: 1.7;
          font-size: 0.95rem;
          margin-bottom: 1.5rem;
        }
        .arrow {
          font-size: 2rem;
          line-height: 1;
          align-self: flex-end;
          transition: transform 0.2s;
        }
        :host(:hover) .arrow {
          transform: translate(4px, -4px);
        }
        @media (max-width: 640px) {
          :host {
            padding: 1.5rem;
          }
          .title {
            font-size: 1.25rem;
          }
        }
      </style>
      
      <a href="${link}" class="card-link" target="_blank" rel="noopener noreferrer"></a>
      <div class="status-badge">${status}</div>
      <div class="content">
        <div class="title">${title}</div>
        <div class="tech">${tech}</div>
        <div class="description">${description}</div>
        <div class="arrow">↗</div>
      </div>
    `;
  }
}

customElements.define('project-card', ProjectCard);
