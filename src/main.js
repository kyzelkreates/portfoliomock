// 4P3X Verse Portfolio — main.js (Vite)
// One Modular Architecture. Many AI-Powered Products.
// Powered by 4P3X Intelligent AI — Created by Kyzel Kreates

import './styles/styles.css';
import { PROJECTS } from './data/projects.js';
import { getGuideAnswer } from './data/guideKnowledge.js';

'use strict';

/* ==================================================
   REVEAL ON SCROLL — must be set up before renderDemos
   so cards can be observed after injection
   ================================================== */
let revealObserver;

function setupReveal() {
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.10, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

/* ==================================================
   DEMO GRID RENDERER
   ================================================== */
function renderDemos() {
  const grid = document.getElementById('demoGrid');
  if (!grid) return;

  grid.innerHTML = PROJECTS.map((p) => `
    <article
      class="demo-card reveal"
      style="--accent:${p.accent}"
      role="button"
      tabindex="0"
      aria-label="View details for ${p.name}"
      data-project-id="${p.id}"
    >
      <p class="demo-cat">${p.category}</p>
      <h3>${p.name}</h3>
      <p class="demo-tagline">${p.tagline}</p>
      <ul class="demo-bullets">
        ${p.bullets.map(b => `<li>${b}</li>`).join('')}
      </ul>
      <div class="demo-footer">
        <div class="demo-badges">
          <span class="badge green">${p.dashboardPwaStatus}</span>
          <span class="badge gold">${p.demoLiveStatus}</span>
          ${p.pwaReady ? '<span class="badge purple">PWA-ready</span>' : ''}
        </div>
        <div class="demo-actions">
          <button class="demo-btn" data-action="detail" data-project-id="${p.id}" aria-label="View project detail for ${p.name}">
            View Detail
          </button>
          <button class="demo-btn guide" data-action="guide" data-project-id="${p.id}" aria-label="Ask AI about ${p.name}">
            Ask AI
          </button>
        </div>
        <p class="demo-placeholder">${p.demoUrl === '#' ? 'Demo link to be added' : ''}</p>
      </div>
    </article>
  `).join('');

  // Wire action buttons
  grid.querySelectorAll('[data-action="detail"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openModal(btn.getAttribute('data-project-id'));
    });
  });

  grid.querySelectorAll('[data-action="guide"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const project = PROJECTS.find(p => p.id === btn.getAttribute('data-project-id'));
      if (project) askGuideAboutProject(project);
    });
  });

  // Keyboard: Enter/Space on card opens modal
  grid.querySelectorAll('.demo-card').forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card.getAttribute('data-project-id'));
      }
    });
  });

  // Observe new cards for reveal
  grid.querySelectorAll('.reveal').forEach(el => revealObserver && revealObserver.observe(el));
}

/* ==================================================
   PROJECT DETAIL MODAL
   ================================================== */
let modalOpen = false;

function openModal(projectId) {
  const project = PROJECTS.find(p => p.id === projectId);
  if (!project) return;

  const overlay = document.getElementById('modalOverlay');
  const body = document.getElementById('modalBody');
  if (!overlay || !body) return;

  body.innerHTML = `
    <p class="modal-cat">${project.category} &mdash; ${project.sector}</p>
    <h2>${project.name}</h2>
    <p class="modal-tagline">${project.tagline}</p>
    <div class="modal-badges">
      <span class="badge green">${project.dashboardPwaStatus}</span>
      <span class="badge gold">${project.demoLiveStatus}</span>
      ${project.pwaReady ? '<span class="badge purple">PWA-ready</span>' : ''}
    </div>
    <div class="modal-row">
      <h4>Problem</h4>
      <p>${project.problem}</p>
    </div>
    <div class="modal-row">
      <h4>Solution</h4>
      <p>${project.solution}</p>
    </div>
    <div class="modal-row">
      <h4>Architecture Pattern</h4>
      <p>${project.architecture}</p>
    </div>
    <div class="modal-row">
      <h4>User Types</h4>
      <p>${project.userTypes.join(' &bull; ')}</p>
    </div>
    <div class="modal-row">
      <h4>Skills Demonstrated</h4>
      <div class="modal-skills">${project.skills.map(s => `<span>${s}</span>`).join('')}</div>
    </div>
    <div class="modal-row">
      <h4>Current Status</h4>
      <p class="modal-status">${project.currentStatus}</p>
    </div>
    <div class="modal-row">
      <h4>Next Improvement</h4>
      <p>${project.nextImprovement}</p>
    </div>
    <div class="modal-actions">
      <a href="${project.demoUrl}" class="btn ghost" aria-label="View demo for ${project.name}">
        ${project.demoUrl === '#' ? 'Demo link to be added' : 'View Demo'}
      </a>
      <button class="btn ghost-green" data-modal-guide="${project.id}" aria-label="Ask AI about ${project.name}">
        Ask AI About This
      </button>
    </div>
  `;

  body.querySelector('[data-modal-guide]')?.addEventListener('click', () => {
    closeModal();
    askGuideAboutProject(project);
  });

  overlay.removeAttribute('hidden');
  overlay.focus();
  modalOpen = true;
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.setAttribute('hidden', '');
  modalOpen = false;
  document.body.style.overflow = '';
}

