/** All copy lives here. Brand + texts are original placeholders for the rebuild. */
export const brand = {
  name: 'rndm',
  email: 'hello@rndm.studio',
  socials: [
    { label: 'Instagram', href: 'https://instagram.com' },
    { label: 'Dribbble', href: 'https://dribbble.com' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
  ],
};

export const routes = [
  { path: '', key: 'home', label: 'Home' },
  { path: 'vision/', key: 'vision', label: 'Vision' },
  { path: 'works/', key: 'works', label: 'Works' },
  { path: 'maison/', key: 'maison', label: 'Maison' },
] as const;

export type RouteKey = (typeof routes)[number]['key'];

export const home = {
  works: { title: 'Works', catcher: 'We craft playful and<br>purposeful websites' },
  vision: { title: 'Vision', catcher: 'Every project starts<br>with one clear idea' },
  maison: { title: 'Maison', catcher: 'A tiny studio that cares<br>about every pixel' },
};

export const vision = {
  intro: {
    title: 'Vision',
    highlight: 'Curious<br>Honest<br>and hands-on',
    text: 'The principles we work by',
  },
  steps: [
    { id: 'analysis', title: 'Analysis', text: 'We start by listening: your goals, your audience and the details that make your project different.' },
    { id: 'content', title: 'Content', text: 'Words and pictures come first. We shape a clear story before a single pixel is drawn.' },
    { id: 'wireframe', title: 'Wireframe', text: 'Structure, hierarchy and flows are sketched and tested quickly in low fidelity.' },
    { id: 'design', title: 'Design', text: 'A distinctive visual language with colour, type and illustrations made for you.' },
    { id: 'development', title: 'Development', text: 'Fast, accessible, maintainable front-ends built on modern, boring-in-a-good-way tech.' },
    { id: 'animation', title: 'Animation', text: 'Motion that explains, guides and delights, never motion for its own sake.' },
    { id: 'test', title: 'Test', text: 'Every breakpoint, every browser, every edge case, checked before launch day.' },
    { id: 'followup', title: 'Follow-up', text: 'Launch is a beginning. We measure, learn and keep improving with you.' },
  ],
};

export const works = {
  intro: {
    title: 'Works',
    highlight: 'Websites<br>Shops<br>Editorial',
    text: '& tailor-made experiments',
  },
  projects: [
    {
      title: 'Atelier Nord',
      category: 'Website / E-commerce',
      text: 'A furniture maker’s online showroom with a configurator and a calm, catalogue-like shopping flow.',
      credits: [['Photography', 'Studio Kino']],
      color: '#4a7ea6',
      accent: '#e0b15c',
      bg: '#f6f1e8',
    },
    {
      title: 'Kumo Tea',
      category: 'Website / Brand',
      text: 'An editorial site for a small tea house: seasonal stories, a shop and a lot of hand-drawn steam.',
      credits: [['Illustration', 'rndm']],
      color: '#5b8f7b',
      accent: '#5b8f7b',
      bg: '#eef4ef',
    },
    {
      title: 'Fieldnotes',
      category: 'Magazine / Blog',
      text: 'A long-read magazine about landscape architecture, built around big type and quiet layouts.',
      credits: [['Editor', 'M. Laurent']],
      color: '#8a5a83',
      accent: '#c45d8f',
      bg: '#f7eef4',
    },
    {
      title: 'Orbit Labs',
      category: 'Website / Product',
      text: 'Launch site for a robotics startup, with scroll-driven product reveals and a playful 3D mascot.',
      credits: [['3D', 'Polygon & co']],
      color: '#d0674f',
      accent: '#d0674f',
      bg: '#fbf0ea',
    },
  ],
};

export const maison = {
  intro: {
    title: 'Maison',
    highlight: 'Ten years of<br>making things<br>side by side',
    text: 'We prefer direct relationships with curious people over layers of process and paperwork.',
  },
  team: {
    title: 'Team',
    text: 'Meet the two<br>people behind it',
    members: [
      { initial: 'M', name: 'Mila Novak', job: 'Art director', facts: ['Illustration', 'Branding', 'Motion'] },
      { initial: 'J', name: 'Jonas Berg', job: 'Developer', facts: ['TypeScript', 'WebGL', 'Accessibility'] },
    ],
  },
};
