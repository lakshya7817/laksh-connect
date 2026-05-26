// Explore Module handles Hashtags search, AI suggestions cards, and Pinterest masonry grids
const ExploreModule = {
  activeFilter: "all",
  searchQuery: "",

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Search input
    document.getElementById("explore-search")?.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.renderGrid();
    });

    // Explore tabs filtering
    const tabs = document.getElementById("explore-tabs");
    if (tabs) {
      tabs.querySelectorAll(".tab-item").forEach(item => {
        item.addEventListener("click", (e) => {
          tabs.querySelectorAll(".tab-item").forEach(t => t.classList.remove("active"));
          e.target.classList.add("active");
          
          this.activeFilter = e.target.getAttribute("data-filter");
          this.renderGrid();
        });
      });
    }
  },

  render() {
    this.renderTrending();
    this.renderSuggestions();
    this.renderGrid();
  },

  renderTrending() {
    const container = document.getElementById("trending-topics");
    if (!container) return;

    const topics = [
      { tag: "#CyberAesthetics", count: "12.4K links" },
      { tag: "#NetrunnersTonight", count: "8.9K links" },
      { tag: "#LAKSHCONNECT", count: "24.5K links" },
      { tag: "#AIArtSynthetics", count: "5.2K links" },
      { tag: "#WaveFormBass", count: "15.1K links" }
    ];

    container.innerHTML = "";

    topics.forEach(t => {
      const chip = document.createElement("button");
      chip.className = "chip chip--trending animate-fade-in";
      chip.style.cursor = "pointer";
      chip.innerHTML = `${t.tag} <span style="font-size:0.65rem; opacity:0.8; margin-left:6px;">${t.count.split(' ')[0]}</span>`;
      chip.addEventListener("click", () => {
        const input = document.getElementById("explore-search");
        if (input) {
          input.value = t.tag;
          this.searchQuery = t.tag.toLowerCase();
          this.renderGrid();
        }
      });
      container.appendChild(chip);
    });
  },

  renderSuggestions() {
    const container = document.getElementById("ai-matches-row");
    if (!container) return;

    const users = DB.getUsers().filter(u => u.username !== DB.getCurrentUsername());
    container.innerHTML = "";

    users.forEach((user, idx) => {
      // Calculate a funny random match compatibility
      const compatibility = [98, 94, 88, 85, 79][idx] || 75;

      const card = document.createElement("div");
      card.className = "card card--glass card--neon flex flex-col items-center justify-between text-center animate-scale-in";
      card.style.minWidth = "170px";
      card.style.padding = "16px";

      card.innerHTML = `
        <div class="avatar avatar--lg neon-border" style="margin-bottom:10px;">
          <img src="${user.avatar}" alt="${user.fullname}">
        </div>
        <h4 class="text-sm font-bold text-primary truncate" style="max-width:140px; margin-bottom:2px;">${user.fullname}</h4>
        <span class="text-xs text-accent" style="font-weight:700; margin-bottom:8px;">${compatibility}% Neural Match</span>
        <div class="flex gap-xs" style="width:100%; margin-top:8px;">
          <button class="btn btn--secondary btn--sm btn-view-profile" style="flex:1; padding:6px; font-size:0.75rem;">View</button>
          <button class="btn btn--primary btn--sm btn-add-link" style="flex:1; padding:6px; font-size:0.75rem;">📡 Add</button>
        </div>
      `;

      card.querySelector(".btn-view-profile").addEventListener("click", () => {
        App.navigate("profile");
        if (window.ProfileModule) window.ProfileModule.render(user.username);
      });

      const addBtn = card.querySelector(".btn-add-link");
      addBtn.addEventListener("click", (e) => {
        const isAdded = e.target.textContent.includes("Subscribed");
        if (!isAdded) {
          e.target.textContent = "✓ Link";
          e.target.className = "btn btn--secondary btn--sm btn-add-link";
          App.showToast(`Neural compatibility handshake completed with @${user.username}`, "success");
        } else {
          e.target.textContent = "📡 Add";
          e.target.className = "btn btn--primary btn--sm btn-add-link";
          App.showToast("Handshake links released.", "info");
        }
      });

      container.appendChild(card);
    });
  },

  renderGrid() {
    const grid = document.getElementById("explore-grid");
    if (!grid) return;

    grid.innerHTML = "";

    const posts = DB.getPosts();
    const users = DB.getUsers();

    // Filter items based on searchQuery & activeFilter
    let filteredPosts = posts;

    if (this.searchQuery) {
      filteredPosts = posts.filter(p => {
        const textMatch = p.text.toLowerCase().includes(this.searchQuery);
        const nameMatch = p.username.toLowerCase().includes(this.searchQuery);
        const tagMatch = p.text.toLowerCase().includes(`#${this.searchQuery}`);
        return textMatch || nameMatch || tagMatch;
      });
    }

    if (this.activeFilter === "media") {
      filteredPosts = filteredPosts.filter(p => p.mediaType !== "none");
    } else if (this.activeFilter === "people") {
      // If people, render users profiles cards in the grid instead of posts!
      const activeUsers = users.filter(u => u.username !== DB.getCurrentUsername());
      
      activeUsers.forEach(u => {
        const card = document.createElement("div");
        card.className = "masonry-item card card--glass flex flex-col items-center text-center animate-scale-in";
        card.innerHTML = `
          <div class="avatar avatar--xl neon-border" style="margin-bottom:12px;">
            <img src="${u.avatar}" alt="${u.fullname}">
          </div>
          <h4 class="text-sm font-bold text-primary">${u.fullname}</h4>
          <p class="text-xs text-accent" style="margin-top:2px;">@${u.username}</p>
          <p class="text-xs text-muted" style="margin-top:8px; line-height:1.4;">${u.bio}</p>
          <button class="btn btn--primary btn--sm w-full btn-explore-view" style="margin-top:14px;">Direct Link</button>
        `;
        card.querySelector(".btn-explore-view").addEventListener("click", () => {
          App.navigate("profile");
          if (window.ProfileModule) window.ProfileModule.render(u.username);
        });
        grid.appendChild(card);
      });
      return;
    } else if (this.activeFilter === "events") {
      // Mock events shards
      grid.innerHTML = `
        <div class="masonry-item card card--glass flex flex-col gap-sm animate-scale-in">
          <span class="chip chip--neon text-xs" style="width:fit-content;">NEON SYNTH</span>
          <h4 class="neon-text" style="font-size:1rem; margin-top:4px;">Metacity CyberDJ Launch</h4>
          <p class="text-xs text-muted">📅 Friday • 21:00 UTC</p>
          <button class="btn btn--primary btn--sm w-full" style="margin-top:12px;" onclick="App.showToast('RSVP Confirm','success')">RSVP Confirm</button>
        </div>
      `;
      return;
    }

    if (filteredPosts.length === 0) {
      grid.innerHTML = `<div class="text-center text-muted" style="grid-column: 1/-1; padding: 40px; width: 100%;">No shards matching your query could be mapped on the grid.</div>`;
      return;
    }

    // Render Posts inside Pinterest Masonry Grid cards
    filteredPosts.forEach(post => {
      const author = users.find(u => u.username === post.username) || DB.getCurrentUser();
      const card = document.createElement("div");
      card.className = "masonry-item card card--glass flex flex-col gap-sm animate-scale-in";
      
      let imgHtml = "";
      if (post.mediaType === "photo") {
        imgHtml = `<img src="${post.mediaUrl}" style="width: 100%; border-radius: var(--radius-md); margin-top: 4px; border:1px solid var(--border-color);">`;
      }

      card.innerHTML = `
        <div class="flex gap-sm items-center" style="cursor:pointer;" onclick="App.navigate('profile'); ProfileModule.render('${post.username}')">
          <div class="avatar avatar--sm">
            <img src="${author.avatar}" alt="${author.fullname}">
          </div>
          <span class="text-xs font-bold text-accent">@${post.username}</span>
        </div>
        <p class="text-xs text-primary" style="margin-top:4px; line-height:1.4; max-height:100px; overflow:hidden;">${post.text}</p>
        ${imgHtml}
        <div class="flex justify-between items-center" style="margin-top:6px; border-top:1px solid var(--border-color); padding-top:8px;">
          <span class="text-xs text-muted">❤️ ${post.likes}</span>
          <button class="btn btn--ghost btn--icon" style="width:24px; height:24px; font-size:0.85rem;" onclick="App.navigate('feed')">💬</button>
        </div>
      `;
      grid.appendChild(card);
    });
  }
};

window.addEventListener("DOMContentLoaded", () => {
  ExploreModule.init();
});
window.ExploreModule = ExploreModule;
