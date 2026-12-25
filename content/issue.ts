import type { Issue } from './schema';

const github = 'https://github.com/vihaan-that';
const playThatRepo = `${github}/PlayThat-with-any-instrument`;
const obsidianRepo = `${github}/obsidian-zettelkasten-autocapture`;
const email = 'mailto:vihaanreddy7819@gmail.com';

export const issue: Issue = {
  meta: {
    title: 'Vihaan Thatiparthi · Issue #1',
    description:
      'Writer, artist and code mage. Consciousness, myth, fashion, music and the code in between.',
  },

  cover: {
    name: 'Vihaan Thatiparthi',
    tradeDress: {
      issue: 'ISSUE #1',
      date: 'DEC 2026',
      price: '₹0 · FREE FOR MISFITS',
    },
    coverLine:
      "When the last stochastic parrot has taken your place, may you finally find the voice to fight for the humanity they're stealing.",
    open: 'Open the issue',
    barcode: { label: 'Vihaan on GitHub', href: github },
    art: {
      src: 'cover/cover-hero.webp',
      alt: 'Spider-Punk in a spiked mask and studded vest with a red electric guitar slung across his back against a dark starburst.',
    },
  },

  objects: [
    {
      id: 'laptop',
      name: 'Laptop',
      title: 'ThatTerm',
      balloons: [
        'Go on, type something.',
        "This is ThatTerm, my old site. I couldn't kill it, so it lives in here now.",
      ],
      stat: '+5 Nostalgia · Rarity ★★★★',
    },
    {
      id: 'playthat',
      name: 'Guitar and bansuri',
      title: 'PlayThat',
      balloons: [
        'Give it a song you love. Then learn it, play it, sing it and take it apart.',
        "Keyboard, guitar, bansuri, harmonica, your own voice. Bring whatever you've got.",
      ],
      stat: '+3 Music theory · Rarity ★★★',
      art: {
        src: 'props/playthat.webp',
        alt: 'A red electric guitar covered in stickers and safety pins, with a bamboo flute leaning across it.',
      },
      action: { label: 'Read the PlayThat code on GitHub', href: playThatRepo },
    },
    {
      id: 'eeg',
      name: 'EEG cap',
      title: 'EEG & Cognition Research',
      balloons: [
        'My B.Tech thesis decoded imagined words from 63-channel EEG at 70.43% cross-subject (9.64 ms on ARM edge) to drive a zero-shot VQA pipeline.',
        'Now at IIIT Hyderabad working on cognition and consciousness. Brains first, machines if they ever get there.',
      ],
      stat: '+4 Brainwaves · −2 Hairstyle',
      art: {
        src: 'props/eeg.webp',
        alt: 'A bust wearing an EEG cap, with red, blue and yellow electrodes and wires spilling down.',
      },
    },
    {
      id: 'research',
      name: 'Red-string wall',
      title: 'Verified agentic research',
      balloons: [
        'Every claim gets a pin. Every pin gets a string back to where it came from.',
        "I'm building research agents that have to show their work.",
      ],
      stat: '+4 Receipts · +1 Paranoia',
      art: {
        src: 'props/research.webp',
        alt: 'A corkboard of notes and photos joined up with red string and pins.',
      },
    },
    {
      id: 'obsidian',
      name: 'Obsidian crystal',
      title: 'Obsidian autocapture',
      balloons: [
        'I kept losing good ideas in old chats. Now they all fall into this rock.',
        'Claude chats, coding sessions and git commits go straight into Obsidian while I do something else.',
      ],
      stat: '+5 Memory · Passive ability',
      art: {
        src: 'props/obsidian.webp',
        alt: 'A cluster of black crystals, cracked open by teal light.',
      },
      action: {
        label: 'Read the autocapture code on GitHub',
        href: obsidianRepo,
      },
    },
    {
      id: 'aitalk',
      name: 'Microphone',
      title: 'The AI talk',
      balloons: [
        "Hand me a mic and I'll talk about AI until somebody cuts the lights.",
      ],
      stat: '+3 Volume · −1 Indoor voice',
      art: {
        src: 'props/aitalk.webp',
        alt: 'A vintage steel microphone throwing off yellow lightning bolts.',
      },
    },
    {
      id: 'origin',
      name: 'Stickered mirror',
      title: 'Origin',
      balloons: [
        "Hi. I'm Vihaan. I write, draw, design clothes and build software, usually all in the same week.",
        "Look closer if you like. I'm pretty sure the stickers are holding the mirror up.",
      ],
      stat: 'Chaotic Good · Rarity: one of one',
      art: {
        src: 'props/origin.webp',
        alt: 'A mirror framed in punk stickers, reflecting a blue sky full of yellow stars.',
      },
    },
    {
      id: 'making',
      name: 'Dress form and jacket',
      title: 'Making',
      balloons: [
        'Clothes, drawings, chords. Same problem every time: make something that feels like you.',
        "This jacket is finished when it says it's finished.",
      ],
      stat: '+4 Style · −3 Fingertips',
      items: ['Fashion design', 'Art', 'Piano and music theory'],
      art: {
        src: 'props/making.webp',
        alt: 'A black studded jacket with red and blue patches on a wooden dress form.',
      },
    },
    {
      id: 'mind',
      name: 'Lava lamp and trippy poster',
      title: 'Mind',
      balloons: [
        'What is it like to be anything at all?',
        'I read the philosophers and the brain scans and try to make them talk to each other.',
      ],
      stat: '+5 Wonder · −4 Sleep',
      items: [
        'Consciousness',
        'Phenomenology',
        'Neuroscience',
        'Philosophy',
        'Psychedelic research',
      ],
      art: {
        src: 'props/mind.webp',
        alt: 'A lava lamp beside a single open eye in rippling red, yellow and blue rings.',
      },
    },
    {
      id: 'myth',
      name: 'Stack of comics',
      title: 'Myth and story',
      balloons: [
        'Myths were the first fantasy novels and the first neuroscience.',
        'I write my own, and I read the Absolute line for the way it breaks old gods open.',
      ],
      stat: '+4 Lore · Weight: too many',
      items: ['Mythology', 'Fantasy', 'Writing', "Comics: DC's Absolute line"],
      art: {
        src: 'props/myth.webp',
        alt: 'Three battered comics in a stack, the top cover all red, blue and yellow bursts.',
      },
    },
    {
      id: 'riding',
      name: 'Motorbike helmet',
      title: 'Riding',
      balloons: [
        'Some thinking only happens at 80 km/h.',
        'Helmet on, phone away. The problem has usually solved itself by the second corner.',
      ],
      stat: '+5 Clarity · Armour class: helmet',
      items: ['Motorbikes'],
      art: {
        src: 'props/riding.webp',
        alt: 'A scuffed black full-face helmet with a red stripe.',
      },
    },
    {
      id: 'archive',
      name: 'Long box',
      title: 'Back issues',
      balloons: [
        'Previously, on my GitHub.',
        'Every one of these taught me something. Mostly what not to do next time.',
      ],
      stat: '+9 Old projects · Bagged and boarded',
      art: {
        src: 'props/myth.webp',
        alt: 'A stack of old, well-read comics.',
      },
    },
    {
      id: 'letters',
      name: 'Red telephone',
      title: 'Letters',
      balloons: ['Write in. I read everything.'],
      stat: '+1 Friend · Unlimited uses',
      art: {
        src: 'props/letters.webp',
        alt: 'A red rotary telephone sitting on a spill of postcards and envelopes.',
      },
      action: { label: 'Email me', href: email },
    },
    {
      id: 'poster',
      name: 'Spider-Punk poster',
      title: 'My idol',
      balloons: ["That's my idol. Careful, the poster bites."],
      stat: '+10 Attitude · Hidden',
      hidden: true,
    },
    {
      id: 'lantern',
      name: 'Paper lantern',
      title: 'Mood lighting',
      balloons: ['Same stage, different mood. Hit it again.'],
      stat: '+2 Ambience · Hidden',
      hidden: true,
    },
    {
      id: 'record',
      name: 'Record player',
      title: 'Side B',
      balloons: ['Flip the record and the whole issue changes sides.'],
      stat: '+3 Fuzz · Hidden',
      hidden: true,
    },
  ],

  secret: {
    title: 'You found everything',
    balloons: [
      'Thirteen for thirteen. You actually looked.',
      "That's all I ever want from a reader. Come say hi.",
    ],
  },

  characterSheet: [
    { label: 'Class', value: 'Techno-bard of the inner worlds' },
    { label: 'Alignment', value: 'Chaotic Good' },
    {
      label: 'Powers',
      value:
        'Writing · Fashion design and art · Code magic · Piano (apprentice) · Riding · Mind-seeking',
    },
    { label: 'Gear', value: 'A motorbike, a sketchbook, a keyboard (both kinds)' },
    { label: 'Weak to', value: 'A new rabbit hole' },
  ],
  bio: "I write, draw, design clothes and build software, usually all in the same week. Right now I'm deep in consciousness, in phenomenology, neuroscience and the new psychedelic research, and in the old myths that asked the same questions first. I'm learning piano from the theory up, reading DC's Absolute line, and riding whenever I can.",

  now: {
    learning: 'Piano, from the theory up',
    reading: "DC's Absolute line and psychedelic research",
    building: 'PlayThat and cognition & consciousness research at IIITH',
  },

  projects: [
    {
      id: 'playthat',
      title: 'PlayThat (with any instrument)',
      oneLiner:
        'Drop in a song; learn, play, sing and remake it on keyboard, guitar, bansuri, harmonica or voice.',
      tags: ['JavaScript', 'Music information retrieval', 'Music theory'],
      href: playThatRepo,
      lead: true,
    },
    {
      id: 'eeg',
      title: 'EEG & Cognition Research',
      oneLiner:
        'B.Tech thesis: zero-shot VQA from imagined-speech EEG (70.43% cross-subject, 9.64 ms ARM edge). Now researching cognition & consciousness at IIITH.',
      tags: ['EEG', 'BCI', 'Deep learning', 'Cognitive science'],
      private: true,
    },
    {
      id: 'research',
      title: 'Verified agentic research',
      oneLiner: 'Research agents that have to show their work.',
      tags: ['Python', 'Agents'],
      private: true,
    },
    {
      id: 'obsidian',
      title: 'Obsidian Zettelkasten autocapture',
      oneLiner:
        'Logs Claude chats, Claude Code sessions and git commits into Obsidian on its own.',
      tags: ['Python', 'Obsidian'],
      href: obsidianRepo,
    },
    {
      id: 'aitalk',
      title: 'The AI talk',
      oneLiner: 'Me, a microphone and a lot to say about AI.',
      tags: ['Talk'],
      private: true,
    },
  ],

  bedriddenRiot: { featured: false },

  backIssues: [
    {
      title: 'OpsManCTF',
      year: 2024,
      oneLiner: 'A Bhagavad Gita-themed capture the flag that teaches Git.',
    },
    {
      title: 'Colosseum',
      year: 2025,
      oneLiner: 'Tournament hosting for any e-sport, built by a team of five.',
    },
    {
      title: 'RMDS',
      year: 2025,
      oneLiner:
        'A remote monitoring dashboard with live sensor streams and role-based access.',
    },
    {
      title: 'CMNTR',
      year: 2025,
      oneLiner:
        'Notes and search for people who think in Telugu and English at once.',
    },
    {
      title: 'NoteThat',
      year: 2025,
      oneLiner: 'Voice and text notes you can ask questions of.',
    },
    {
      title: 'BCI playback and classifiers',
      year: 2025,
      oneLiner: 'Replays EEG streams and classifies imagined movement.',
    },
    {
      title: 'Serverless Chat Rooms',
      year: 2025,
      oneLiner: 'Chat rooms with no server to look after.',
    },
    {
      title: 'NaturalSystems',
      year: 2024,
      oneLiner: 'Nature, simulated in p5.js.',
    },
    { title: 'Jotion', year: 2024, oneLiner: 'My Notion clone.' },
  ],

  letters: {
    title: 'Letters to the editor',
    intro: 'Write in. I read everything.',
    links: [
      { label: 'Email me', href: email },
      { label: 'Vihaan on GitHub', href: github },
      {
        label: 'Vihaan on LinkedIn',
        href: 'https://www.linkedin.com/in/vihaan-thatiparthi-1394b6289',
      },
      {
        label: 'Résumé (PDF)',
        href: `${github}/ThatTerm/blob/main/vihaanResume.pdf`,
      },
    ],
    nextIssue: 'PlayThat learns to jam back.',
    colophon: [
      'Spider-Punk art © Marvel, a tribute',
      'Fonts: Dela Gothic One and Shantell Sans (OFL), Hack (MIT)',
      'Built by Vihaan with Claude Code',
    ],
  },

  terminal: {
    title: 'ThatTerm',
    prompt: 'visitor@SpiderPunk:$',
    welcome:
      "Type 'help' to see the list of available commands.\nType 'sumfetch' to display summary.",
    helpIntro: 'Welcome! Here are all the available commands:',
    helpKeys:
      "[tab]: trigger completion.\n[up]/[down]: walk through past commands.\n[ctrl+l]/clear: clear terminal.\n[esc]: close the terminal.\n\nType 'sumfetch' to display summary.",
    aboutMore:
      "More about me:\n'sumfetch' - short summary.\n'interests' - what I'm into.\n'resume' - my latest resume.\n'readme' - my github readme.",
    notFound: "Try 'help' to get started.",
    gotoUsage: 'Usage: goto <id>. Pick one:',
    opening: 'Opening',
    fetching: 'Asking GitHub…',
    fetchFailed: "Couldn't reach GitHub. Read it here instead:",
    replies: {
      sudo: {
        text: 'Permission Denied: enduku ivanni ippudu?',
        href: 'https://drive.google.com/file/d/1pYbeSccmk6hX2O-G6OJuLlfeTxcsTZoL/view?usp=sharing',
      },
      whoami: {
        text: "You are universe manifesting itself to understand it's nature",
        href: 'https://www.youtube.com/watch?v=h6fcK_fRYaI',
      },
      ls: {
        text: 'Home\nDocuments\nDownloads\nHomeworkFolder ---- 50 GB\nDRDO MISSILE LAUNCH KEYS(DO NOT OPEN)',
      },
      cd: {
        text: 'unfortunately, i cannot afford more directories.\nif you want to help, you can refer me for a cool job.',
      },
      nvim: {
        text: "'nvim'? Haven't integrated it yet (╥﹏╥)\nI can however redirect you to my remote compiler project, the day I actually complete it",
      },
    },
  },

  notFound: {
    title: 'Lost in the gutter',
    body: 'You fell between panels.',
    back: 'Back to the cover',
  },

  ui: {
    skipLink: 'Skip to contents',
    index: 'Index',
    found: 'found',
    newFind: 'New find!',
    previous: 'Previous object',
    next: 'Next object',
    close: 'Close',
    openTerminal: 'Terminal ~',
    toZine: 'Zine mode',
    toPunk: 'Punk mode',
    toPrint: 'Print edition',
    to3d: '3D edition',
    loading: 'Turning the page…',
    privateProject: 'Private for now',
    nextIssue: 'Next issue:',
  },
};
