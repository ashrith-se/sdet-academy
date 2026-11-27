(async function () {
  const flags = await window.labReady;
  const $ = (id) => document.getElementById(id);

  // ----- custom elements with open shadow roots (nested) -----
  class LikeBadge extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML =
        '<style>button{font:inherit;padding:.3rem .6rem}span{margin-left:.5rem}</style>' +
        '<button type="button" id="like">Like</button><span id="likes" role="status">Likes: 0</span>';
      let n = 0;
      root.getElementById('like').addEventListener('click', () => {
        n += 1; root.getElementById('likes').textContent = 'Likes: ' + n;
      });
    }
  }
  class ContactCard extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML =
        '<style>:host{display:block;border:1px solid #9aa5b1;border-radius:6px;padding:1rem;background:#fff}' +
        'input,button{font:inherit;padding:.4rem .6rem}div{margin:.5rem 0}</style>' +
        '<h3>Contact card</h3>' +
        '<div><label for="who">Your name</label><br><input id="who" type="text"></div>' +
        '<button type="button" id="greet">Greet</button>' +
        '<p id="out" role="alert"></p>' +
        '<div><strong>Nested shadow root:</strong> <like-badge></like-badge></div>';
      if (!flags.has('lab-shadow-button-dead')) {
        root.getElementById('greet').addEventListener('click', () => {
          const name = root.getElementById('who').value.trim();
          root.getElementById('out').textContent = name ? 'Hello, ' + name + '!' : 'Please type your name first.';
        });
      }
    }
  }
  customElements.define('like-badge', LikeBadge);
  customElements.define('contact-card', ContactCard);

  // ----- SVG bars -----
  document.querySelectorAll('#sales-chart rect[data-day]').forEach((bar) => {
    const pick = () => {
      document.querySelectorAll('#sales-chart rect').forEach((b) => b.setAttribute('fill', '#1f6feb'));
      bar.setAttribute('fill', '#d1242f');
      $('chart-status').textContent = 'Selected bar: ' + bar.dataset.day + ' (' + bar.dataset.value + ' sales)';
    };
    bar.addEventListener('click', pick);
    bar.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  });

  // ----- canvas -----
  const canvas = $('colour-canvas');
  const g = canvas.getContext('2d');
  const regions = [
    { name: 'Red', from: 0, to: 100, color: '#d1242f' },
    { name: 'Green', from: 100, to: 200, color: '#1a7f37' },
    { name: 'Blue', from: 200, to: 300, color: '#1f6feb' },
  ];
  for (const r of regions) {
    g.fillStyle = r.color; g.fillRect(r.from, 0, r.to - r.from, 150);
    g.fillStyle = '#fff'; g.font = '16px sans-serif'; g.fillText(r.name, r.from + 30, 80);
  }
  canvas.addEventListener('click', (e) => {
    const box = canvas.getBoundingClientRect();
    const x = Math.round(e.clientX - box.left);
    const y = Math.round(e.clientY - box.top);
    const region = regions.find((r) => x >= r.from && x < r.to) || regions[regions.length - 1];
    $('canvas-status').textContent = 'Clicked at x=' + x + ', y=' + y + ' in the ' + region.name + ' region';
  });

  window.labDone();
})();
