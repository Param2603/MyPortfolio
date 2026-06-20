/* 1. CURSOR GLOW */
const glow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', e => {
  if (glow) {
    glow.style.left = e.clientX + 'px';
    glow.style.top  = e.clientY + 'px';
  }
});

/* 2. SCROLL REVEAL */
function initReveal() {
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
}
initReveal();

/* 3. HAMBURGER MENU */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => navLinks.classList.remove('open'))
  );
}

/* 4. ACTIVE NAV LINK ON SCROLL */
const sections = document.querySelectorAll('section[id]');
const navAs    = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY + 140;
  sections.forEach(sec => {
    if (scrollY >= sec.offsetTop && scrollY < sec.offsetTop + sec.offsetHeight) {
      navAs.forEach(a => {
        a.style.color = a.getAttribute('href') === '#' + sec.id ? 'var(--cyan)' : '';
      });
    }
  });
}, { passive: true });

const STORAGE_KEY = 'param_projects';

// Default projects (shown the very first time, before any edits)
const DEFAULT_PROJECTS = [
  {
    id: 'p1',
    imageBase64: '', 
    image: 'farmtrac.png', 
    title: 'FarmTrac — Smart Tractor Booking Platform',
    desc: 'Full-stack MERN platform connecting farmers, drivers, and admins across India. Features role-based access control, 15+ RESTful APIs, complete booking lifecycle management, automated email notifications via Nodemailer, and a 3-step OTP-based password recovery system.',
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Nodemailer', 'Tailwind CSS'],
    github: 'https://github.com/arshil171/De-Sem-6',
    demo: ''
  },
  {
    id: 'p2',
    imageBase64: '',
    image: 'ecommerce.png',
    title: 'E-Commerce Application',
    desc: 'End-to-end e-commerce platform with secure JWT authentication, RESTful APIs for product catalog, shopping cart, and order processing.',
    tech: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Tailwind CSS'],
    github: 'https://github.com/Param2603/full_stack',
    demo: ''
  },
  {
    id: 'p3',
    imageBase64: '',
    image: 'stickynotes.png',
    title: 'Sticky Notes App',
    desc: 'Responsive note-management web app with full CRUD operations, real-time search, dark/light mode toggle, and newest/oldest sorting.',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Local Storage'],
    github: 'https://github.com/paramshah',
    demo: ''
  }
];

function loadProjects() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveProjects(DEFAULT_PROJECTS);
    return DEFAULT_PROJECTS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return DEFAULT_PROJECTS;
  }
}

