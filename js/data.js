/**
 * Portfolio Content & Project Data
 * Edit this file to update copy, links, experience, skills, and projects.
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: 'Mohamed Baqer Majid',
    avatar: '',
    greeting: 'Hello, I’m',
    role: 'backend & networking engineer',
    email: 'contact@mohamedbaqer.com',
    year: '2026',
    links: [
      { label: 'GitHub', href: 'https://github.com/mhmd-0x180' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com' },
      { label: '+964 7811337466', href: 'tel:+9647811337466' }
    ],
    statement:
      'I build high-throughput backend services, low-latency network infrastructure, and distributed systems designed to hold up under real load.',
    about:
      '4th-year Computer Engineering student at Al-Nahrain University in Baghdad (graduating June 2027). I focus on scalable backend architecture in ASP.NET Core (.NET 10) and Node.js, empirical load and latency profiling, and hands-on Linux, AWS EC2, and Cisco networking infrastructure.',
    experience: [
      {
        years: '2026',
        place: 'Axis',
        role: 'Backend / Full-Stack Web Developer — architected and shipped a commercial Node.js, Express & React platform'
      },
      {
        years: '2 Months',
        place: 'Coda LLC',
        role: 'Software & Systems Trainee — intensive backend architecture and collaborative engineering workflows'
      },
      {
        years: '2024 – now',
        place: 'Freelance & Self-Hosted Lab',
        role: 'Networking, Linux & Performance Specialist — bottleneck profiling, Cisco switch labs, rapid VPS & VPN gateways'
      },
      {
        years: '2023 – 2027',
        place: 'Al-Nahrain University',
        role: 'B.Sc. in Computer Engineering (Senior Year) — Computer Networks, OS, DSA, Computer Architecture'
      }
    ],
    skills: [
      {
        group: 'Backend & Databases',
        items: [
          'C# (.NET 10)',
          'ASP.NET Core',
          'SignalR',
          'MessagePack',
          'Node.js',
          'Express',
          'TypeScript',
          'JavaScript',
          'SQL',
          'REST APIs',
          'WebSockets',
          'PostgreSQL 16',
          'Redis 7'
        ]
      },
      {
        group: 'Networking, Cloud & Linux',
        items: [
          'AWS EC2',
          'Docker',
          'Linux Server Admin',
          'Rapid VPS Setup (<10 min)',
          'Cisco Switch Labs',
          'VPN & Proxy Gateways',
          'RJ45 Cabling',
          'NAS / Self-Hosted Servers',
          'Bottleneck & Load Profiling'
        ]
      },
      {
        group: 'Frontend & Systems Basics',
        items: [
          'React',
          'Next.js',
          'Valve GNS',
          'Multithreading & Concurrency',
          'C++ (Familiar)',
          'Git',
          'AI-Assisted Automation'
        ]
      },
      {
        group: 'Languages',
        items: [
          'Arabic (Native)',
          'English (Upper-Intermediate)'
        ]
      }
    ]
  },

  projects: [
    {
      id: 'chat-gateway',
      name: 'Distributed Chat Gateway',
      year: '2026',
      kind: 'Distributed Systems',
      tagline: '3-node .NET 10 SignalR cluster benchmarked on AWS EC2',
      role: 'Backend & Infrastructure',
      repo: 'https://github.com/mhmd-0x180/distributed-chat-gateway',
      cover: './assets/distriputed-chat/distriputed-chat-system.jpeg',
      media: [
        { type: 'image', src: './assets/distriputed-chat/distriputed-chat-system.jpeg' }
      ],
      stack: ['.NET 10', 'SignalR', 'Redis 7', 'PostgreSQL 16', 'MessagePack', 'Docker', 'AWS EC2'],
      summary:
        'Clustered 3-node ASP.NET Core SignalR WebSocket gateway using MessagePack framing, custom targeted Redis routing (A/B toggleable against StockBackplane), bounded async PostgreSQL batching, and sequence-based gap detection/replay verified under mid-run node-kill chaos tests. Fixed head-of-line blocking in the Redis subscriber for 4.38× lower p99 latency, and benchmarked across a 5-node AWS EC2 topology (3,869 DM/s at 6.85 ms p50 with 0 gaps; 30K/s steady-state mixed; 74.2K/s peak fan-out).',
      metrics: [
        ['74.2K/s', 'peak fan-out (AWS)'],
        ['6.85 ms', 'p50 DM · 0 gaps'],
        ['4.38×', 'lower p99 after fix']
      ],
      art: { seed: [0, 0], center: [0.1, 0], hue: 0 }
    },
    {
      id: 'axis-platform',
      name: 'Axis Platform',
      year: '2026',
      kind: 'Commercial Web App',
      tagline: 'production full-stack platform with clean REST boundaries',
      role: 'Backend / Full-Stack Developer',
      cover: './assets/axis/Screenshot 2026-06-16 052750.webp',
      media: [
        { type: 'image', src: './assets/axis/Screenshot 2026-06-16 052750.webp' },
        { type: 'video', src: './assets/axis/Recording 2026-06-16 174545.mp4', poster: './assets/axis/Screenshot 2026-06-16 172530.webp' },
        { type: 'image', src: './assets/axis/Screenshot 2026-06-16 172530.webp' },
        { type: 'image', src: './assets/axis/Screenshot 2026-06-16 172746.webp' },
        { type: 'image', src: './assets/axis/Screenshot 2026-06-16 174110.webp' },
        { type: 'image', src: './assets/axis/Screenshot 2026-06-16 174119.webp' },
        { type: 'image', src: './assets/axis/Screenshot 2026-06-16 174131.webp' },
        { type: 'image', src: './assets/axis/Screenshot 2026-06-16 174249.webp' }
      ],
      stack: ['Node.js', 'Express', 'React', 'REST APIs'],
      summary:
        'Architected, built, and deployed a production commercial web application for a real company using Node.js, Express, and React, with clean REST API boundaries and responsive client workflows.',
      metrics: [
        ['Prod', 'commercial launch'],
        ['REST', 'clean API layer'],
        ['Full', 'end-to-end ownership']
      ],
      art: { seed: [9.8, 2.5], center: [-0.05, 0.12], hue: 1.1 }
    },
    {
      id: 'fps-engine',
      name: 'Tactical FPS Engine',
      year: '2025 – 2026',
      kind: 'Multiplayer Networking',
      tagline: '128 Hz deterministic loop & rollback netcode',
      role: 'Netcode & Systems',
      repo: 'https://github.com/mhmd-0x180/tacticalShooterGame-bgfx',
      cover: './assets/fps/Screenshot 2026-11-21 111459.webp',
      media: [
        { type: 'youtube', id: '1G5HQAbkyko', poster: './assets/fps/Screenshot 2026-11-21 111459.webp' },
        { type: 'image', src: './assets/fps/Screenshot 2026-11-21 111459.webp' },
        { type: 'image', src: './assets/fps/Screenshot 2026-11-21 115427.webp' },
        { type: 'image', src: './assets/fps/Screenshot 2026-11-21 115447.webp' },
        { type: 'image', src: './assets/fps/Screenshot 2026-11-21 115458.webp' },
        { type: 'image', src: './assets/fps/Screenshot 2026-11-21 115514.webp' }
      ],
      stack: ['Valve GNS', 'Rollback Netcode', 'bgfx', 'JoltPhysics', 'SDL3', 'C++'],
      summary:
        'Built a multiplayer competitive tactical FPS featuring rollback netcode over Valve GameNetworkingSockets, a 128 Hz deterministic simulation loop, zero hot-path allocations, and 4-tier CPU core affinity.',
      metrics: [
        ['128 Hz', 'deterministic tick'],
        ['0', 'hot-path allocations'],
        ['4-tier', 'CPU core affinity']
      ],
      art: { seed: [3.1, 1.7], center: [-0.12, 0.05], hue: 2.4 }
    },
    {
      id: 'mnist-cpp',
      name: 'From-Scratch Neural Network',
      year: '2025',
      kind: 'Concurrency & ML',
      tagline: 'zero-library MLP with live 60 FPS visualizer',
      role: 'Systems & Concurrency',
      repo: 'https://github.com/mhmd-0x180/neural-network',
      cover: './assets/neural-net/Screenshot 2026-11-21 121112.png',
      media: [
        { type: 'youtube', id: 'F17gp079EI4', poster: './assets/neural-net/Screenshot 2026-11-21 121112.png' },
        { type: 'image', src: './assets/neural-net/Screenshot 2026-11-21 121112.png' },
        { type: 'image', src: './assets/neural-net/Screenshot 2026-11-21 121118.png' },
        { type: 'image', src: './assets/neural-net/Screenshot 2026-11-21 121124.png' }
      ],
      stack: ['Multithreading', 'Mini-Batch SGD', 'Raylib', 'C++'],
      summary:
        'Implemented a Multi-Layer Perceptron (784 → 100 → 100 → 10) from scratch without ML libraries, featuring multithreaded CPU mini-batch SGD, bilinear image augmentation, and a 60 FPS Raylib live network visualizer.',
      metrics: [
        ['0', 'ML dependencies'],
        ['60 fps', 'live visualizer'],
        ['784→10', '4-layer MLP']
      ],
      art: { seed: [6.4, 4.2], center: [0.06, -0.1], hue: -1.2 }
    }
  ]
};
