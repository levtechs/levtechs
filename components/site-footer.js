class SiteFooter extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          border-top: 4px solid black;
          background: white;
          margin-top: 6rem;
        }
        footer {
          max-width: 80rem;
          margin: 0 auto;
          padding: 3rem 1rem;
          text-align: center;
        }
        .grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
          margin-bottom: 3rem;
          text-align: left;
        }
        @media (min-width: 640px) {
          .grid {
            grid-template-columns: repeat(3, 1fr);
            text-align: center;
          }
        }
        .col h4 {
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 1rem;
          border-bottom: 2px solid black;
          padding-bottom: 0.5rem;
          display: inline-block;
        }
        .col a {
          display: block;
          color: black;
          text-decoration: none;
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          transition: all 0.1s;
        }
        .col a:hover {
          background: black;
          color: white;
