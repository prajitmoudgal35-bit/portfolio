// Every project on the site, in index order. To add one: run tools/prep-media.ps1 for its files, copy an entry,
// fill it in, reload. Groups: 'film' | 'realtime' | 'characters' | 'techart' (see GROUPS).
//   pic(slug, file)  an image: the page shows media/<slug>/<name>.webp, the viewer opens media/<slug>/full/<file>
//   vid(slug, name)  a video: media/<slug>/<name>.mp4 with its poster <name>.jpg
//   hero: { video } or { youtube: '<id>' }
//   blocks, top to bottom: text, video, youtube, steps, shots, scrub, compare, table, list, figures, link, gallery
//   A shot's mark: 'ng' (dropped) or 'kept', only where the source says so.

const pic = (slug, file) => ({ thumb: `media/${slug}/${file.replace(/\.[a-z]+$/, '')}.webp`, full: `media/${slug}/full/${file}` });
const vid = (slug, name, extra = {}) => ({ src: `media/${slug}/${name}.mp4`, poster: `media/${slug}/${name}.jpg`, ...extra });
const yt = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;

export const GROUPS = [
  { id: 'film', label: 'Film and virtual production' },
  { id: 'realtime', label: 'Real-time and interactive' },
  { id: 'characters', label: 'Characters' },
  { id: 'techart', label: 'Technical art' },
];