function setupModal() {
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalClose');
  closeBtn?.addEventListener('click', closeModal);
  overlay?.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modalOpen) closeModal(); });
}

/* ==================================================
   AI PORTFOLIO GUIDE
   ================================================== */
function setupAgent() {
  const form     = document.getElementById('agentForm');
  const input    = document.getElementById('agentInput');
  const output   = document.getElementById('agentOutput');
  const buttons  = document.querySelectorAll('[data-question]');
  const floating = document.getElementById('floatingAgent');
  const resetBtn = document.getElementById('resetGuide');

  function displayAnswer(question, answer) {
    if (!output) return;
    output.innerHTML = `
      <span class="agent-name">4P3X Portfolio Guide AI&trade;</span>
      <p><em style="color:var(--gold-2);font-size:0.82rem;">&ldquo;${question}&rdquo;</em></p>
      <p>${answer.replace(/\u2022/g, '<br>&bull;')}</p>
    `;
    output.scrollTop = 0;
  }

  function resetGuide() {
    if (!output) return;
    output.innerHTML = `
      <span class="agent-name">4P3X Portfolio Guide AI&trade;</span>
      <p>Welcome. I can explain the 4P3X Verse Ecosystem, Kyzel Kreates&rsquo; skills, the modular architecture, each flagship demo, PWA structure, AI guidance layer, demo/live switching, and what this portfolio proves.</p>
      <p>Select a question from the panel, or type your own below.</p>
    `;
    if (input) input.value = '';
  }

  buttons.forEach(btn => {
    if (btn.id === 'resetGuide') return;
    btn.addEventListener('click', () => {
      const q = btn.getAttribute('data-question');
      displayAnswer(q, getGuideAnswer(q));
      if (window.innerWidth < 768) {
        document.getElementById('agent')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  resetBtn?.addEventListener('click', resetGuide);

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const question = input?.value?.trim();
    if (!question) return;
    displayAnswer(question, getGuideAnswer(question));
    if (input) input.value = '';
  });

  floating?.addEventListener('click', () => {
    document.getElementById('agent')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function askGuideAboutProject(project) {
  const question = `Tell me about ${project.name}`;
  const answer = `${project.name} is a ${project.sector} product in the 4P3X Verse. ${project.tagline} The problem it solves: ${project.problem} The solution: ${project.solution} Architecture: ${project.architecture} User types: ${project.userTypes.join(', ')}. Status: ${project.currentStatus}.`;
  const output = document.getElementById('agentOutput');
  if (output) {
    output.innerHTML = `
      <span class="agent-name">4P3X Portfolio Guide AI&trade;</span>
      <p><em style="color:var(--gold-2);font-size:0.82rem;">&ldquo;${question}&rdquo;</em></p>
      <p>${answer}</p>
    `;
  }
  document.getElementById('agent')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ==================================================
   NAVIGATION
   ================================================== */
function setupNav() {
  const toggle = document.getElementById('navToggle');
  const nav    = document.getElementById('mainNav');

  toggle?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  nav?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Active nav highlight on scroll
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = nav?.querySelectorAll('a[href^="#"]') || [];

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--gold-2)' : '';
        });
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => sectionObserver.observe(s));
}

/* ==================================================
   SERVICE WORKER REGISTRATION
   ================================================== */
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
}

/* ==================================================
   INIT
   ================================================== */
document.addEventListener('DOMContentLoaded', () => {
  setupReveal();
  renderDemos();
  setupAgent();
  setupNav();
  setupModal();
  registerServiceWorker();
});
