// Initial mock data structure for LAKSH CONNECT
const INITIAL_USERS = [
  {
    username: "alex_cyber",
    fullname: "Alex Mercer",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    bio: "System Architect & Cyber-aesthetics designer. Constructing digital realities in LAKSH CONNECT.",
    location: "Neo-Tokyo, Sector 7",
    website: "mercer.net",
    accentColor: "#00f0ff",
    postsCount: 4,
    followersCount: 12400,
    followingCount: 404,
    isMe: true
  },
  {
    username: "cyber_dj",
    fullname: "DJ Neon Shard",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    banner: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80",
    bio: "Dropping high-frequency synth-waves and cybernetic rhythms across the metaverse. Tune in live!",
    location: "Virtual Sector 9",
    website: "soundcloud.com/neoshard",
    accentColor: "#ff2d7b",
    postsCount: 18,
    followersCount: 89300,
    followingCount: 1420,
    isMe: false
  },
  {
    username: "netrunner_k",
    fullname: "K - Neural Hacker",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    banner: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
    bio: "Securing direct neural interfaces since the great blackout. Ghost in the machine. No trace left behind.",
    location: "Undergrid Core",
    website: "hacker.io/k",
    accentColor: "#39ff14",
    postsCount: 22,
    followersCount: 4500,
    followingCount: 89,
    isMe: false
  },
  {
    username: "aurora_grid",
    fullname: "Aurora Vance",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    banner: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80",
    bio: "AI Researcher and visual synthetics artist. Training neural nets to dream in neon colors.",
    location: "San Francisco Shard",
    website: "artstation.com/aurora",
    accentColor: "#b347ea",
    postsCount: 15,
    followersCount: 15400,
    followingCount: 680,
    isMe: false
  }
];

const INITIAL_POSTS = [
  {
    id: "post_1",
    username: "cyber_dj",
    text: "Preparing a heavy, high-tempo synthwave set for tonight's virtual club. What frequencies are we vibrating at, Netrunners?",
    mediaType: "photo",
    mediaUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80",
    likes: 342,
    likedByMe: false,
    timestamp: "10 minutes ago",
    comments: [
      { username: "alex_cyber", text: "Vibrating at 432Hz in sector 7! Drop that bass!" },
      { username: "aurora_grid", text: "Synthesized visuals are ready to match your waveforms." }
    ]
  },
  {
    id: "post_2",
    username: "netrunner_k",
    text: "Security warning on grid section 4B. A buffer overflow exploit in the standard neural translator has been spotted. Injecting patches immediately. Stay secure, connections.",
    mediaType: "none",
    likes: 89,
    likedByMe: true,
    timestamp: "2 hours ago",
    comments: [
      { username: "alex_cyber", text: "Thanks for the heads-up. Reloading my local shield modules." }
    ]
  },
  {
    id: "post_3",
    username: "aurora_grid",
    text: "Just trained a custom diffusion model to synthesize cyber-glass architectural spaces. The translucent reflections under neon lights are jaw-dropping.",
    mediaType: "photo",
    mediaUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80",
    likes: 512,
    likedByMe: false,
    timestamp: "5 hours ago",
    comments: []
  },
  {
    id: "post_4",
    username: "alex_cyber",
    text: "Currently refining the styling architecture of LAKSH CONNECT. Futuristic glass panels combined with harmonious neon HSL palettes. Beautiful first impression is key.",
    mediaType: "photo",
    mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80",
    likes: 124,
    likedByMe: false,
    timestamp: "1 day ago",
    comments: [
      { username: "cyber_dj", text: "The glassmorphism feels extremely premium! Lovin' it." }
    ]
  }
];

const INITIAL_STORIES = [
  {
    id: "story_1",
    username: "cyber_dj",
    mediaUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&auto=format&fit=crop&q=80",
    text: "SOUNDCHECK LIVE",
    watched: false,
    timestamp: "1h ago"
  },
  {
    id: "story_2",
    username: "netrunner_k",
    mediaUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80",
    text: "COMPILING SHIELDS...",
    watched: false,
    timestamp: "3h ago"
  },
  {
    id: "story_3",
    username: "aurora_grid",
    mediaUrl: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=80",
    text: "AI SHADER TEST",
    watched: true,
    timestamp: "6h ago"
  }
];

