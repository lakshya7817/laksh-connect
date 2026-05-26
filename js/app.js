// App Shell Initializer & Router
const App = {
  activePage: "feed",
  
  init() {
    // Theme setup
    this.initTheme();
    
    // Auth guard check
    this.checkAuth();

    // Nav Bindings
    this.bindNavigation();
    
    // Global Header Actions
    this.bindHeaderActions();

    // Set initial badges
    this.updateBadges();

    // Listen to sizing changes
    window.addEventListener("resize", () => this.handleResize());
    this.handleResize();
    
    console.log("LAKSH CONNECT initialized.");
  },

  checkAuth() {
    const user = DB.getCurrentUsername();
    if (!user) {
      this.navigate("auth");
    } else {
      // Set me avatars
      const me = DB.getCurrentUser();
      const meAvatars = [
        document.getElementById("composer-user-avatar"),
        document.getElementById("modal-user-avatar")
      ];
      meAvatars.forEach(container => {
        if (container) {
          const img = container.querySelector("img") || document.createElement("img");
          img.src = me.avatar;
          img.alt = me.fullname;
          if (!container.contains(img)) container.appendChild(img);
        }
      });
      
      // Update modal user name
      const mName = document.getElementById("modal-user-name");
      if (mName) mName.textContent = me.fullname;
    }
  },

  navigate(pageId) {
    if (pageId === "auth") {
      document.getElementById("app-top-bar")?.classList.add("hidden");
      document.getElementById("app-bottom-nav")?.classList.add("hidden");
      document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
      document.getElementById("page-auth")?.classList.add("active");
      this.activePage = "auth";
      return;
    }

    document.getElementById("app-top-bar")?.classList.remove("hidden");
    document.getElementById("app-bottom-nav")?.classList.remove("hidden");

    // Hide all pages, show target
    document.querySelectorAll(".page").forEach(p => {
      p.classList.remove("active");
    });
    
    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) {
      targetPage.classList.add("active");
      targetPage.classList.add("animate-fade-in");
      this.activePage = pageId;
    }

    // Update bottom nav bar
    document.querySelectorAll(".bottom-nav .nav-item").forEach(item => {
      item.classList.remove("active");
      if (item.getAttribute("data-page") === pageId) {
        item.classList.add("active");
      }
    });

    // Run page specific loaders
    this.triggerPageLoad(pageId);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  triggerPageLoad(pageId) {
    if (pageId === "feed" && window.FeedModule) FeedModule.render();
    if (pageId === "explore" && window.ExploreModule) ExploreModule.render();
    if (pageId === "messages" && window.MessagingModule) MessagingModule.render();
    if (pageId === "profile" && window.ProfileModule) {
      ProfileModule.render(DB.getCurrentUsername());
    }
    if (pageId === "notifications" && window.NotificationsModule) NotificationsModule.render();
    if (pageId === "streaming" && window.StreamingModule) StreamingModule.render();
  },

  bindNavigation() {
    // Bottom nav switching
    document.querySelectorAll(".bottom-nav .nav-item").forEach(item => {
      const page = item.getAttribute("data-page");
      if (page) {
        item.addEventListener("click", () => {
          this.navigate(page);
        });
      }
    });

    // Modal Trigger
    const modalTrigger = document.getElementById("nav-item-composer-trigger");
    if (modalTrigger) {
      modalTrigger.addEventListener("click", () => {
        this.toggleModal("modal-create-post", true);
      });
    }

    // Modal closes
    document.getElementById("modal-create-post-close")?.addEventListener("click", () => {
      this.toggleModal("modal-create-post", false);
    });
  },

  bindHeaderActions() {
    // Theme switcher
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const html = document.documentElement;
        const current = html.getAttribute("data-theme") || "dark";
        const next = current === "dark" ? "light" : "dark";
        html.setAttribute("data-theme", next);
        themeBtn.textContent = next === "dark" ? "🌙" : "☀️";
        localStorage.setItem("laksh_connect_theme", next);
        this.showToast(`Neural interface set to ${next.toUpperCase()} mode`, "info");
      });
    }

    // Notification bell navigation
    document.getElementById("btn-header-notifs")?.addEventListener("click", () => {
      this.navigate("notifications");
    });

    // Header Stream button navigation
    document.getElementById("btn-header-stream")?.addEventListener("click", () => {
      this.navigate("streaming");
    });
  },

  initTheme() {
    const savedTheme = localStorage.getItem("laksh_connect_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) {
      themeBtn.textContent = savedTheme === "dark" ? "🌙" : "☀️";
    }

    // Load custom accent if any
    const user = DB.getCurrentUser();
    if (user && user.accentColor) {
      this.applyAccentColor(user.accentColor);
    }
  },

  applyAccentColor(hex) {
    document.documentElement.style.setProperty("--theme-accent", hex);
    
    // Generate semi-translucent shadows
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);
    document.documentElement.style.setProperty("--theme-accent-shadow", `rgba(${r}, ${g}, ${b}, 0.35)`);
  },

  toggleModal(modalId, show) {
    const modal = document.getElementById(modalId);
    if (modal) {
      if (show) {
        modal.classList.add("active");
      } else {
        modal.classList.remove("active");
      }
    }
  },

  showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast--${type} animate-slide-up`;
    
    let icon = "⚡";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";
    if (type === "info") icon = "📡";

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  updateBadges() {
    const notifs = DB.getNotifications();
    const unreadNotifs = notifs.filter(n => n.unread).length;
    const notifBadge = document.getElementById("header-notif-badge");
    if (notifBadge) {
      if (unreadNotifs > 0) {
        notifBadge.textContent = unreadNotifs;
        notifBadge.classList.remove("hidden");
      } else {
        notifBadge.classList.add("hidden");
      }
    }

    const chats = DB.getMessages();
    const unreadMsgs = chats.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
    const msgsBadge = document.getElementById("channels-badge");
    if (msgsBadge) {
      if (unreadMsgs > 0) {
        msgsBadge.textContent = unreadMsgs;
        msgsBadge.classList.remove("hidden");
      } else {
        msgsBadge.classList.add("hidden");
      }
    }
  },

  handleResize() {
    const width = window.innerWidth;
    const sidebar = document.getElementById("chats-sidebar");
    const viewport = document.getElementById("chat-viewport");
    
    if (width > 768) {
      if (sidebar) sidebar.style.display = "flex";
      if (viewport) viewport.style.display = "flex";
    }
  }
};

// Start the App
window.addEventListener("DOMContentLoaded", () => {
  App.init();
});
