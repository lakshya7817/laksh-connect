// Feed Module handles Stories, Composer, Likes, Comments, and Post rendering
const FeedModule = {
  selectedMediaUrl: null,
  activeStoryTimer: null,
  activeStoryIndex: 0,
  stories: [],

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Post composer file upload simulations
    document.getElementById("composer-photo")?.addEventListener("click", () => this.simulateMediaAttach("photo"));
    document.getElementById("composer-video")?.addEventListener("click", () => this.simulateMediaAttach("video"));
    document.getElementById("composer-voice")?.addEventListener("click", () => this.simulateMediaAttach("voice"));
    document.getElementById("composer-media-remove")?.addEventListener("click", () => this.removeAttachedMedia());

    // Submit composer
    document.getElementById("composer-submit")?.addEventListener("click", () => this.handleComposerSubmit());

    // Modal composers
    document.getElementById("modal-attach-image")?.addEventListener("click", () => this.simulateMediaAttach("photo", true));
    document.getElementById("modal-media-remove")?.addEventListener("click", () => this.removeAttachedMedia(true));
    document.getElementById("modal-attach-event")?.addEventListener("click", () => {
      document.getElementById("modal-event-fields")?.classList.toggle("hidden");
    });
    document.getElementById("modal-post-submit")?.addEventListener("click", () => this.handleComposerSubmit(true));

    // Story viewer tap bindings
    document.getElementById("story-viewer-tap-left")?.addEventListener("click", () => this.changeStory(-1));
    document.getElementById("story-viewer-tap-right")?.addEventListener("click", () => this.changeStory(1));
    document.getElementById("btn-story-viewer-close")?.addEventListener("click", () => this.closeStoryViewer());
  },

  render() {
    this.renderStories();
    this.renderPosts();
  },

  renderStories() {
    const row = document.getElementById("stories-row");
    if (!row) return;

    this.stories = DB.getStories();
    const users = DB.getUsers();

    row.innerHTML = "";

    // Insert "My Story" composer option first
    const myProfile = DB.getCurrentUser();
    const myStoryEl = document.createElement("div");
    myStoryEl.className = "story-item";
    myStoryEl.innerHTML = `
      <div class="story-ring story-ring--watched" style="border: 2px dashed var(--theme-accent); padding:2px;">
        <div class="avatar avatar--md">
          <img src="${myProfile.avatar}" alt="My avatar">
          <div class="flex items-center justify-center font-bold text-xs" style="position:absolute; bottom:0; right:0; background:var(--theme-accent); border-radius:50%; width:16px; height:16px; color:black; border:2px solid var(--bg-primary);">+</div>
        </div>
      </div>
      <span class="story-item__name text-muted">My Shard</span>
    `;
    myStoryEl.addEventListener("click", () => {
      const text = prompt("Broadcast a story snippet to the grid:");
      if (text) {
        const newStory = {
          id: `story_${Date.now()}`,
          username: myProfile.username,
          mediaUrl: "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=600&auto=format&fit=crop&q=80",
          text,
          watched: false,
          timestamp: "Just now"
        };
        const activeStories = DB.getStories();
        activeStories.unshift(newStory);
        DB.save("stories", activeStories);
        this.renderStories();
        App.showToast("Story snippet loaded onto the neural grid!", "success");
      }
    });
    row.appendChild(myStoryEl);

    // Render other users' stories
    this.stories.forEach((story, idx) => {
      const host = users.find(u => u.username === story.username) || myProfile;
      const storyEl = document.createElement("div");
      storyEl.className = "story-item";
      storyEl.innerHTML = `
        <div class="story-ring ${story.watched ? 'story-ring--watched' : 'story-ring--unwatched animate-neon-pulse'}">
          <div class="avatar avatar--md">
            <img src="${host.avatar}" alt="${host.fullname}">
          </div>
        </div>
        <span class="story-item__name">${host.fullname.split(' ')[0]}</span>
      `;
      storyEl.addEventListener("click", () => {
        this.openStoryViewer(idx);
      });
      row.appendChild(storyEl);
    });
  },

  openStoryViewer(idx) {
    this.activeStoryIndex = idx;
    const modal = document.getElementById("modal-story-viewer");
    if (!modal) return;

    modal.classList.add("active");
    this.renderActiveStory();
  },

  renderActiveStory() {
    const story = this.stories[this.activeStoryIndex];
    if (!story) {
      this.closeStoryViewer();
      return;
    }

    const host = DB.getUsers().find(u => u.username === story.username);
    const avatar = document.getElementById("story-viewer-host-avatar").querySelector("img");
    const name = document.getElementById("story-viewer-host-name");
    const time = document.getElementById("story-viewer-timestamp");
    const img = document.getElementById("story-viewer-image");
    const txt = document.getElementById("story-viewer-text");

    if (avatar) avatar.src = host.avatar;
    if (name) name.textContent = host.fullname;
    if (time) time.textContent = story.timestamp;
    if (img) img.src = story.mediaUrl;
    
    if (txt) {
      txt.textContent = story.text || "";
      if (story.text) {
        txt.classList.remove("hidden");
      } else {
        txt.classList.add("hidden");
      }
    }

    // Set watching state to true
    story.watched = true;
    DB.save("stories", this.stories);
    this.renderStories(); // refresh feed list

    // Reset progress indicator
    const prog = document.getElementById("story-progress-indicator-bar");
    if (prog) {
      prog.innerHTML = "";
      // Create progress fillings for each story
      this.stories.forEach((s, idx) => {
        const item = document.createElement("div");
        item.style.flex = "1";
        item.style.height = "100%";
        item.style.background = idx < this.activeStoryIndex ? "var(--theme-accent)" : "rgba(255,255,255,0.2)";
        item.style.borderRadius = "2px";
        item.style.position = "relative";
        item.style.overflow = "hidden";

        if (idx === this.activeStoryIndex) {
          const fill = document.createElement("div");
          fill.style.height = "100%";
          fill.style.width = "0%";
          fill.style.background = "var(--theme-accent)";
          fill.style.animation = "storyProgress 4s linear forwards";
          item.appendChild(fill);
        }
        prog.appendChild(item);
      });
    }

    // Auto-advance
    clearTimeout(this.activeStoryTimer);
    this.activeStoryTimer = setTimeout(() => {
      this.changeStory(1);
    }, 4000);
  },

  changeStory(dir) {
    this.activeStoryIndex += dir;
    if (this.activeStoryIndex >= this.stories.length || this.activeStoryIndex < 0) {
      this.closeStoryViewer();
    } else {
      this.renderActiveStory();
    }
  },

  closeStoryViewer() {
    clearTimeout(this.activeStoryTimer);
    const modal = document.getElementById("modal-story-viewer");
    if (modal) modal.classList.remove("active");
  },

  simulateMediaAttach(type, isModal = false) {
    const assets = {
      photo: [
        "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80"
      ],
      video: [
        "https://images.unsplash.com/photo-1536240478700-b869070f9279?w=600&auto=format&fit=crop&q=80"
      ],
      voice: [
        "https://images.unsplash.com/photo-1610116306796-6ebd7a482b85?w=600&auto=format&fit=crop&q=80"
      ]
    };

    const urls = assets[type];
    const chosen = urls[Math.floor(Math.random() * urls.length)];
    this.selectedMediaUrl = chosen;
    this.selectedMediaType = type;

    const previewContainer = document.getElementById(isModal ? "modal-media-preview-box" : "composer-media-preview");
    if (previewContainer) {
      previewContainer.classList.remove("hidden");
      const img = previewContainer.querySelector("img");
      if (img) img.src = chosen;
      App.showToast(`Simulated grid file linked: ${type.toUpperCase()}`, "info");
    }
  },

  removeAttachedMedia(isModal = false) {
    this.selectedMediaUrl = null;
    this.selectedMediaType = null;
    const previewContainer = document.getElementById(isModal ? "modal-media-preview-box" : "composer-media-preview");
    if (previewContainer) previewContainer.classList.add("hidden");
  },

  handleComposerSubmit(isModal = false) {
    const textInput = document.getElementById(isModal ? "modal-post-textarea" : "composer-input");
    const val = textInput.value.trim();

    if (!val && !this.selectedMediaUrl) {
      App.showToast("Cannot broadcast an empty shard payload.", "error");
      return;
    }

    const currentPosts = DB.getPosts();
    const myProfile = DB.getCurrentUser();

    // Support Event creation details
    let textPayload = val;
    if (isModal) {
      const eTitle = document.getElementById("event-title").value.trim();
      const eTime = document.getElementById("event-time").value;
      if (eTitle && eTime) {
        textPayload = `📅 EVENT: ${eTitle} \n⏰ TIME: ${new Date(eTime).toLocaleString()}\n\n${val}`;
      }
    }

    const newPost = {
      id: `post_${Date.now()}`,
      username: myProfile.username,
      text: textPayload,
      mediaType: this.selectedMediaUrl ? this.selectedMediaType : "none",
      mediaUrl: this.selectedMediaUrl || "",
      likes: 0,
      likedByMe: false,
      timestamp: "Just now",
      comments: []
    };

    currentPosts.unshift(newPost);
    DB.save("posts", currentPosts);

    // Clear composer inputs
    textInput.value = "";
    this.removeAttachedMedia(isModal);
    if (isModal) {
      document.getElementById("event-title").value = "";
      document.getElementById("event-time").value = "";
      document.getElementById("modal-event-fields").classList.add("hidden");
      App.toggleModal("modal-create-post", false);
    }

    // Refresh count
    myProfile.postsCount = (myProfile.postsCount || 0) + 1;
    DB.updateUser(myProfile);

    // Refresh view
    this.renderPosts();
    App.showToast("Constructed shard successfully synced to grid!", "success");
  },

  renderPosts() {
    const container = document.getElementById("posts-container");
    if (!container) return;

    const posts = DB.getPosts();
    const users = DB.getUsers();
    const myUser = DB.getCurrentUser();

    container.innerHTML = "";

    posts.forEach(post => {
      const author = users.find(u => u.username === post.username) || myUser;
      const card = document.createElement("article");
      card.className = "card card--glass flex flex-col gap-md animate-slide-up";
      
      let mediaHtml = "";
      if (post.mediaType === "photo") {
        mediaHtml = `<div style="border-radius: var(--radius-md); overflow:hidden; border:1px solid var(--border-color); max-height: 380px;">
                      <img src="${post.mediaUrl}" style="width: 100%; height: 100%; object-fit: cover;">
                     </div>`;
      } else if (post.mediaType === "video") {
        mediaHtml = `<div style="position:relative; aspect-ratio: 16/9; border-radius: var(--radius-md); overflow:hidden; border:1px solid var(--border-color); background:black;">
                      <video src="${post.mediaUrl}" style="width:100%; height:100%; object-fit:cover;" autoplay muted loop></video>
                      <span class="absolute live-badge text-xs" style="bottom: 12px; left: 12px; padding: 2px 6px;">SHARD PLAY</span>
                     </div>`;
      } else if (post.mediaType === "voice") {
        mediaHtml = `<div class="card card--compact flex items-center gap-md" style="background: rgba(0,240,255,0.05); border-color: rgba(0,240,255,0.2);">
                      <button class="btn btn--icon btn--sm btn--primary" style="width:32px; height:32px;">▶️</button>
                      <div class="flex-1" style="height:24px; background: repeating-linear-gradient(90deg, var(--theme-accent) 0px, var(--theme-accent) 2px, transparent 2px, transparent 8px); opacity:0.8; border-radius: 4px;"></div>
                      <span class="text-xs text-accent">0:14</span>
                     </div>`;
      }

      // Render Comment lists
      let commentsHtml = "";
      if (post.comments && post.comments.length > 0) {
        commentsHtml = `<div class="flex flex-col gap-sm" style="border-top:1px solid var(--border-color); padding-top:12px; margin-top: 6px;">`;
        post.comments.forEach(c => {
          const cUser = users.find(u => u.username === c.username) || myUser;
          commentsHtml += `
            <div class="flex gap-sm items-start text-sm">
              <div class="avatar avatar--sm" style="width:24px; height:24px;">
                <img src="${cUser.avatar}" alt="${cUser.fullname}">
              </div>
              <div class="flex-1" style="background: rgba(255,255,255,0.02); padding: 6px 12px; border-radius: var(--radius-md);">
                <span class="font-bold text-accent" style="cursor:pointer;" onclick="App.navigate('profile'); ProfileModule.render('${c.username}')">${cUser.fullname}</span>
                <p style="color:var(--text-primary); font-size:0.8rem; margin-top:2px;">${c.text}</p>
              </div>
            </div>
          `;
        });
        commentsHtml += `</div>`;
      }

      card.innerHTML = `
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-md" style="cursor:pointer;" onclick="App.navigate('profile'); ProfileModule.render('${post.username}')">
            <div class="avatar avatar--md neon-border">
              <img src="${author.avatar}" alt="${author.fullname}">
            </div>
            <div>
              <h4 class="text-primary text-sm font-bold" style="letter-spacing: normal;">${author.fullname}</h4>
              <p class="text-xs text-muted">@${author.username} • ${post.timestamp}</p>
            </div>
          </div>
          <button class="btn btn--icon btn--ghost" style="font-size:1.2rem;">•••</button>
        </div>

        <p class="text-primary text-sm" style="white-space: pre-wrap; line-height: 1.6;">${post.text}</p>
        
        ${mediaHtml}

        <div class="flex justify-between items-center" style="margin-top: 4px; padding-top: 4px;">
          <button class="btn btn--ghost btn--sm flex items-center gap-xs btn-like ${post.likedByMe ? 'text-pink' : ''}">
            ${post.likedByMe ? '❤️' : '🤍'} <span>${post.likes}</span>
          </button>
          <button class="btn btn--ghost btn--sm flex items-center gap-xs btn-comment">
            💬 <span>${post.comments ? post.comments.length : 0}</span>
          </button>
          <button class="btn btn--ghost btn--sm btn-share" title="Share Shard">🔗</button>
          <button class="btn btn--ghost btn--sm btn-bookmark" title="Save Shard">🔖</button>
        </div>

        ${commentsHtml}

        <!-- Quick Comment Composer Box -->
        <div class="flex gap-sm items-center" style="margin-top: 4px;">
          <input type="text" class="form-input text-xs input-quick-comment" placeholder="Transmit a reply response..." style="padding: 8px 12px; border-radius: var(--radius-xl);">
          <button class="btn btn--primary btn--sm btn-comment-send" style="padding: 8px 14px; font-size: 0.75rem;">Reply</button>
        </div>
      `;

      // Event hookups
      const likeBtn = card.querySelector(".btn-like");
      likeBtn.addEventListener("click", () => this.toggleLike(post.id));

      const quickCommentInput = card.querySelector(".input-quick-comment");
      const quickCommentSend = card.querySelector(".btn-comment-send");
      
      const submitComment = () => {
        const cVal = quickCommentInput.value.trim();
        if (!cVal) return;
        this.addComment(post.id, cVal);
        quickCommentInput.value = "";
      };

      quickCommentSend.addEventListener("click", submitComment);
      quickCommentInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") submitComment();
      });

      card.querySelector(".btn-share").addEventListener("click", () => {
        App.showToast("Cryptographic shard URL copied to neural clipboard!", "success");
      });

      card.querySelector(".btn-bookmark").addEventListener("click", (e) => {
        e.target.textContent = e.target.textContent === "🔖" ? "⭐" : "🔖";
        App.showToast(e.target.textContent === "⭐" ? "Shard marked as Grid Favorite." : "Grid Favorite filter removed.", "info");
      });

      container.appendChild(card);
    });
  },

  toggleLike(postId) {
    const posts = DB.getPosts();
    const idx = posts.findIndex(p => p.id === postId);
    if (idx !== -1) {
      const p = posts[idx];
      p.likedByMe = !p.likedByMe;
      p.likes = p.likedByMe ? p.likes + 1 : p.likes - 1;
      DB.save("posts", posts);
      this.renderPosts();

      // Trigger notification if liked
      if (p.likedByMe && p.username !== DB.getCurrentUsername()) {
        const notifs = DB.getNotifications();
        const me = DB.getCurrentUser();
        notifs.unshift({
          id: `notif_${Date.now()}`,
          type: "like",
          username: me.username,
          targetId: postId,
          text: "liked your shard upload.",
          timestamp: "Just now",
          unread: true
        });
        DB.save("notifications", notifs);
        App.updateBadges();
      }
    }
  },

  addComment(postId, commentText) {
    const posts = DB.getPosts();
    const idx = posts.findIndex(p => p.id === postId);
    if (idx !== -1) {
      const p = posts[idx];
      const me = DB.getCurrentUser();
      
      p.comments.push({
        username: me.username,
        text: commentText
      });
      DB.save("posts", posts);
      this.renderPosts();

      // Trigger notification
      if (p.username !== me.username) {
        const notifs = DB.getNotifications();
        notifs.unshift({
          id: `notif_${Date.now()}`,
          type: "comment",
          username: me.username,
          targetId: postId,
          text: `commented: '${commentText}'`,
          timestamp: "Just now",
          unread: true
        });
        DB.save("notifications", notifs);
        App.updateBadges();
      }
      
      App.showToast("Comment sync completed.", "success");
    }
  }
};

window.addEventListener("DOMContentLoaded", () => {
  FeedModule.init();
});
window.FeedModule = FeedModule;
