export interface GalleryImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface Project {
  slug: string;
  title: string;
  year: string;
  category: 'Branding' | 'UX' | 'Web' | 'Advertising' | 'Motion' | '3D & Code';
  tags: string[];
  role: string;
  summary: string;
  cover: string;
  coverAlt: string;
  problem: string;
  process: string;
  outcome: string;
  metrics?: string[];
  tools: string[];
  liveUrl?: string;
  liveLabel?: string;
  secondaryUrl?: string;
  secondaryLabel?: string;
  gallery?: GalleryImage[];
  featured?: boolean;
}

const img = (name: string) => new URL(`../assets/work/${name}`, import.meta.url).href;

export const projects: Project[] = [
  {
    slug: 'butterlicious',
    title: 'Butterlicious — Brand Identity, Packaging & E-Commerce',
    year: '2025',
    category: 'Branding',
    tags: ['Brand Identity', 'Packaging', '3D Design', 'Webflow E-Commerce'],
    role: 'Creative Director',
    summary:
      'End-to-end brand creation for natural handmade skincare — identity, packaging, 3D product renders, and a Webflow storefront.',
    cover: img('butterlicious-cover.png'),
    coverAlt: 'Butterlicious natural skincare packaging bottles and identity showcase',
    problem:
      'Butterlicious needed a cohesive, ground-up identity and e-commerce presence for its natural, handmade skincare line in Canada — one that felt nourishing, playful, and premium across physical packaging and digital checkout.',
    process:
      'Built the visual system around warm buttery tones, soft creams, earthy neutrals, and gentle pastels. Produced 3D product visualizations alongside packaging layouts, then designed and developed the responsive Webflow storefront featuring Cloud Butter, Youthful Oil, African Black Soap, and Body Scrub.',
    outcome:
      'Delivered a unified brand identity, packaging system, 3D product imagery, and a live e-commerce website that carries a consistent tactile aesthetic from bottle label to checkout — a 63% increase in customer acquisition within the first month of launch.',
    tools: ['Illustrator', 'Photoshop', '3D Visualization', 'Webflow', 'Figma'],
    liveUrl: 'https://butterlicious-website.webflow.io/',
    liveLabel: 'Visit live storefront',
    gallery: [
      { src: img('butterlicious-2.jpg'), alt: 'Butterlicious hero brand showcase and product staging', caption: 'Brand atmosphere & product staging' },
      { src: img('butterlicious-1.png'), alt: 'Butterlicious logo and primary packaging mark', caption: 'Identity & label architecture' },
      { src: img('butterlicious-3.png'), alt: 'Butterlicious 3D skincare packaging visualization', caption: '3D product visualization' },
      { src: img('butterlicious-4.png'), alt: 'Butterlicious color palette and material study', caption: 'Warm buttery & pastel color system' },
      { src: img('butterlicious-5.jpg'), alt: 'Butterlicious vertical product photography composition', caption: 'Editorial product framing' },
      { src: img('butterlicious-6.png'), alt: 'Butterlicious Webflow e-commerce product card layout', caption: 'E-commerce storefront UI' },
    ],
    featured: true,
  },
  {
    slug: 'loblaws-kiosk',
    title: 'Loblaws Self-Checkout Kiosk Redesign',
    year: '2024',
    category: 'UX',
    tags: ['UX Research', 'Self-Checkout UI', 'Accessibility', 'Figma Prototype'],
    role: 'UX Researcher',
    summary:
      'Usability research and an accessible interface redesign for grocery self-checkout kiosks — reducing assistance calls and speeding up checkout.',
    cover: img('loblaws-cover.jpg'),
    coverAlt: 'Loblaws self-checkout kiosk UX redesign interface preview',
    problem:
      'In-store observation across barcoded groceries, loose produce without barcodes, and age-restricted items revealed friction around missing payment confirmation, language options, bag requests, and unclear assistance triggers.',
    process:
      'Conducted in-store observational purchasing tests at Loblaws and competitive benchmarking against Shoppers Drug Mart. Synthesized 9 improvement opportunities — including barcode-free fruit lookup, anytime Add Bag access, voice/font accessibility controls, alcohol popup redesign, and unified assistance — into high-fidelity Figma flows tested with 20 participants.',
    outcome:
      'Usability testing validated clear gains in speed, independence, and layout clarity across diverse shopper profiles.',
    metrics: ['20 usability test participants', '~76% found the redesigned layout more convenient', '~78% felt a reduced need to call for staff assistance', '15 seconds saved on average during item selection'],
    tools: ['Figma', 'UX Research', 'Competitive Review', 'Usability Testing'],
    liveUrl: 'https://www.figma.com/proto/ZVCtgKW44uzJsIrFf22Jyu/Loblaws-Screens?node-id=7-2&starting-point-node-id=7%3A2',
    liveLabel: 'Open Figma prototype',
    gallery: [
      { src: img('loblaws-1.png'), alt: 'Loblaws kiosk high-fidelity wireframe screen 1', caption: 'Redesigned scanning & produce lookup interface' },
      { src: img('loblaws-2.png'), alt: 'Loblaws kiosk high-fidelity wireframe screen 2', caption: 'Accessible review, bag control, and checkout flow' },
    ],
    featured: true,
  },
  {
    slug: 'apex-garage',
    title: 'APEX // GARAGE — 3D WebGL 2 Showroom & Racing',
    year: '2026',
    category: '3D & Code',
    tags: ['Three.js', 'WebGL 2', 'Inverse Kinematics', 'Physics'],
    role: 'Creative Technologist & Developer',
    summary:
      'Browser-based 3D garage and racing game built with Three.js and plain ES modules — 7 vehicles, bike IK riders, and 3 tracks.',
    cover: img('apex-garage-cover.png'),
    coverAlt: 'APEX // GARAGE Three.js WebGL 2 racing and vehicle studio graphic plate',
    problem:
      'Push browser-native WebGL 2 performance without heavy frameworks or build bottlenecks while delivering both a tactile automotive customization studio and responsive arcade-sim driving physics.',
    process:
      'Engineered modular ES-module systems for vehicle dynamics (tyre slip curves, weight transfer, downforce, slipstream), inverse-kinematics bike riders fitted to Ducati grips and pegs, custom paint finishes, lighting moods, and three racing tracks (Neon Downtown, Sunset Coast, Harbor Docks).',
    outcome:
      'Shipped a zero-build Three.js experience supporting Race (up to 7 AI rivals), Time Trial ghosts, Drift Attack, and photo mode, live on GitHub Pages.',
    tools: ['Three.js', 'WebGL 2', 'JavaScript ES Modules', 'Custom Physics & IK'],
    liveUrl: 'https://irk15.github.io/3D-/apex-garage/',
    liveLabel: 'Launch live 3D experience',
    secondaryUrl: 'https://github.com/irk15/3D-/tree/main/apex-garage',
    secondaryLabel: 'Inspect source on GitHub',
    featured: true,
  },
  {
    slug: 'plateau-montreal',
    title: 'Plateau · Montréal — Cel-Shaded 3D World',
    year: '2026',
    category: '3D & Code',
    tags: ['Three.js', 'Cel Shading', 'Multiplayer', 'Mixamo'],
    role: 'Creative Technologist & Game Developer',
    summary:
      'Anime-styled walkable Plateau-Mont-Royal in Three.js — climbable staircases, BIXI bikes, drivable cars, Montréal landmarks, and online missions.',
    cover: img('montreal-anime-cover.png'),
    coverAlt: 'Plateau Montreal cel-shaded 3D world graphic plate',
    problem:
      'Build an atmospheric, high-fps open-world neighborhood in the browser with expressive cel-shaded visuals, real traversal physics, and online room play.',
    process:
      'Combined custom ink-outline cel shaders, rigged Mixamo characters with blended mocap/procedural poses, BIXI and vehicle driving physics, dynamic day/golden-hour/night lighting, and MQTT/peer-to-peer multiplayer.',
    outcome:
      'Shipped an expansive multi-version 3D urban sandbox playable via keyboard, touch, or gamepad on GitHub Pages.',
    tools: ['Three.js', 'Custom Cel Shaders', 'Mixamo', 'WebRTC / MQTT'],
    liveUrl: 'https://irk15.github.io/3D-/montreal-anime/',
    liveLabel: 'Play Plateau · Montréal',
    secondaryUrl: 'https://github.com/irk15/3D-/tree/main/montreal-anime',
    secondaryLabel: 'Inspect source on GitHub',
    featured: true,
  },
  {
    slug: 'portfolio-360',
    title: 'Portfolio 360 — WebXR & Interactive 3D Collection',
    year: '2026',
    category: '3D & Code',
    tags: ['WebXR', 'Meta Quest 3', 'Three.js', 'PBR'],
    role: 'Creative Technologist & 3D Developer',
    summary:
      'Five full-bleed interactive 3D and WebXR experiences — Studio, PBR Showroom, Meridian Penthouse 72, Halcyon One, and Ledge at Golden Hour.',
    cover: img('portfolio-360-cover.png'),
    coverAlt: 'Portfolio 360 WebXR and Three.js collection graphic plate',
    problem:
      'Turn a traditional static design portfolio into spatial, browser-native experiences walkable on desktop and Meta Quest 3 headsets.',
    process:
      'Built dedicated lightweight WebGL/WebXR rooms using Three.js, real-time PBR materials, finish switchers, room-scale spatial placement, and custom inked-comic shaders.',
    outcome: 'Published a 5-part interactive collection live on GitHub Pages with Quest 3 WebXR support.',
    tools: ['Three.js', 'WebXR', 'GLSL Shaders', 'HTML/CSS/JS'],
    liveUrl: 'https://irk15.github.io/portfolio-360/',
    liveLabel: 'Open Portfolio 360 hub',
    secondaryUrl: 'https://github.com/irk15/portfolio-360',
    secondaryLabel: 'Inspect repo on GitHub',
    featured: true,
  },
  {
    slug: 'cambreeze-india',
    title: 'Cambreeze India — Corporate Web Design & Development',
    year: '2025',
    category: 'Web',
    tags: ['Web Design', 'Web Development', 'Product Showcase'],
    role: 'Web Designer & Developer',
    summary:
      'Product and corporate website for Cambreeze domestic air coolers — energy efficiency, sustainability, durability, and educational articles.',
    cover: img('cambreeze-cover.png'),
    coverAlt: 'Cambreeze India domestic air coolers website',
    problem: 'Present Cambreeze domestic air coolers online with clear product benefits, brand values, and customer contact pathways.',
    process:
      'Built a structured web architecture spotlighting core pillars (cost efficient, energy efficient, aesthetic look, high durability), company values (strong partnership, sustainability, everlasting bond), and informational blog posts.',
    outcome: 'Delivered the live corporate website at cambreezeindia.com, improving usability and brand perception for the manufacturer.',
    tools: ['Web Design', 'Web Development', 'Responsive UI'],
    liveUrl: 'https://www.cambreezeindia.com/',
    liveLabel: 'Visit live website',
    featured: true,
  },
  {
    slug: 'cheetos-x-fifa',
    title: 'Cheetos × FIFA 2026 — AI Video Spec Ad',
    year: '2026',
    category: 'Advertising',
    tags: ['Advertising', 'AI Video', 'Creative Direction'],
    role: 'Creative Director & Motion Producer',
    summary: 'Fan-made 2026 campaign spot — "snack different, play different."',
    cover: img('cheetos-fifa-cover.png'),
    coverAlt: 'Cheetos x FIFA 2026 campaign visual frame',
    problem: 'Capture World Cup 2026 cultural hype with a high-energy, social-first vertical video concept pairing Cheetos snack attitude with football energy.',
    process: 'Directed AI-assisted video generation, pacing, typography framing, and sound-driven cuts tailored for 9:16 vertical social feeds.',
    outcome: 'Published as a fan-made collab spot on Instagram.',
    tools: ['AI Video Generation', 'Premiere Pro', 'After Effects', 'Art Direction'],
    liveUrl: 'https://www.instagram.com/p/DXmjrKYEcjA/',
    liveLabel: 'Watch reel on Instagram',
    featured: true,
  },
  {
    slug: 'lego-x-fifa',
    title: 'LEGO × FIFA World Cup 2026 — Campaign Spot',
    year: '2026',
    category: 'Advertising',
    tags: ['Advertising', 'AI Video', '3D Concept'],
    role: 'Creative Director & Motion Producer',
    summary: '"Three nations. One trophy. Eleven million LEGO bricks."',
    cover: img('lego-fifa-cover.png'),
    coverAlt: 'LEGO x FIFA World Cup 2026 campaign frame',
    problem: 'Celebrate the three-nation 2026 World Cup hosting story through a tactile brick-built campaign visual built for vertical social discovery.',
    process: 'Crafted the narrative hook, brick-scale art direction, and vertical motion edit highlighting Toronto and the tri-nation tournament.',
    outcome: 'Released as an original campaign concept reel on Instagram.',
    tools: ['AI Video Generation', 'After Effects', 'Premiere Pro', 'Art Direction'],
    liveUrl: 'https://www.instagram.com/p/DX7pg-PxXH9/',
    liveLabel: 'Watch reel on Instagram',
  },
  {
    slug: 'leons-comfortable',
    title: "Leon's — That's Comfortable (2026)",
    year: '2026',
    category: 'Advertising',
    tags: ['Advertising', 'Video Reel', 'Art Direction'],
    role: 'Creative Director & Motion Producer',
    summary: "2026 commercial ad reel for Leon's combining product storytelling with cinematic pacing.",
    cover: img('leons-cover.png'),
    coverAlt: "Leon's That's Comfortable 2026 video campaign visual",
    problem: "Translate Leon's comfort-first furniture positioning into a snappy, visually tactile 2026 ad reel.",
    process: 'Developed visual framing, rhythm, motion transitions, and typography pacing around the campaign theme.',
    outcome: 'Delivered the ad reel video spot showcased in the 2026 advertising collection.',
    tools: ['Premiere Pro', 'After Effects', 'Art Direction'],
    liveUrl: 'https://drive.google.com/file/d/1QxRfcjvjlyEBuRMGQaqIuCFaeXgfXjMi/view?usp=sharing',
    liveLabel: 'Watch ad reel',
  },
  {
    slug: 'finofo-explainer',
    title: 'Finofo — Explainer Motion Video',
    year: '2025',
    category: 'Motion',
    tags: ['Motion Design', 'Explainer Video', '2D/UI Animation'],
    role: 'Motion Designer',
    summary: 'Product explainer motion video translating Finofo financial workflows into clean animated storytelling.',
    cover: img('finofo-cover.png'),
    coverAlt: 'Finofo explainer motion video still frame',
    problem: 'Communicate product value quickly and clearly through rhythmic visual transitions and crisp UI/brand motion.',
    process: 'Storyboarded key product beats, designed custom graphic frames, and animated typography, UI callouts, and camera pacing.',
    outcome: 'Delivered a polished explainer video hosted for stakeholder and portfolio playback.',
    tools: ['After Effects', 'Illustrator', 'Premiere Pro'],
    liveUrl: 'https://drive.google.com/file/d/1n8R5PVxZccqTZ7tN8e0luDUkDqPPnbcZ/view?usp=sharing',
    liveLabel: 'Watch explainer video',
  },
  {
    slug: 'pokemon-challenge',
    title: 'Pokémon Design Challenge — Interactive Web Concept',
    year: '2025',
    category: 'Web',
    tags: ['Web Design', 'UI Design', 'Interactive Showcase'],
    role: 'UI & Web Designer',
    summary: 'Interactive Pokémon fan-challenge homepage featuring collectible cards, episode highlights, and voting flows.',
    cover: img('pokemon-cover.png'),
    coverAlt: 'Pokémon Design Challenge interactive homepage redesign',
    problem: 'Reimagine a vibrant, community-driven landing page around modern UI concepts, collectible card selection, and high user engagement.',
    process: 'Structured the experience around modern concepts, user engagement, and showcase creativity — featuring interactive card showcases and famous episode callouts.',
    outcome: 'Shipped a live interactive Framer prototype site demonstrating bold character-led web layout.',
    tools: ['Figma', 'Framer', 'UI Design'],
    liveUrl: 'https://pokechallenge.framer.website/',
    liveLabel: 'Visit live concept site',
  },
  {
    slug: 'qbite',
    title: 'Q-Bite — Restaurant Web Design & Development',
    year: '2025',
    category: 'Web',
    tags: ['Web Design', 'Web Development', 'Hospitality'],
    role: 'Web Designer & Developer',
    summary: 'Full web presence for Q-Bite in Kingston, Ontario — signature menu items, takeout ordering, hours, and delivery links.',
    cover: img('qbite-cover.png'),
    coverAlt: 'Q-Bite Kingston restaurant website design',
    problem: 'Give local diners in Kingston a fast, clear storefront to browse popular menu items, check hours, and jump straight to takeout or delivery ordering.',
    process: 'Designed high-contrast food-forward layouts pairing popular menu cards with immediate takeout CTAs, hours, and map location.',
    outcome: 'Launched the live production website serving Kingston customers at qbite.ca.',
    tools: ['Web Design', 'HTML/CSS/JS', 'Responsive UI'],
    liveUrl: 'https://qbite.ca/',
    liveLabel: 'Visit live website',
  },
  {
    slug: 'teach-slc',
    title: 'Teach@SLC — Student Support UI Redesign',
    year: '2024',
    category: 'UX',
    tags: ['UX Research', 'Information Architecture', 'Higher Education'],
    role: 'UX Researcher (Team: Vienna, Liz & Tyler)',
    summary: 'Information architecture and UI redesign for St. Lawrence College faculty accessing student support resources.',
    cover: img('teach-slc-cover.png'),
    coverAlt: 'Teach at SLC student support page redesign',
    problem: 'Busy full-time faculty and newer instructors struggled with non-hierarchical, outdated information on the Teach@SLC Student Support page.',
    process:
      'Defined primary (faculty) and secondary (SCTL educational technology representative) personas alongside literature benchmarks (94% distrust outdated sites; 42% leave inconvenient sites) to restructure navigation clarity.',
    outcome: 'Proposed a streamlined, clearly categorized Student Support page — a 32% improvement in usability and user satisfaction.',
    tools: ['Figma', 'Persona Mapping', 'Information Architecture', 'Literature Review'],
    gallery: [
      { src: img('teach-slc-1.png'), alt: 'Teach@SLC redesigned support layout screen', caption: 'Redesigned support hierarchy' },
      { src: img('teach-slc-2.png'), alt: 'Teach@SLC faculty resource breakdown', caption: 'Faculty & student resource structure' },
    ],
  },
  {
    slug: 'city-of-kingston',
    title: 'City of Kingston — Housing Portal UX Study',
    year: '2024',
    category: 'UX',
    tags: ['UX Research', 'Design Thinking', 'Civic Tech'],
    role: 'UX Researcher & Designer',
    summary: 'Design thinking investigation addressing affordability, essential service access, safety, and scam prevention for Kingston renters.',
    cover: img('kingston-cover.png'),
    coverAlt: 'City of Kingston housing portal UX case study',
    problem: 'Residents searching for housing in Kingston faced five recurring barriers: affordability, access to essential services, safety, space/quality, and housing scams.',
    process: 'Facilitated structured design thinking workshops — empathy mapping, Crazy 4s sketching, Start/Stop/Continue synthesis — to map renter pain points.',
    outcome: 'Delivered a clear problem-to-solution UX architecture prioritizing transparent pricing and verified landlord trust cues.',
    tools: ['Miro', 'Design Thinking', 'Empathy Mapping', 'Figma'],
    gallery: [
      { src: img('kingston-1.jpg'), alt: 'City of Kingston housing workshop photo', caption: 'Research & synthesis workshop' },
      { src: img('kingston-2.png'), alt: 'City of Kingston empathy map and pain points', caption: 'Empathy map & key renter pain points' },
      { src: img('kingston-3.png'), alt: 'City of Kingston ideation and Crazy 4s exploration', caption: 'Ideation & Crazy 4s' },
      { src: img('kingston-4.png'), alt: 'City of Kingston Start Stop Continue synthesis', caption: 'Start, Stop, Continue synthesis' },
    ],
  },
  {
    slug: 'chill-tub',
    title: 'Chill Tub: Ice Cream Identity & Packaging',
    year: '2020',
    category: 'Branding',
    tags: ['Brand Identity', 'Packaging', '3D Mockups', 'Illustration'],
    role: 'Brand & Packaging Designer',
    summary: 'Visual identity and a playful 4-flavor packaging system rendered with 3D studio lighting.',
    cover: img('chilltub-cover.png'),
    coverAlt: 'Chill Tub Ice Cream brand identity and cup packaging render',
    problem: 'Create an energetic, shelf-ready visual identity that clearly differentiates four distinct Chill Tub ice cream flavors.',
    process: 'Developed custom illustrated flavor motifs and bold wordmark lockups in Illustrator and Photoshop, then staged photorealistic 3D cup renders in Cinema 4D.',
    outcome: 'Delivered a cohesive 4-flavor packaging lineup ready for digital presentation and print production.',
    tools: ['Illustrator', 'Photoshop', 'Adobe Dimension', 'Cinema 4D'],
    liveUrl: 'https://www.behance.net/gallery/106462887/Chill-Tub-Ice-cream',
    liveLabel: 'View on Behance',
    gallery: [
      { src: img('chilltub-1.jpg'), alt: 'Chill Tub Ice Cream flavor lineup presentation', caption: 'Four-flavor packaging lineup' },
      { src: img('chilltub-2.png'), alt: 'Chill Tub Ice Cream hero packaging render', caption: 'Primary tub render & typography' },
      { src: img('chilltub-3.png'), alt: 'Chill Tub flavor variant visual study', caption: 'Flavor color & graphic system' },
      { src: img('chilltub-4.png'), alt: 'Chill Tub additional flavor packaging view', caption: 'Secondary flavor execution' },
    ],
  },
  {
    slug: 'grande-deodorant',
    title: 'Grande: Deodorant Brand Identity & Packaging',
    year: '2023',
    category: 'Branding',
    tags: ['Brand Identity', 'Packaging', '3D Product Design'],
    role: 'Brand & Packaging Designer',
    summary: 'Bold sculptural aerosol can identity and 3D packaging presentation.',
    cover: img('grande-cover.png'),
    coverAlt: 'Grande Deodorant aerosol packaging and brand identity',
    problem: 'Position Grande with a high-contrast, modern shelf presence that communicates confidence across cylindrical aerosol packaging.',
    process: 'Designed the typography, crest geometry, and wrap-around surface graphics, staging studio-lit 3D can mockups in Adobe Dimension.',
    outcome: 'Produced a full packaging visual system and product showcase gallery published on Behance.',
    tools: ['Illustrator', 'Photoshop', 'Adobe Dimension'],
    liveUrl: 'https://www.behance.net/gallery/109816809/Grande-Deodrant',
    liveLabel: 'View on Behance',
    gallery: [
      { src: img('grande-1.jpg'), alt: 'Grande Deodorant close-up packaging detail', caption: 'Can finish & label detail' },
      { src: img('grande-2.jpg'), alt: 'Grande Deodorant variant lineup', caption: 'Variant palette exploration' },
      { src: img('grande-3.png'), alt: 'Grande Deodorant hero brand layout', caption: 'Identity composition' },
    ],
  },
  {
    slug: '36-days-of-type',
    title: '36 Days of Type — Broken Robots',
    year: '2020',
    category: 'Branding',
    tags: ['Typography', 'Illustration', '36 Days of Type'],
    role: 'Illustrator & Type Designer',
    summary: 'Experimental alphabet and numeral series constructing every letterform out of weathered, mechanical broken robot components.',
    cover: img('type36-cover.png'),
    coverAlt: '36 Days of Type Broken Robots custom illustrated letterforms',
    problem: 'Reimagine all 26 letters and 10 numerals under a single cohesive mechanical theme while maintaining instant glyph legibility.',
    process: 'Sketched and rendered modular robotic joints, wiring, plates, and weathered surfaces daily across Procreate and Illustrator on iPad.',
    outcome: 'Completed the full Broken Robots typographic series and published the curated glyph collection on Behance.',
    tools: ['Procreate', 'Illustrator on iPad', 'Photoshop on iPad'],
    liveUrl: 'https://www.behance.net/gallery/96332867/36-days-of-type',
    liveLabel: 'View series on Behance',
    gallery: [
      { src: img('type36-1.jpg'), alt: 'Broken Robots typographic grid poster', caption: 'Selected letterform grid' },
      { src: img('type36-2.jpg'), alt: 'Broken Robots letterform illustration detail', caption: 'Mechanical glyph detail' },
      { src: img('type36-3.jpg'), alt: 'Broken Robots numeral and character study', caption: 'Surface wear & joint study' },
      { src: img('type36-4.jpg'), alt: 'Broken Robots alphabet showcase', caption: 'Alphabet series showcase' },
    ],
  },
  {
    slug: 'black-mirror-ui',
    title: 'Black Mirror Series — Web UI Concept',
    year: '2019',
    category: 'Web',
    tags: ['UI/UX', 'Web Design', 'Editorial Concept'],
    role: 'UI/UX Designer',
    summary: 'Dark atmospheric streaming and editorial user interface concept inspired by the Black Mirror anthology series.',
    cover: img('blackmirror-cover.jpg'),
    coverAlt: 'Black Mirror Series user interface design showcase',
    problem: 'Translate the fractured, dystopian tone of Black Mirror into a navigable episode and series web interface.',
    process: 'Crafted dark editorial layouts, episode navigation modules, and typographic tension across Photoshop, Illustrator, and Adobe XD.',
    outcome: 'Published the 9-screen UI series showcase on Behance.',
    tools: ['Adobe XD', 'Photoshop', 'Illustrator'],
    liveUrl: 'https://www.behance.net/gallery/82418115/Black-Mirror-Series-User-Interface',
    liveLabel: 'View on Behance',
    gallery: [
      { src: img('blackmirror-1.png'), alt: 'Black Mirror UI landing screen concept', caption: 'Series landing & atmosphere' },
      { src: img('blackmirror-2.png'), alt: 'Black Mirror UI episode detail layout', caption: 'Episode exploration view' },
    ],
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
