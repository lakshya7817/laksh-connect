// Profile Module handles User Profile rendering, bio modification, and accent colors
const ProfileModule = {
  activeTab: "posts",
  profileUsername: null,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Customize modal
    document.getElementById("btn-profile-customize")?.addEventListener("click", () => {
      App.toggleModal("modal-theme-customizer", true);
    });

    document.getElementById("modal-theme-close")?.addEventListener("click", () => {
      App.toggleModal("modal-theme-customizer", false);
    });

    // Mod accent colors pickers
    const picks = document.getElementById("theme-accents-picker");
    if (picks) {
      picks.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", (e) => {
          picks.querySelectorAll("button").forEach(b => b.style.borderColor = "transparent");
          e.target.style.borderColor = "white";
          
          const color = e.target.getAttribute("data-color");
          this.tempSelectedColor = color;
        });
      });
    }

    // Apply color config
    document.getElementById("btn-theme-apply")?.addEventListener("click", () => {
      if (this.tempSelectedColor) {
        const me = DB.getCurrentUser();
        me.accentColor = this.tempSelectedColor;
        DB.updateUser(me);
        App.applyAccentColor(this.tempSelectedColor);
        App.toggleModal("modal-theme-customizer", false);
        App.showToast("Accent configuration successfully sync-cached!", "success");
      }
    });

    // Bio editor
    document.getElementById("btn-profile-edit")?.addEventListener("click", () => {
      const me = DB.getCurrentUser();
      const newBio = prompt("Reconfigure Neural Description (Bio):", me.bio);
      if (newBio !== null) {
        me.bio = newBio;
        const newLoc = prompt("Reconfigure Location Shard:", me.location);
        if (newLoc !== null) me.location = newLoc;
        
        DB.updateUser(me);
        this.render(me.username);
        App.showToast("Profile bio updated.", "success");
      }
    });

    // Tab items binding
    const tabHeaders = document.getElementById("profile-tabs-header");
    if (tabHeaders) {
      tabHeaders.querySelectorAll(".tab-item").forEach(item => {
        item.addEventListener("click", (e) => {
          tabHeaders.querySelectorAll(".tab-item").forEach(i => i.classList.remove("active"));
          e.target.classList.add("active");
          this.activeTab = e.target.getAttribute("data-tab");
          this.renderTabContent();
        });
      });
    }
  },

  render(username) {
    this.profileUsername = username || DB.getCurrentUsername();
    const users = DB.getUsers();
    const user = users.find(u => u.username === this.profileUsername) || DB.getCurrentUser();
    
    // Set headers
    const banner = document.getElementById("user-banner").querySelector("img");
    const avatar = document.getElementById("user-avatar").querySelector("img");
    const fullname = document.getElementById("profile-fullname");
    const tag = document.getElementById("profile-tag");
    const bio = document.getElementById("profile-description");
    const loc = document.getElementById("profile-meta-loc");
    const web = document.getElementById("profile-meta-web");

    if (banner) banner.src = user.banner;
    if (avatar) avatar.src = user.avatar;
    if (fullname) fullname.textContent = user.fullname;
    if (tag) tag.textContent = `@${user.username}`;
    if (bio) bio.textContent = user.bio;
    if (loc) loc.textContent = `📍 ${user.location}`;
    if (web) {
      web.innerHTML = user.website ? `🔗 <a href="https://${user.website}" target="_blank" class="text-accent" style="text-decoration:none;">${user.website}</a>` : "";
    }

    // Set stats
    const posts = DB.getPosts().filter(p => p.username === user.username);
    document.getElementById("profile-stat-posts").textContent = posts.length;
    document.getElementById("profile-stat-followers").textContent = this.formatNumber(user.followersCount);
    document.getElementById("profile-stat-following").textContent = this.formatNumber(user.followingCount);

    // Modify action buttons depending on Me vs Someone else
    const actionsBox = document.getElementById("profile-actions-box");
    if (actionsBox) {
      if (user.username === DB.getCurrentUsername()) {
        actionsBox.innerHTML = `
          <button class="btn btn--secondary btn--sm" id="btn-profile-customize">🎨 Mod Theme</button>
          <button class="btn btn--primary btn--sm" id="btn-profile-edit">Modify Bio</button>
        `;
        // rebind because innerHTML wiped them
        this.bindEvents();
      } else {
        // Is followed state check
        let isFollowed = localStorage.getItem(`followed_${user.username}`) === "true";
        actionsBox.innerHTML = `
          <button class="btn btn--secondary btn--sm" id="btn-profile-msg">💬 Direct Channel</button>
          <button class="btn ${isFollowed ? 'btn--secondary' : 'btn--primary'} btn--sm" id="btn-profile-follow">
            ${isFollowed ? '✓ Subscribed' : '📡 Subscribe'}
          </button>
        `;

        // Bind follower actions
        document.getElementById("btn-profile-msg").addEventListener("click", () => {
          // Initialize channel list and switch
          const chats = DB.getMessages();
          let c = chats.find(ch => ch.withUser === user.username);
          if (!c) {
            c = {
              id: `chat_${user.username}`,
              withUser: user.username,
              unreadCount: 0,
              messages: []
            };
            chats.push(c);
            DB.save("messages", chats);
          }
          App.navigate("messages");
          setTimeout(() => {
            if (window.MessagingModule) window.MessagingModule.openChat(c.id);
          }, 100);
        });

        document.getElementById("btn-profile-follow").addEventListener("click", (e) => {
          isFollowed = !isFollowed;
          localStorage.setItem(`followed_${user.username}`, isFollowed ? "true" : "false");
          
          if (isFollowed) {
            e.target.textContent = "✓ Subscribed";
            e.target.className = "btn btn--secondary btn--sm";
            user.followersCount++;
            App.showToast(`Neural feed subscription established with @${user.username}`, "success");
            
            // Trigger request notification
            const notifs = DB.getNotifications();
            notifs.unshift({
              id: `notif_${Date.now()}`,
              type: "follow",
              username: DB.getCurrentUsername(),
              text: "subscribed to your neural grid shards.",
              timestamp: "Just now",
              unread: true
            });
            DB.save("notifications", notifs);
            App.updateBadges();
          } else {
            e.target.textContent = "📡 Subscribe";
            e.target.className = "btn btn--primary btn--sm";
            user.followersCount--;
            App.showToast(`Neural link terminated with @${user.username}`, "info");
          }
          DB.updateUser(user);
          document.getElementById("profile-stat-followers").textContent = this.formatNumber(user.followersCount);
        });
      }
    }

    this.renderTabContent();
  },

  renderTabContent() {
    const container = document.getElementById("profile-feed-container");
    if (!container) return;

    container.innerHTML = "";
    const posts = DB.getPosts().filter(p => p.username === this.profileUsername);
    const users = DB.getUsers();
    const myUser = DB.getCurrentUser();

    if (this.activeTab === "posts" || this.activeTab === "media") {
      const renderablePosts = this.activeTab === "media" ? posts.filter(p => p.mediaType !== "none") : posts;

      if (renderablePosts.length === 0) {
        container.innerHTML = `<div class="card text-center text-muted" style="padding: 40px;">No shards found under this filter.</div>`;
        return;
      }

      renderablePosts.forEach(post => {
        const author = users.find(u => u.username === post.username) || myUser;
        const card = document.createElement("article");
        card.className = "card card--glass flex flex-col gap-md animate-slide-up";
        
        let mediaHtml = "";
        if (post.mediaType === "photo") {
          mediaHtml = `<div style="border-radius: var(--radius-md); overflow:hidden; border:1px solid var(--border-color); max-height:300px;">
                        <img src="${post.mediaUrl}" style="width:100%; height:100%; object-fit:cover;">
                       </div>`;
        } else if (post.mediaType === "video") {
          mediaHtml = `<div style="position:relative; aspect-ratio: 16/9; border-radius: var(--radius-md); overflow:hidden; border:1px solid var(--border-color); background:black;">
                        <video src="${post.mediaUrl}" style="width:100%; height:100%; object-fit:cover;" autoplay muted loop></video>
                       </div>`;
        }

        card.innerHTML = `
          <div class="flex justify-between items-center">
            <div class="flex items-center gap-md">
              <div class="avatar avatar--sm neon-border">
                <img src="${author.avatar}" alt="${author.fullname}">
              </div>
              <div>
                <h4 class="text-primary text-sm font-bold">${author.fullname}</h4>
                <p class="text-xs text-muted">@${author.username} • ${post.timestamp}</p>
              </div>
            </div>
          </div>
          <p class="text-primary text-sm">${post.text}</p>
          ${mediaHtml}
        `;
        container.appendChild(card);
      });
    } else if (this.activeTab === "events") {
      // Generate some mock events
      container.innerHTML = `
        <div class="card card--glass flex flex-col gap-sm">
          <span class="chip chip--neon text-xs" style="width:fit-content;">NEURAL MEETING</span>
          <h4 class="neon-text" style="font-size:1.1rem; margin-top:4px;">NEON SYNTH WAVE CONCERT PART II</h4>
          <p class="text-xs text-muted">📅 Friday, June 12 • 21:00 UTC</p>
          <p class="text-sm" style="margin-top:6px;">Join us in direct neural audio shard Sector 9 for virtual bass drops and immersive visual synthesizers. Bring your local connection modules!</p>
          <div class="flex justify-between items-center" style="margin-top:12px; border-top:1px solid var(--border-color); padding-top:12px;">
            <div class="flex -space-x-2">
              <div class="avatar avatar--sm" style="width:24px; height:24px; border:2px solid var(--bg-card);"><img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&crop=face"></div>
              <div class="avatar avatar--sm" style="width:24px; height:24px; border:2px solid var(--bg-card);"><img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&crop=face"></div>
            </div>
            <button class="btn btn--primary btn--sm" onclick="App.showToast('RSVP logged on grid calendar!','success')">RSVP Confirm</button>
          </div>
        </div>
      `;
    }
  },

  formatNumber(num) {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num;
  }
};

window.addEventListener("DOMContentLoaded", () => {
  ProfileModule.init();
});
window.ProfileModule = ProfileModule;
