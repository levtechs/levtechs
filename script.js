// Initialize Feather icons when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (typeof feather !== 'undefined') {
    feather.replace();
  }
  
  // Add keyboard navigation enhancements
  document.addEventListener('keydown', (e) => {
    // Press 'Esc' to close any open mobile menus
    if (e.key === 'Escape') {
      document.querySelectorAll('.mobile-menu').forEach(menu => {
        menu.classList.remove('open');
      });
    }
  });
});

// Smooth scroll for anchor links with offset for sticky header
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const target = document.querySelector(targetId);
    
    if (target) {
      const headerOffset = 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  });
});

// Console easter egg
console.log('%c Lev Smolsky ', 'background: #000; color: #fff; font-size: 20px; font-weight: bold;');
console.log('%c Student • Developer • Researcher ', 'background: #fff; color: #000; font-size: 12px; border: 2px solid #000;');
console.log('Found a bug? Email me: smolsky.lev@gmail.com');
