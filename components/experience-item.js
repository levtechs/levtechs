class ExperienceItem extends HTMLElement {
  static get observedAttributes() {
    return ['title', 'company', 'period', 'location', 'details', 'link'];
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
    const company = this.getAttribute('company') || '';
    const period = this.getAttribute('period') || '';
    const location = this.getAttribute('location') || '';
    const link = this.getAttribute('link') || '';
    
    let details = [];
    try {
      details = JSON.parse(this.getAttribute('details') || '[]');
    } catch (e) {
      details = [];
    }
    
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          border: 4px solid black;
          padding: 2rem;
          background: white;
          transition: all 0.15s ease;
          position: relative;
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
        .content {
          position: relative;
          z-index: 2;
          pointer-events: none;
        }
        .header {
          border-bottom: 3px solid black;
          padding-bottom: 1rem;
          margin-bottom: 1.25rem;
        }
        .title-row {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: baseline;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        h3 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: -0.02em;
          line-height: 1.2;
        }
        .company {
          font-weight: 700;
          font-size: 1.1rem;
          color: #000;
        }
        .meta {
          display: flex;
          gap: 1.5rem;
          font-size: 0.875rem;
          font-weight: 600;
          color: #555;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .meta span {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        ul {
          margin: 0;
          padding-left: 1.5rem;
          list-style: none;
        }
        li {
          margin-bottom: 0.75rem;
          line-height: 1.6;
          font-size: 0.95rem;
          position: relative;
          padding-left: 0.5rem;
        }
        li::before {
          content: "▸";
          position: absolute;
          left: -1.25rem;
          color: black;
          font-weight: bold;
        }
        @media (max-width: 640px) {
          :host {
            padding: 1.5rem;
          }
          h3 {
            font-size: 1.25rem;
          }
          .meta {
            flex-direction: column;
            gap: 0.25rem;
          }
        }
      </style>
      
      ${link ? `<a href="${link}" class="card-link" target="_blank" rel="noopener noreferrer"></a>` : ''}
      <div class="content">
        <div class="header">
          <div class="title-row">
            <h3>${title}</h3>
          </div>
          <div class="company">${company}</div>
          <div class="meta">
            <span>${period}</span>
            <span>${location}</span>
          </div>
        </div>
        
        <ul>
          ${details.map(d => `<li>${d}</li>`).join('')}
        </ul>
      </div>
    `;
  }
}

customElements.define('experience-item', ExperienceItem);