export const PROJECTS = [
  {
    slug: 'axiom',
    blurb: 'A short film shot combining green screen work and virtual production.',
    title: 'Axiom',
    group: 'film',
    logline: 'In 2044, a kidnapped man wakes inside an AI training simulation.',
    meta: [['Made', '2026, Virtual Production'], ['Crew', 'Aditya, Prajit, Vikram'], ['Starring', 'Niranjan Venugopal'], ['Tools', 'Unreal Engine 5, green screen']],
    poster: 'media/axiom/final-axiom-final-v2.jpg',
    hero: { video: vid('axiom', 'final-axiom-final-v2'), caption: 'Axiom, the final cut. 5 minutes 13 seconds.' },
    blocks: [
      { type: 'text', head: 'The prologue', body: [
        '2044. People matter less than the AI they serve. Corporations kidnap them and lock them in simulations, harvesting every reaction as training data.',
        'Subject 17 wakes in a WWI trench, unaware he is an experiment. Axiom is our commentary, three of us, on the dark side of where AI could go.',
      ] },
      { type: 'gallery', head: 'Frames', items: [
        { ...pic('axiom', 'prologue-news.png'), label: 'The prologue: the disappearances make the news' },
        { ...pic('axiom', 'transform-panel.png'), label: 'Inside the simulation, the controls are in reach' },
        { ...pic('axiom', 'trench-title.jpg'), label: 'The trench' },
        { ...pic('axiom', 'two-actors.jpg'), label: 'The editor as the world' },
        { ...pic('axiom', 'ue-editor.jpg'), label: 'Two actors on one plane' },
      ] },
      { type: 'text', head: 'The fourth wall is the story', body: [
        'The researcher runs the experiment from the Unreal Engine editor: props spawn, his scale changes, the world pauses. The editor stays on screen, so the audience sees the machine he can’t.',
      ] },
      { type: 'steps', head: 'Pipeline', items: [
        ['Concept', 'Break the fourth wall'], ['Device', 'The UE5 editor UI on screen'], ['Story', 'Researcher against subject'],
        ['Shoot', 'Green screen, live action'], ['Composite', 'Keyed and shot in real time in UE5'], ['Post', 'VFX, masking, music'],
      ] },
      { type: 'shots', head: 'Takes from the edit', items: [
        { video: vid('axiom', 'testrun-two-shots-grounded'), label: 'Test run', note: 'Two actors grounded on one plane.' },
        { video: vid('axiom', 'niranjaninuemp4'), label: 'In the engine', note: 'The keyed plate, lit in the UE5 trench.' },
        { video: vid('axiom', 'niranjandialogue'), label: 'Dialogue', note: 'The first line, as a subtitle.' },
        { video: vid('axiom', 'niranjandialogue-subtitlethrow'), label: 'Dialogue, thrown', note: 'The same line, thrown into the scene.' },
        { video: vid('axiom', 'scaledec'), label: 'Scale', note: 'Shrunk from the Details panel.' },
        { video: vid('axiom', 'adishot-bullet-fx-v5'), label: 'Bullet FX, v5', note: 'Aditya’s fifth pass on muzzle and impact.' },
        { video: vid('axiom', 'finalshot-v2-ue-pause-freeze-v2'), label: 'Pause, v2', note: 'The editor pauses; the world freezes.' },
        { video: vid('axiom', 'subject17mastershot'), label: 'Master shot', note: 'The wide the scene was cut from.' },
        { video: vid('axiom', 'simulationcomplete'), label: 'Last line', note: 'Simulation complete.', mark: 'kept' },
      ] },
      { type: 'table', head: 'What fought back, and next time', cols: ['What fought back', 'Next time'], rows: [
        ['Focus pulls in the raw footage', 'Lock focus on set; let Unreal do depth of field'],
        ['Handheld shake made compositing harder', 'Shoot on a tripod; move the camera in-engine'],
        ['Little depth between two actors on one plane', 'Plan every shot around the UE5 set'],
        ['Clean keying edges without green spill', ''],
      ] },
    ],
  },

  {
    slug: 'narrows',
    blurb: 'A solo environment: modelled in Maya, then lit and shot in Unreal Engine 5.5 over a month and a half.',
    title: 'The Narrows',
    group: 'film',
    logline: 'A Gotham-inspired city block, modelled from scratch and shot in real time.',
    meta: [['Made', 'Solo, 1.5 months'], ['Tools', 'Maya, Unreal Engine 5.5, DaVinci Resolve 19']],
    poster: yt('dh9P1Seb09I'),
    hero: { youtube: 'dh9P1Seb09I', caption: 'The Narrows, the final film.' },
    blocks: [
      { type: 'text', head: 'A dark city, built from the ground up', body: [
        'A solo cinematic environment in the visual language of Gotham City: a dark, atmospheric urban story rendered in real time.',
        'Every asset was modelled from scratch in Maya as a modular kit, then assembled and lit in Unreal Engine 5.5. Framing and lens choices follow film principles, for mood and depth. Sound design and audio layering were done in DaVinci Resolve 19.',
      ] },
      { type: 'gallery', head: 'Modelling, then texturing', items: [
        { ...pic('narrows', '01-maya-wall-utilities-wireframe.png'), label: 'Wall utilities: ducts, pipes, boxes' },
        { ...pic('narrows', '02-maya-twin-towers-wireframe.png'), label: 'Twin towers with an arch' },
        { ...pic('narrows', '03-maya-portico-streetlamps-wireframe.png'), label: 'A portico with street lamps' },
        { ...pic('narrows', '04-painter-air-duct-textured.png'), label: 'A weathered air duct' },
        { ...pic('narrows', '05-painter-pipes-textured.png'), label: 'Mossy, rusted pipe runs' },
      ] },
      { type: 'steps', head: 'Pipeline', items: [
        ['Model', 'Modular kit in Maya'], ['Texture', 'Materials that tell the story'], ['Assemble', 'Unreal Engine 5.5'],
        ['Shoot', 'Composition, lens, light'], ['Sound', 'DaVinci Resolve 19'],
      ] },
    ],
  },

  {
    slug: 'meerkat',
    blurb: 'A one-week practice in camera, sequencing and lighting, on Epic’s Meerkat Demo assets.',
    title: 'Meerkat Cinematic',
    group: 'film',
    logline: 'Epic’s Meerkat demo, re-shot: new camera direction and new cuts.',
    meta: [['Made', 'Practice project, 1 week'], ['Tools', 'Unreal Engine'],['Credit', 'Built on Epic Games’ Meerkat Demo assets']],
    poster: yt('Ob8udDFVca4'),
    hero: { youtube: 'Ob8udDFVca4', caption: 'Meerkat Cinematic, my cut.' },
    blocks: [
      { type: 'text', head: 'Same animation, new film', body: [
        'A personal version of Epic’s Meerkat Demo cinematic. The character and animation are Epic’s; the camera, sequencing, lighting and render are mine.',
        'Practice in real-time cinematics: composition, pacing and the engine’s cinematic pipeline.',
      ] },
      { type: 'list', head: 'What I worked on', items: [
        ['Camera direction', 'New framing and lenses.'],
        ['Sequencing', 'The cut and its pacing.'],
        ['Lighting', 'Shot by shot, for mood.'],
        ['Rendering', 'The final render.'],
      ] },
    ],
  },

  {
    slug: 'flair',
    blurb: 'Built in Unity XR with Snigdha Padakandla: the glass’s tilt and the pour’s height set the foam, and every serve is scored.',
    title: 'Flair Bartender VR',
    group: 'realtime',
    logline: 'A VR bar shift where the pour is a skill your hands have to learn.',
    meta: [['Made', '2026, Immersive World Building'], ['Crew', 'Prajit Moudgal and Snigdha Padakandla'], ['Tools', 'Unity XR, Remotion']],
    poster: 'media/flair/flair-bartender-vr-showcase-reel.jpg',
    hero: { video: vid('flair', 'flair-bartender-vr-showcase-reel'), caption: 'Showcase reel, 41 seconds, cut in Remotion from gameplay captures.' },
    blocks: [
      { type: 'text', head: 'In most VR bar games the hand is a button', body: [
        'Pulling a pint and judging foam are physical habits. Here the glass’s tilt sets the foam, a high pour adds more, and a drink only counts once it’s set on the plate.',
      ] },
      { type: 'compare', head: 'Where the score lives', before: { ...pic('flair', 'bottle-scene.png'), label: 'Score as floating text' }, after: { ...pic('flair', 'scoreboard.png'), label: 'A board behind the bottle crate' }, note: 'The board sits behind the crate, so no bottle hides it. Drag to compare.' },
      { type: 'table', head: 'The game scores what the hands did', cols: ['Variable', 'Measured from', 'Feeds into'], rows: [
        ['Tilt of the glass', 'Angle from upright', 'Foam share of each pour'],
        ['Drop height', 'Spout to beer surface', 'Foam share'],
        ['Overflow', 'Beer past the rim', 'Spillage score'],
        ['Time', 'First beer to the serve', 'Speed score'],
      ] },
      { type: 'gallery', head: 'Built in Unity', items: [
        { ...pic('flair', 'bar-overview.png'), label: 'The bar' },
        { ...pic('flair', 'tap-pour.png'), label: 'Tap pour' },
        { ...pic('flair', 'grips.png'), label: 'Grip points, one per hand' },
        { ...pic('flair', 'handbook.png'), label: 'The handbook, learned by feel' },
        { ...pic('flair', 'retry-button.png'), label: 'Retry resets one glass' },
        { ...pic('flair', 'spills2.png'), label: 'Spills count against you' },
      ] },
      { type: 'table', head: 'The gap is what the pour teaches', cols: ['Title', 'On its Steam page', 'What this adds'], rows: [
        ['Taphouse VR', 'Tap beer, two modes', 'Foam from tilt and drop'],
        ['Bartender VR Simulator', 'Cocktails, liquid physics', 'A scored pour'],
        ['Beach Bar VR', 'Arcade tips, a timer', 'A score from the pour'],
        ['VRtender', 'Cocktails, career mode', 'Flair combos, Retry'],
      ] },
      { type: 'list', head: 'What the feedback points to next', items: [
        ['Pouring between glasses', 'Tip one glass into another, same rules.'],
        ['A cleanup after spills', 'A cloth for puddles, each wipe counted.'],
        ['Customer engagement', 'Guests order and react.'],
        ['Tap mechanic', 'A tap that springs back.'],
      ] },
      { type: 'video', video: vid('flair', 'gameplay', { h264: 'media/flair/gameplay.h264.mp4' }), caption: 'Full gameplay capture, 3 minutes.' },
    ],
  },

  {
    slug: 'circuit',
    blurb: 'Designed in Stitch, built with Claude and live on Cloudflare Workers, with your own sports first.',
    title: 'CIRCUIT',
    group: 'realtime',
    logline: 'Every sport, one place: a live multi-sport app, designed and shipped.',
    meta: [['Made', '2026, AI and Interaction Design'], ['Tools', 'Stitch, Claude, Cloudflare Workers']],
    poster: 'media/circuit/circuit-home.webp',
    live: { href: 'https://circuit.prajit-moudgal35.workers.dev', label: 'Open the live app' },
    hero: { image: pic('circuit', 'circuit-home.png'), phone: true, caption: 'Home: one sport at a time, your matches first.' },
    blocks: [
      { type: 'figures', head: 'Following more than one sport means opening more than one app', items: [
        ['77.4%', 'check sports separately, across different apps'],
        ['64.5%', 'name switching apps and tracking live events as a pain point'],
        ['93.5%', 'look for fixtures; only 45.2% look for news'],
      ], note: 'From my survey of 31 people.' },
      { type: 'compare', phone: true, head: 'ESPN opens on a story, not on scores', before: { ...pic('circuit', 'espn-home.jpg'), label: 'ESPN: a lead story first' }, after: { ...pic('circuit', 'circuit-home.png'), label: 'CIRCUIT: your matches first' }, note: 'My ESPN preferences exclude football. Home still led with a football story.' },
      { type: 'table', head: 'Against the flagships', cols: ['', 'ESPN', 'OneFootball', 'FotMob', 'CIRCUIT'], rows: [
        ['Sports', 'Many', 'Football only', 'Football only', '26, the ones you choose'],
        ['First screen', 'A lead story', 'Scores, news and highlights', 'Live scores and stats', 'Live games in your sport'],
        ['Extras', 'News feed', 'Challenges, XP, mini games', 'xG, shot maps, transfers', 'Ask CIRCUIT, no feed, no fantasy'],
      ], sources: [
        ['ESPN: my own screenshots, November 2026', ''],
        ['OneFootball App Store listing', 'https://apps.apple.com/gb/app/onefootball/id382002079'],
        ['FotMob App Store listing', 'https://apps.apple.com/app/id488575683'],
      ] },
      { type: 'shots', phone: true, head: 'Stitch made it. I corrected it.', items: [
        { ...pic('circuit', 'stitch-home-mixed.png'), label: 'First Home', note: 'Three sports on one screen, against my brief.', mark: 'ng' },
        { ...pic('circuit', 'stitch-home-one-sport.png'), label: 'After my correction', note: 'One sport at a time, written into the brief.', mark: 'kept' },
        { ...pic('circuit', 'stitch-ai-tiles.png'), label: 'Generated photos', note: 'Stitch filled the tiles with AI images.', mark: 'ng' },
        { ...pic('circuit', 'licensed-tiles.png'), label: 'Licensed photos', note: 'Credited Wikimedia Commons files only.', mark: 'kept' },
      ] },
      { type: 'steps', head: 'Ten build rounds', items: [
        ['20 Oct', 'First build'], ['21 Oct', 'Calmer live cards'], ['22 Oct', 'Accessibility audit'], ['22 Oct', 'Lineups, scorecards'],
        ['4 Nov', 'Mobile pass'], ['5 Nov', 'Live data'], ['6 Nov', '26 sports, AI images out'], ['8 Nov', 'Simplified'],
        ['9 Nov', 'More sports'], ['11 Nov', 'Ask CIRCUIT'],
      ] },
      { type: 'shots', phone: true, head: 'The shipped app', items: [
        { ...pic('circuit', 'app-evolution-0.jpg'), label: 'Welcome', note: 'Name, country, age.' },
        { ...pic('circuit', 'app-evolution-1.jpg'), label: 'Home, cricket' },
        { ...pic('circuit', 'app-evolution-3.jpg'), label: 'Match Center', note: 'A score layout per sport.' },
        { ...pic('circuit', 'app-evolution-4.jpg'), label: 'Watch', note: 'Official channels only.' },
        { ...pic('circuit', 'app-evolution-5.jpg'), label: 'Learn the sport' },
        { ...pic('circuit', 'ask-circuit.png'), label: 'Ask CIRCUIT', note: 'Answers from live data only.' },
      ] },
      { type: 'list', head: 'My direction over the tools’', items: [
        ['The winner is shown bright', 'Results read at a glance, in every sport.'],
        ['Flags only for national teams', 'A flag should mean a country is playing.'],
        ['No all-caps', 'Title Case titles for calmer screens.'],
        ['Back returns to Results', 'The app remembers where you were.'],
      ] },
    ],
  },

  {
    slug: 'batboy',
    blurb: 'Blocked out in Maya, then sculpted in sixteen ZBrush stages and painted for a turntable.',
    title: 'BatBoy',
    group: 'characters',
    logline: 'A Man-Bat creature, from a Maya blockout to a sculpted, painted turntable.',
    meta: [['Made', '2026, Characters and Creatures Modelling'], ['Tools', 'Maya, ZBrush']],
    poster: 'media/batboy/batboy-turntable-final.jpg',
    hero: { video: vid('batboy', 'batboy-turntable-final'), caption: 'Turntable, graded and exported at 1920 by 1080.' },
    blocks: [
      { type: 'gallery', head: 'The reference sheets', items: [
        { ...pic('batboy', 'frontview.png'), label: 'Front: lean and wiry, muscle through tight skin' },
        { ...pic('batboy', 'sidedview.png'), label: 'Side: forearm wings, reverse-jointed legs' },
        { ...pic('batboy', 'facefront.png'), label: 'Head: tall ears, short snout, fangs' },
        { ...pic('batboy', 'faceside.png'), label: 'Head, side' },
      ] },
      { type: 'shots', head: 'Maya, two iterations', items: [
        { ...pic('batboy', 'maya-1-front.png'), label: 'Iteration 1', note: 'Proportion and silhouette only.' },
        { ...pic('batboy', 'maya-1-head-planes.png'), label: 'Head on image planes', note: 'Modelled against the sheets.' },
        { ...pic('batboy', 'maya-1-head-detail.png'), label: 'Eyes, teeth, ears', note: 'Separate pieces for the snarl.' },
        { ...pic('batboy', 'maya-2-feet-bridge.png'), label: 'Iteration 2, joined feet', note: 'The mirror merge welded the toes together.', mark: 'ng' },
        { ...pic('batboy', 'maya-final-front.png'), label: 'Fixed and exported', note: 'Only the true seam merged, then out to ZBrush.', mark: 'kept' },
      ] },
      { type: 'scrub', head: 'ZBrush, sixteen stages', note: 'Scroll to sculpt, or use the slider and arrow keys.', count: 16,
        front: (i) => pic('batboy', `stage-${i}-front.png`), back: (i) => pic('batboy', `stage-${i}-back.png`),
        captions: { 1: 'The raw import: about 65,000 points, a flat chest.', 2: 'Subdivided twice to about 1.04 million points, X symmetry on.', 4: 'ClayBuildup blocks in the ribcage, chest and deltoids.', 8: 'Clay builds the abs and chest.', 12: 'Inflat thickens the wing roots on its own layer.', 15: 'The refined torso, plus the back and glutes.', 16: 'Polypaint: cavity-masked dark brown, red eyes, white teeth.' } },
      { type: 'list', head: 'Keeping the face untouched', items: [
        ['Mask first', 'The head and neck were masked, so every pass left them alone.'],
        ['Unmask one area', 'Only the arms or waist being worked on were opened.'],
        ['Blur the edge', 'BlurMask softened the boundary, so smoothing left no seam.'],
        ['Check every layer', 'Each pass sat on its own layer, toggled to confirm the face hadn’t moved.'],
      ] },
    ],
  },

  {
    slug: 'audio-shader',
    blurb: 'Unreal Engine post-process materials, driven through Blueprints by analysis of the music.',
    title: 'Audio Reactive Perception Shader',
    group: 'techart',
    logline: 'A post-process stack that hears the music and bends the image.',
    meta: [['Tools', 'Unreal Engine 5: Blueprints, post-process materials, Material Parameter Collections']],
    poster: yt('PVd89rkTV_s'),
    hero: { youtube: 'PVd89rkTV_s', caption: 'The shader responding to a track.' },
    blocks: [
      { type: 'text', head: 'Sound, turned into perception', body: [
        'A layered Unreal Engine 5 post-process system. It reads amplitude, bass transients and chromatic distortion from the audio, and turns them into what the camera feels.',
      ] },
      { type: 'steps', head: 'The signal chain', items: [
        ['Listen', 'Blueprint audio analysis'], ['Carry', 'Material Parameter Collections'], ['Hit', 'Shockwave logic on bass transients'],
        ['Split', 'RGB channel separation'], ['Breathe', 'A vignette that responds'],
      ] },
    ],
  },

  {
    slug: 'dual-shader',
    blurb: 'One post-process material that blends a sketch look and a scanner look through a single EffectMode value.',
    title: 'Dual-Mode Stylized Post-Process Shader',
    group: 'techart',
    logline: 'Two looks in one material, and every blend in between.',
    meta: [['Tools', 'Unreal Engine: post-process material']],
    poster: yt('v0MF0EaJg7w'),
    hero: { youtube: 'v0MF0EaJg7w', caption: 'Sketch, scanner and the blend between them.' },
    blocks: [
      { type: 'text', head: 'A 2-in-1 stylistic toolkit', body: [
        'Two separate node trees in one post-process material, blended by a custom EffectMode parameter: seamless transitions and hybrid styles.',
      ] },
      { type: 'list', head: 'Three phases of one dial', items: [
        ['Mode 0, the Sketch', 'UV distortion, boiling noise, heavy contrast, low saturation.'],
        ['Mode 1, the Scanner', 'Depth-based edges and heavy scanlines, like CCTV.'],
        ['The blend, 0.1 to 0.9', 'At 0.5, the sketch’s wobble meets the scanner’s glow.'],
      ] },
    ],
  },
];
