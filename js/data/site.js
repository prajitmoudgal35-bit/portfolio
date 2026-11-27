// Everything the intro and footer say about Prajit. Edit here, not in the pages.
export const SITE = {
  name: 'Prajit Moudgal',
  role: 'Immersive experience designer',
  line: 'Cinematic storytelling, virtual production and real-time worlds.',
  about: [
    'I study Immersive Experience Design, and I build films and worlds in real time.',
    'Most of my work lives in Unreal Engine: virtual production, environments, cinematics and the shaders behind them. I like to bring game design thinking to film technique.',
  ],
  email: 'prajit.moudgal35@gmail.com',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/prajitmoudgal' },
  ],
  // The credits grids. logo = a file in media/logos, role = the small line above the name, note = the line under it.
  software: [
    { role: 'Real-time engine', name: 'Unreal Engine', logo: 'unrealengine', note: 'Sequencer, lighting, virtual production' },
    { role: 'Visual scripting and shaders', name: 'Blueprints and Materials', logo: 'unrealengine', note: 'Audio analysis, post-process materials' },
    { role: 'Interactive and VR', name: 'Unity', logo: 'unity', note: 'XR interaction, physics-driven gameplay' },
    { role: 'Modelling', name: 'Autodesk Maya', logo: 'autodeskmaya', note: 'Modular environment kits, character blockouts' },
    { role: 'Programming', name: 'C++', logo: 'cplusplus' },
    { role: 'Edit, grade and sound', name: 'DaVinci Resolve', logo: 'davinciresolve', note: 'Cutting, colour and sound design' },
  ],
  ai: [
    { role: 'Code and build', name: 'Claude and Claude Code', logo: 'claude', note: 'Built CIRCUIT, and cut the Flair reel in Remotion' },
    { role: 'Interface design', name: 'Google Stitch', logo: 'google', note: 'Designed the screens of CIRCUIT' },
    { role: 'Image generation', name: 'Gemini', logo: 'googlegemini', note: 'Reference sheets, such as the one for BatBoy' },
  ],
  patent: {
    short: 'T.R.A.C.E.',
    long: 'Technical Retrieval and Analysis of Crime Scene Evidence',
    what: 'A robot for tough-terrain manoeuvring and data collection.',
    grant: 'Design patent, granted by the Government of India.',
    // from the Certificate of Registration of Design (media/patent/design-patent.pdf); dates there are day/month/year
    facts: [
      ['Design no.', '512582-001'],
      ['Registered', '7 August 2026, class 15-99, as applied to a robot'],
      ['Issued', '23 September 2026, by the Patent Office, Government of India, under the Designs Act, 2000'],
      ['Registered with', 'Dr. Girraj Sharma, Vikram Rajasimha, Dr. Rajendra Prasad Pawar, Dr. Sushant Bhargava and Dr. Tara Chand'],
    ],
    certificate: { thumb: 'media/patent/certificate.webp', full: 'media/patent/full/certificate.jpg' },
    pdf: 'media/patent/design-patent.pdf',
  },
};