const INITIAL_MESSAGES = [
  {
    id: "chat_cyber_dj",
    withUser: "cyber_dj",
    unreadCount: 1,
    messages: [
      { sender: "alex_cyber", text: "Hey! Loved the set yesterday. Is the tracklist available?", time: "Yesterday" },
      { sender: "cyber_dj", text: "Thanks Alex! I am compiling the synth stems today. Will upload it to my public profile grid soon.", time: "Yesterday" },
      { sender: "cyber_dj", text: "Also check out my live stream tonight! Sending you an alert now.", time: "10m ago" }
    ]
  },
  {
    id: "chat_netrunner_k",
    withUser: "netrunner_k",
    unreadCount: 0,
    messages: [
      { sender: "netrunner_k", text: "Hey Mercer, did you notice the grid speed drops near Sector 7?", time: "2 days ago" },
      { sender: "alex_cyber", text: "Yes, looks like a heavy visual render patch was deployed. Should clean up soon.", time: "2 days ago" },
      { sender: "netrunner_k", text: "Awesome. I will run a local traceroute and confirm.", time: "2 days ago" }
    ]
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif_1",
    type: "like",
    username: "cyber_dj",
    targetId: "post_4",
    text: "liked your shard upload.",
    timestamp: "5m ago",
    unread: true
  },
  {
    id: "notif_2",
    type: "comment",
    username: "cyber_dj",
    targetId: "post_4",
    text: "commented: 'The glassmorphism feels extremely premium! Lovin' it.'",
    timestamp: "10m ago",
    unread: true
  },
  {
    id: "notif_3",
    type: "follow",
    username: "aurora_grid",
    text: "subscribed to your neural grid shards.",
    timestamp: "2h ago",
    unread: false
  }
];

const INITIAL_STREAMS = [
  {
    id: "stream_dj",
    host: "cyber_dj",
    title: "NEON RYTHMS LIVE: SHIFTING SYNTHS",
    viewers: 1420,
    canvasMode: "waveform", // Visual style
    comments: [
      { username: "netrunner_k", text: "This bass drop is insane!" },
      { username: "aurora_grid", text: "Loving the generative laser effects!" }
    ]
  },
  {
    id: "stream_hacker",
    host: "netrunner_k",
    title: "REVERSE ENGINEERING SECTOR 7 DRIVERS",
    viewers: 320,
    canvasMode: "matrix",
    comments: [
      { username: "cyber_dj", text: "Coding background beat vibe." }
    ]
  }
];

// LocalStorage helpers
const DB = {
  save(key, data) {
    localStorage.setItem(`laksh_connect_${key}`, JSON.stringify(data));
  },
  load(key, fallback) {
    const val = localStorage.getItem(`laksh_connect_${key}`);
    return val ? JSON.parse(val) : fallback;
  },
  
  // App context helpers
  init() {
    if (!localStorage.getItem("laksh_connect_initialized")) {
      this.save("users", INITIAL_USERS);
      this.save("posts", INITIAL_POSTS);
      this.save("stories", INITIAL_STORIES);
      this.save("messages", INITIAL_MESSAGES);
      this.save("notifications", INITIAL_NOTIFICATIONS);
      this.save("streams", INITIAL_STREAMS);
      this.save("current_user", "alex_cyber"); // Default login state
      localStorage.setItem("laksh_connect_initialized", "true");
    }
  },
  
  getUsers() { return this.load("users", INITIAL_USERS); },
  getPosts() { return this.load("posts", INITIAL_POSTS); },
  getStories() { return this.load("stories", INITIAL_STORIES); },
  getMessages() { return this.load("messages", INITIAL_MESSAGES); },
  getNotifications() { return this.load("notifications", INITIAL_NOTIFICATIONS); },
  getStreams() { return this.load("streams", INITIAL_STREAMS); },
  getCurrentUsername() { return this.load("current_user", "alex_cyber"); },
  
  getCurrentUser() {
    const username = this.getCurrentUsername();
    const users = this.getUsers();
    return users.find(u => u.username === username) || users[0];
  },
  
  updateUser(userObj) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.username === userObj.username);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...userObj };
      this.save("users", users);
    }
  }
};

// Initialize DB immediately
DB.init();