function saveProjects(projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function uid() {
  return 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

/* ---------- RENDER PROJECTS ---------- */
const projectsGrid = document.getElementById('projectsGrid');

function renderProjects() {
  if (!projectsGrid) return;
  const projects = loadProjects();
  projectsGrid.innerHTML = '';

  if (projects.length === 0) {
    projectsGrid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-folder-open" style="font-size:2rem;margin-bottom:12px;display:block;"></i>
        No projects yet. Click "Add Project" to showcase your work.
      </div>`;
    return;
  }

  projects.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'project-card reveal visible';

    const techPills = p.tech.map((t, idx) =>
      `<span class="tech-pill${idx % 2 ? ' violet' : ''}">${escapeHtml(t)}</span>`
    ).join('');

    const githubLink = p.github
      ? `<a href="${escapeAttr(p.github)}" target="_blank" class="project-link"><i class="fa-brands fa-github"></i> GitHub</a>`
      : '';
    const demoLink = p.demo
      ? `<a href="${escapeAttr(p.demo)}" target="_blank" class="project-link"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live Demo</a>`
      : '';

    // Handle standard image asset formats vs base-64 text uploads cleanly
    let imageDisplayHtml = `<span>💻</span>`;
    if (p.imageBase64) {
      imageDisplayHtml = `<img src="${p.imageBase64}" alt="${escapeAttr(p.title)}" style="width:100%; height:100%; object-fit:cover; border-radius:inherit;">`;
    } else if (p.image) {
      imageDisplayHtml = `<img src="${p.image}" alt="${escapeAttr(p.title)}" style="width:100%; height:100%; object-fit:cover; border-radius:inherit;" onerror="this.parentElement.innerHTML='<span>💻</span>'">`;
    } else if (p.emoji) {
      imageDisplayHtml = `<span>${escapeHtml(p.emoji)}</span>`;
    }

    card.innerHTML = `
      <div class="project-img">
        ${imageDisplayHtml}
        <div class="project-card-actions">
          <button class="icon-btn edit-btn" title="Edit project" data-id="${p.id}">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button class="icon-btn delete delete-btn" title="Delete project" data-id="${p.id}">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
      <div class="project-body">
        <div class="project-number">PROJECT ${String(i + 1).padStart(2, '0')}</div>
        <div class="project-title">${escapeHtml(p.title)}</div>
        <p class="project-desc">${escapeHtml(p.desc)}</p>
        <div class="project-tech">${techPills}</div>
        <div class="project-links">${githubLink}${demoLink}</div>
      </div>
    `;
    projectsGrid.appendChild(card);
  });

  // Wire up edit/delete buttons
  projectsGrid.querySelectorAll('.edit-btn').forEach(btn =>
    btn.addEventListener('click', () => openEditModal(btn.dataset.id))
  );
  projectsGrid.querySelectorAll('.delete-btn').forEach(btn =>
    btn.addEventListener('click', () => deleteProject(btn.dataset.id))
  );
}

function escapeHtml(str = '') {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
function escapeAttr(str = '') {
  return str.replace(/"/g, '&quot;');
}

/* ---------- MODAL (ADD / EDIT) ---------- */
const modal        = document.getElementById('projectModal');
const modalTitle    = document.getElementById('modalTitle');
const projectForm   = document.getElementById('projectForm');
const fId           = document.getElementById('projectId');
const fTitle        = document.getElementById('fTitle');
const fDesc         = document.getElementById('fDesc');
const fTech         = document.getElementById('fTech');
const fGithub       = document.getElementById('fGithub');
const fDemo         = document.getElementById('fDemo');
const fImage        = document.getElementById('fImage');

// Dedicated runtime memory variable to store Base64 images without crashing inputs
let currentBase64Image = '';

if (fImage) {
  fImage.addEventListener('change', function () {
    const file = this.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        currentBase64Image = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
}

const addProjectBtn = document.getElementById('addProjectBtn');
if (addProjectBtn) addProjectBtn.addEventListener('click', openAddModal);

const modalClose = document.getElementById('modalClose');
if (modalClose) modalClose.addEventListener('click', closeModal);

const modalCancel = document.getElementById('modalCancel');
if (modalCancel) modalCancel.addEventListener('click', closeModal);

if (modal) {
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
}

function openAddModal() {
  if (!modal) return;
  modalTitle.textContent = 'Add Project';
  projectForm.reset();
  fId.value = '';
  currentBase64Image = ''; 
  modal.classList.add('open');
}

function openEditModal(id) {
  if (!modal) return;
  const projects = loadProjects();
  const p = projects.find(proj => proj.id === id);
  if (!p) return;

  modalTitle.textContent = 'Edit Project';
  fId.value = p.id;
  fTitle.value = p.title;
  fDesc.value = p.desc;
  fTech.value = p.tech.join(', ');
  fGithub.value = p.github || '';
  fDemo.value = p.demo || '';
  
  // FIXED HERE: Store string in internal variable, set element value strictly to empty string
  currentBase64Image = p.imageBase64 || '';
  if (fImage) {
    fImage.value = ''; 
  }

  modal.classList.add('open');
}

function closeModal() {
  if (modal) modal.classList.remove('open');
}

if (projectForm) {
  projectForm.addEventListener('submit', e => {
    e.preventDefault();

    const projects = loadProjects();
    const techArr = fTech.value.split(',').map(t => t.trim()).filter(Boolean);

    const projectData = {
      title: fTitle.value.trim(),
      desc: fDesc.value.trim(),
      tech: techArr,
      github: fGithub.value.trim(),
      demo: fDemo.value.trim(),
      imageBase64: currentBase64Image 
    };

    if (fId.value) {
      // EDIT existing
      const idx = projects.findIndex(p => p.id === fId.value);
      if (idx > -1) {
        // Carry forward static local filename definitions if present
        const originalImage = projects[idx].image || '';
        projects[idx] = { ...projects[idx], ...projectData };
        if (!currentBase64Image && originalImage) {
          projects[idx].image = originalImage;
        }
      }
    } else {
      // ADD new
      projects.push({ id: uid(), ...projectData });
    }

    saveProjects(projects);
    renderProjects();
    closeModal();
  });
}

function deleteProject(id) {
  if (!confirm('Delete this project? This cannot be undone.')) return;
  let projects = loadProjects();
  projects = projects.filter(p => p.id !== id);
  saveProjects(projects);
  renderProjects();
}

/* ---------- INITIAL RENDER ---------- */
renderProjects();