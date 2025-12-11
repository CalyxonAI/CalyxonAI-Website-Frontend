// AIO JS: stitches components into the Core HTML (index.html)
const components = ['navbar-sticky-glass-effect.html', 'home-hero-section.html', 'our-services-section.html', 'partners-testimonials-section.html', 'how-it-works-section.html', 'pricing-section.html', 'about-calyxon-section.html', 'about-us-section.html', 'footer.html', 'email-signup-modal.html', 'javascript.html'];

async function loadComponents() {
  const root = document.getElementById('app');
  if (!root) { console.error('No #app element found in index.html'); return; }
  for (const comp of components) {
    try {
      const resp = await fetch('Home/Components/' + comp);
      if (!resp.ok) throw new Error('Failed to load ' + comp);
      const html = await resp.text();
      const wrapper = document.createElement('div');
      wrapper.className = 'loaded-component';
      wrapper.innerHTML = html;
      // append preserving top-level nodes
      while (wrapper.firstChild) root.appendChild(wrapper.firstChild);
    } catch (err) {
      console.error(err);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadComponents();
});

// small helper to dynamically load assets if needed in future
async function loadAsset(path) {
  // currently unused placeholder
  return path;
}

// expose for debugging
window._CalyxonComponents = components;
