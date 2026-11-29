export interface Service {
  index: string;
  title: string;
  description: string;
  tools: string[];
}

export const services: Service[] = [
  {
    index: '01',
    title: 'Brand identity & packaging',
    description: 'Visual systems, logotypes, packaging architecture, and 3D product renders that hold up from thumbnail to shelf.',
    tools: ['Illustrator', 'Photoshop', 'Cinema 4D', 'Adobe Dimension'],
  },
  {
    index: '02',
    title: 'Web design & development',
    description: 'Responsive, production-grade sites — researched, designed, and built by the same hand, from Figma to shipped code.',
    tools: ['React', 'Three.js', 'GSAP', 'Webflow', 'Shopify'],
  },
  {
    index: '03',
    title: 'AI video ads & motion',
    description: 'Storyboard-to-delivery campaign spots and explainers, directed with AI-assisted generation and edited for social pacing.',
    tools: ['After Effects', 'Premiere Pro', 'Higgsfield', 'Kling', 'Seedance'],
  },
  {
    index: '04',
    title: 'Interactive 3D & WebXR',
    description: 'Real-time 3D worlds and dashboards built in Three.js — walkable, driveable, and playable on desktop or Meta Quest 3.',
    tools: ['Three.js', 'WebGL', 'WebXR', 'GLSL'],
  },
  {
    index: '05',
    title: 'UX research & social content',
    description: 'Usability testing, persona mapping, and information architecture, paired with social content systems that keep a brand consistent.',
    tools: ['Figma', 'Miro', 'Usability Testing', 'Content Systems'],
  },
];
