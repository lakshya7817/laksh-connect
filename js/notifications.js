// Notifications Module handles logs listing, clearing items, and real-time alert pushes
const NotificationsModule = {
  activeFilter: "all",
  simulationInterval: null,

  init() {
    this.bindEvents();
    this.startSimulatedPushes();
  },

  bindEvents() {
    // Clear all
    document.getElementById("notifs-clear-all")?.addEventListener("click", () => {
      DB.save("notifications", []);
      this.render();
      App.updateBadges();
      App.showToast("All neural grid logs wiped cleanly.", "info");
    });

    // Filters
    const tabs = document.getElementById("notif-filter-tabs");
    if (tabs) {
      tabs.querySelectorAll(".tab-item").forEach(item => {
        item.addEventListener("click", (e) => {
          tabs.querySelectorAll(".tab-item").forEach(t => t.classList.remove("active"));
          e.target.classList.add("active");
          this.activeFilter = e.target.getAttribute("data-filter");
          this.render();
        });
      });
    }
  },

  render() {
    const list = document.getElementById("notif-list-container");
    const emptyState = document.getElementById("empty-notif-state");
    if (!list) return;

    let notifs = DB.getNotifications();
    const users = DB.getUsers();

    // Mark all read when visiting
    if (App.activePage === "notifications") {
      notifs.forEach(n => n.unread = false);
      DB.save("notifications", notifs);
      setTimeout(() => App.updateBadges(), 100);
    }

    // Apply filters
    if (this.activeFilter === "mentions") {
      notifs = notifs.filter(n => n.type === "comment");
    } else if (this.activeFilter === "requests") {
      notifs = notifs.filter(n => n.type === "follow");
    }

    list.innerHTML = "";

    if (notifs.length === 0) {
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (emptyState) emptyState.classList.add("hidden");

    notifs.forEach(n => {
      const user = users.find(u => u.username === n.username) || DB.getCurrentUser();
      const el = document.createElement("div");
      el.className = `notification-item ${n.unread ? 'notification-item--unread' : ''} animate-fade-in`;

      let icon = "⚡";
      if (n.type === "like") icon = "❤️";
      if (n.type === "comment") icon = "💬";
      if (n.type === "follow") icon = "📡";

      el.innerHTML = `
        <div class="avatar avatar--md neon-border" style="cursor:pointer;" onclick="App.navigate('profile'); ProfileModule.render('${n.username}')">
          <img src="${user.avatar}" alt="${user.fullname}">
        </div>
        <div style="flex:1;">
          <p class="text-sm text-primary">
            <span class="font-bold text-accent" style="cursor:pointer;" onclick="App.navigate('profile'); ProfileModule.render('${n.username}')">${user.fullname}</span> 
            ${n.text}
          </p>
          <span class="text-xs text-muted" style="margin-top:4px; display:inline-block;">${n.timestamp}</span>
        </div>
        <div style="font-size: 1.2rem;">${icon}</div>
      `;
      list.appendChild(el);
    });
  },

  startSimulatedPushes() {
    // Clear any active pushes
    if (this.simulationInterval) clearInterval(this.simulationInterval);

    this.simulationInterval = setInterval(() => {
      const randomUsers = DB.getUsers().filter(u => u.username !== DB.getCurrentUsername());
      if (randomUsers.length === 0) return;

      const randomUser = randomUsers[Math.floor(Math.random() * randomUsers.length)];
      const templates = [
        { type: "like", text: "liked your direct system connection link.", icon: "❤️" },
        { type: "comment", text: "commented: 'Wow, this visual interface is absolutely gorgeous!'", icon: "💬" },
        { type: "follow", text: "subscribed to your neural grid shards.", icon: "📡" }
      ];

      const chosen = templates[Math.floor(Math.random() * templates.length)];
      
      const newNotif = {
        id: `notif_${Date.now()}`,
        type: chosen.type,
        username: randomUser.username,
        text: chosen.text,
        timestamp: "Just now",
        unread: true
      };

      const activeNotifs = DB.getNotifications();
      activeNotifs.unshift(newNotif);
      DB.save("notifications", activeNotifs);

      // Alert Toast & Badge
      App.showToast(`New connection alert: @${randomUser.username} ${chosen.type}d.`, "info");
      App.updateBadges();

      // Refresh page in real time if open
      if (App.activePage === "notifications") {
        this.render();
      }
    }, 28000); // Trigger every 28 seconds
  }
};

window.addEventListener("DOMContentLoaded", () => {
  NotificationsModule.init();
});
window.NotificationsModule = NotificationsModule;
