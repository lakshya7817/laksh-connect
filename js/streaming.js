// Streaming Module handles dynamic canvas visuals, float reactions animation, live chat loops, and stream lists
const StreamingModule = {
  activeStreamId: null,
  canvasAnimationId: null,
  chatTimer: null,
  isBroadcasting: false,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Spawn reactions
    document.getElementById("btn-stream-like")?.addEventListener("click", () => this.spawnReaction("❤️"));
    document.getElementById("btn-stream-fire")?.addEventListener("click", () => this.spawnReaction("🔥"));
    document.getElementById("btn-stream-claps")?.addEventListener("click", () => this.spawnReaction("👏"));

    // Close stream
    document.getElementById("btn-stream-disconnect")?.addEventListener("click", () => this.disconnectStream());

    // Send chat
    document.getElementById("btn-stream-chat-send")?.addEventListener("click", () => this.handleSendStreamChat());
    document.getElementById("stream-chat-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.handleSendStreamChat();
    });

    // Start broadcast trigger
    document.getElementById("btn-broadcast-start")?.addEventListener("click", () => this.startMyBroadcast());
  },

  render() {
    this.renderStreamsGrid();
    
    // Auto open first stream if none selected
    if (!this.activeStreamId && !this.isBroadcasting) {
      const streams = DB.getStreams();
      if (streams.length > 0) {
        this.loadStream(streams[0].id);
      }
    }
  },

  renderStreamsGrid() {
    const grid = document.getElementById("streams-browse-list");
    if (!grid) return;

    grid.innerHTML = "";
    const streams = DB.getStreams();
    const users = DB.getUsers();

    streams.forEach(s => {
      const host = users.find(u => u.username === s.host) || DB.getCurrentUser();
      const card = document.createElement("div");
      card.className = "card card--compact stream-card animate-scale-in";
      
      // Random mock thumbnail base gradients
      const grad = s.canvasMode === "matrix" ? "linear-gradient(135deg, #022002, #050512)" : "linear-gradient(135deg, #200220, #050512)";

      card.innerHTML = `
        <div class="stream-card__thumb" style="background: ${grad}; display:flex; align-items:center; justify-center; text-align:center;">
          <div style="font-size: 2.2rem; width:100%; text-shadow:0 0 10px rgba(0,240,255,0.3);">🔴</div>
          <span class="absolute live-badge text-xs" style="top: 8px; left: 8px; padding: 2px 6px;">LIVE</span>
          <span class="absolute text-xs" style="bottom:8px; right:8px; padding:2px 6px; background:rgba(0,0,0,0.6); border-radius:4px; color:white;">👁️ ${s.viewers}</span>
        </div>
        <h4 class="text-xs font-bold text-primary truncate" style="margin-top:4px;">${s.title}</h4>
        <p class="text-xs text-muted" style="margin-top:2px;">@${s.host}</p>
      `;

      card.addEventListener("click", () => {
        this.loadStream(s.id);
      });

      grid.appendChild(card);
    });
  },

  loadStream(streamId) {
    this.disconnectStream(false);
    this.activeStreamId = streamId;

    const streams = DB.getStreams();
    const s = streams.find(st => st.id === streamId);
    if (!s) return;

    const host = DB.getUsers().find(u => u.username === s.host) || DB.getCurrentUser();

    // Set UI Details
    const avImg = document.getElementById("stream-host-avatar").querySelector("img");
    if (avImg) avImg.src = host.avatar;
    document.getElementById("stream-host-name").textContent = `@${host.username}`;
    document.getElementById("stream-title").textContent = s.title;
    document.getElementById("stream-viewers-count").textContent = `👁️ ${s.viewers}`;
    document.getElementById("stream-badge-status").textContent = "LIVE";

    // Hide pre-broadcast overlay
    document.getElementById("stream-broadcast-setup").classList.add("hidden");

    // Initialize Canvas visual animations loop
    this.initCanvasVisuals(s.canvasMode);

    // Render direct messages list inside chat
    this.renderStreamChat(s);

    // Trigger periodic fake comments inside chat
    this.startFakeStreamChatLoop(s);

    App.showToast(`Neural link mapped with @${host.username}'s stream!`, "success");
  },

  disconnectStream(showSetup = true) {
    this.activeStreamId = null;
    this.isBroadcasting = false;
    
    // Stop loops
    if (this.canvasAnimationId) cancelAnimationFrame(this.canvasAnimationId);
    if (this.chatTimer) clearInterval(this.chatTimer);

    // Show setup box
    const setup = document.getElementById("stream-broadcast-setup");
    if (setup) {
      if (showSetup) {
        setup.classList.remove("hidden");
      } else {
        setup.classList.add("hidden");
      }
    }

    // Reset Canvas
    const canvas = document.getElementById("stream-canvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  },

  startMyBroadcast() {
    const input = document.getElementById("input-stream-title");
    const val = input.value.trim() || "MY NEURAL BROADCAST GRID";
    
    this.disconnectStream(false);
    this.isBroadcasting = true;

    // Set host UI
    const me = DB.getCurrentUser();
    const avImg = document.getElementById("stream-host-avatar").querySelector("img");
    if (avImg) avImg.src = me.avatar;
    document.getElementById("stream-host-name").textContent = `@${me.username}`;
    document.getElementById("stream-title").textContent = val;
    document.getElementById("stream-viewers-count").textContent = `👁️ 1`;
    document.getElementById("stream-badge-status").textContent = "BROADCASTING";

    // Hide overlay
    document.getElementById("stream-broadcast-setup").classList.add("hidden");

    // Start rainbow visualizer
    this.initCanvasVisuals("rainbow");

    // Clear chat listing
    const chatBox = document.getElementById("stream-chat-messages");
    if (chatBox) chatBox.innerHTML = `<div class="text-xs text-accent text-center" style="padding:10px;">Broadcast channel active. Syncing streams.</div>`;

    // Start fake fans comments loop
    this.startFakeStreamChatLoop({ comments: [] });

    App.showToast("Your broadcast is now live on LAKSH CONNECT grid!", "success");
  },

  initCanvasVisuals(mode) {
    const canvas = document.getElementById("stream-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    
    // Set internal size
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;

    let frame = 0;

    const draw = () => {
      frame++;
      ctx.fillStyle = "rgba(5, 5, 18, 0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (mode === "matrix") {
        // Falling matrix text code
        ctx.fillStyle = "rgba(57, 255, 20, 0.5)";
        ctx.font = "11px monospace";
        for (let i = 0; i < canvas.width; i += 16) {
          const y = (Math.sin(frame * 0.05 + i) + 1) * 0.5 * canvas.height;
          ctx.fillText(Math.random() > 0.5 ? "1" : "0", i, y);
        }
      } else if (mode === "waveform") {
        // Pulsing audio waves
        ctx.strokeStyle = "rgba(0, 240, 255, 0.8)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x++) {
          const y = canvas.height / 2 + Math.sin(x * 0.03 + frame * 0.1) * 40 * Math.sin(frame * 0.01);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 45, 123, 0.4)";
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x++) {
          const y = canvas.height / 2 + Math.cos(x * 0.02 + frame * 0.08) * 30;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else if (mode === "rainbow") {
        // Generative cyber particles
        ctx.fillStyle = `hsl(${frame % 360}, 80%, 60%)`;
        for (let i = 0; i < 6; i++) {
          const x = (Math.sin(frame * 0.01 + i) + 1) * 0.5 * canvas.width;
          const y = (Math.cos(frame * 0.015 + i) + 1) * 0.5 * canvas.height;
          ctx.beginPath();
          ctx.arc(x, y, 6 + i, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      this.canvasAnimationId = requestAnimationFrame(draw);
    };

    // Kill past loop
    if (this.canvasAnimationId) cancelAnimationFrame(this.canvasAnimationId);
    draw();
  },

  renderStreamChat(stream) {
    const container = document.getElementById("stream-chat-messages");
    if (!container) return;

    container.innerHTML = "";
    stream.comments.forEach(c => {
      const msg = document.createElement("div");
      msg.className = "text-xs animate-fade-in";
      msg.innerHTML = `<span class="font-bold text-accent" style="color:var(--theme-accent);">@${c.username}</span>: <span class="text-primary">${c.text}</span>`;
      container.appendChild(msg);
    });

    container.scrollTop = container.scrollHeight;
  },

  handleSendStreamChat() {
    const input = document.getElementById("stream-chat-input");
    const val = input.value.trim();
    if (!val) return;

    const me = DB.getCurrentUser();
    const container = document.getElementById("stream-chat-messages");
    if (container) {
      const msg = document.createElement("div");
      msg.className = "text-xs animate-fade-in";
      msg.innerHTML = `<span class="font-bold text-accent" style="color:var(--neon-pink);">@${me.username}</span>: <span class="text-primary">${val}</span>`;
      container.appendChild(msg);
      container.scrollTop = container.scrollHeight;
    }

    input.value = "";

    // Trigger reaction
    this.spawnReaction("✨");
  },

  spawnReaction(emoji) {
    const box = document.getElementById("stream-reactions-canvas");
    if (!box) return;

    const spawn = document.createElement("div");
    spawn.className = "floating-emoji";
    spawn.textContent = emoji;
    
    // Random offset left
    spawn.style.left = `${Math.floor(Math.random() * 40)}px`;
    box.appendChild(spawn);

    // Clean up
    setTimeout(() => {
      spawn.remove();
    }, 1800);
  },

  startFakeStreamChatLoop(stream) {
    if (this.chatTimer) clearInterval(this.chatTimer);

    const fakes = [
      "Drop that bass drop DJ!",
      "Coding matrix vibe is heavy today.",
      "Vibe aligned. Synchronizing neural loops.",
      "Loving the laser patterns on this feed!",
      "Grid is running beautifully.",
      "Wait, is this being broadcasted directly from Sector 7?",
      "Absolutely fire set! 🔥",
      "Securing direct neural links right now."
    ];

    const users = ["netrunner_k", "cyber_dj", "aurora_grid", "alex_cyber", "neomancer", "glass_sharder"];

    this.chatTimer = setInterval(() => {
      const u = users[Math.floor(Math.random() * users.length)];
      if (u === DB.getCurrentUsername()) return; // don't repeat self

      const t = fakes[Math.floor(Math.random() * fakes.length)];
      const container = document.getElementById("stream-chat-messages");
      
      if (container) {
        const msg = document.createElement("div");
        msg.className = "text-xs animate-fade-in";
        msg.innerHTML = `<span class="font-bold text-accent">@${u}</span>: <span class="text-primary">${t}</span>`;
        container.appendChild(msg);
        container.scrollTop = container.scrollHeight;
      }

      // Random float reaction spawns
      const reactEmojis = ["🔥", "❤️", "👏", "⚡"];
      this.spawnReaction(reactEmojis[Math.floor(Math.random() * reactEmojis.length)]);

    }, 3800); // Send new chat bubble every 3.8 seconds
  }
};

window.addEventListener("DOMContentLoaded", () => {
  StreamingModule.init();
});
window.StreamingModule = StreamingModule;
