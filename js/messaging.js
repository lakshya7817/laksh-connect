// Messaging Module handles active channels list, direct message bubble renders, and simulated AI responses
const MessagingModule = {
  activeChatId: null,
  typingTimer: null,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Send button
    document.getElementById("chat-btn-send")?.addEventListener("click", () => this.handleSendMessage());

    // Enter press send
    const input = document.getElementById("chat-input");
    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") this.handleSendMessage();
      });
    }

    // Attach button simulations
    document.getElementById("chat-btn-emoji")?.addEventListener("click", () => {
      const emojiList = ["⚡", "🔥", "😎", "👾", "❤️", "👍", "✨"];
      const em = emojiList[Math.floor(Math.random() * emojiList.length)];
      const inp = document.getElementById("chat-input");
      if (inp) inp.value += em;
    });

    document.getElementById("chat-btn-voice")?.addEventListener("click", () => {
      App.showToast("Linked audio microphone layer... Simulated audio packet recorded.", "info");
      const inp = document.getElementById("chat-input");
      if (inp) inp.value = "🎙️ Simulated voice note packet (0:08)";
    });

    // Back button (Mobile view swap)
    document.getElementById("chat-back")?.addEventListener("click", () => {
      const panel = document.getElementById("chat-viewport");
      if (panel) panel.classList.remove("active");
    });

    // Conversation Search
    document.getElementById("conversation-search")?.addEventListener("input", (e) => {
      const term = e.target.value.toLowerCase();
      document.querySelectorAll("#chats-list .conversation-item").forEach(item => {
        const name = item.querySelector("h4").textContent.toLowerCase();
        if (name.includes(term)) {
          item.classList.remove("hidden");
        } else {
          item.classList.add("hidden");
        }
      });
    });
  },

  render() {
    this.renderConversationList();
    this.renderActiveChat();
  },

  renderConversationList() {
    const list = document.getElementById("chats-list");
    if (!list) return;

    const chats = DB.getMessages();
    const users = DB.getUsers();

    list.innerHTML = "";

    if (chats.length === 0) {
      list.innerHTML = `<div class="text-center text-muted" style="padding:20px;">No channels found.</div>`;
      return;
    }

    chats.forEach(chat => {
      const user = users.find(u => u.username === chat.withUser);
      if (!user) return;

      const lastMsg = chat.messages[chat.messages.length - 1];
      const previewText = lastMsg ? lastMsg.text : "No messages.";
      const time = lastMsg ? lastMsg.time : "";

      const el = document.createElement("div");
      el.className = `conversation-item ${chat.id === this.activeChatId ? 'active' : ''}`;
      
      let badgeHtml = "";
      if (chat.unreadCount && chat.unreadCount > 0) {
        badgeHtml = `<span class="badge badge--dot" style="position:relative; top:0; right:0; margin-left: auto;"></span>`;
      }

      el.innerHTML = `
        <div class="avatar avatar--md neon-border">
          <img src="${user.avatar}" alt="${user.fullname}">
          <div class="avatar__status avatar__status--online"></div>
        </div>
        <div style="flex:1; overflow:hidden;">
          <div class="flex justify-between items-center">
            <h4 class="text-sm font-bold text-primary" style="margin:0;">${user.fullname}</h4>
            <span class="text-xs text-muted">${time}</span>
          </div>
          <p class="text-xs text-secondary truncate" style="margin-top:2px;">${previewText}</p>
        </div>
        ${badgeHtml}
      `;

      el.addEventListener("click", () => {
        this.openChat(chat.id);
      });

      list.appendChild(el);
    });
  },

  openChat(chatId) {
    this.activeChatId = chatId;
    
    // Clear unread
    const chats = DB.getMessages();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.unreadCount = 0;
      DB.save("messages", chats);
    }
    
    App.updateBadges();

    // Mobile view viewport toggle
    const width = window.innerWidth;
    if (width <= 768) {
      const panel = document.getElementById("chat-viewport");
      if (panel) panel.classList.add("active");
      const back = document.getElementById("chat-back");
      if (back) back.style.display = "block";
    }

    this.render();
  },

  renderActiveChat() {
    const container = document.getElementById("active-chat-container");
    const emptyState = document.getElementById("empty-chat-state");

    if (!this.activeChatId) {
      if (container) container.classList.add("hidden");
      if (emptyState) emptyState.classList.remove("hidden");
      return;
    }

    if (container) container.classList.remove("hidden");
    if (emptyState) emptyState.classList.add("hidden");

    const chats = DB.getMessages();
    const chat = chats.find(c => c.id === this.activeChatId);
    if (!chat) return;

    const user = DB.getUsers().find(u => u.username === chat.withUser);
    
    // Set headers
    const avImg = document.getElementById("chat-header-avatar").querySelector("img");
    if (avImg) avImg.src = user.avatar;
    document.getElementById("chat-header-name").textContent = user.fullname;
    
    // Render bubbles
    const history = document.getElementById("chat-history");
    if (!history) return;

    history.innerHTML = "";

    chat.messages.forEach(msg => {
      const bubble = document.createElement("div");
      bubble.className = `message-bubble ${msg.sender === DB.getCurrentUsername() ? 'message-bubble--sent' : 'message-bubble--received'}`;
      
      let voiceHtml = "";
      if (msg.text.includes("🎙️")) {
        voiceHtml = `
          <div class="flex items-center gap-sm" style="margin-top:6px; opacity:0.8;">
            <span>🔊</span>
            <div style="width: 80px; height: 16px; background: repeating-linear-gradient(90deg, white 0px, white 2px, transparent 2px, transparent 6px); border-radius:2px;"></div>
          </div>
        `;
      }

      bubble.innerHTML = `
        <p class="text-sm" style="margin: 0; line-height: 1.5;">${msg.text}</p>
        ${voiceHtml}
        <div class="message-bubble__time">${msg.time}</div>
      `;
      history.appendChild(bubble);
    });

    // Auto scroll bottom
    history.scrollTop = history.scrollHeight;
  },

  handleSendMessage() {
    const input = document.getElementById("chat-input");
    const val = input.value.trim();
    if (!val || !this.activeChatId) return;

    const chats = DB.getMessages();
    const chat = chats.find(c => c.id === this.activeChatId);
    if (!chat) return;

    const newMsg = {
      sender: DB.getCurrentUsername(),
      text: val,
      time: "Just now"
    };

    chat.messages.push(newMsg);
    DB.save("messages", chats);
    input.value = "";

    this.render();
    this.renderConversationList();

    // Trigger simulated chatbot replies
    this.triggerSimulatedReply(chat);
  },

  triggerSimulatedReply(chat) {
    const typingRow = document.getElementById("chat-typing-row");
    
    // Trigger typing indicator with minor delay
    setTimeout(() => {
      if (this.activeChatId !== chat.id) return;
      if (typingRow) typingRow.classList.remove("hidden");
      
      const history = document.getElementById("chat-history");
      if (history) history.scrollTop = history.scrollHeight;

      // Trigger actual text packet return
      setTimeout(() => {
        if (typingRow) typingRow.classList.add("hidden");

        const replies = [
          "System ping received. Waveform aligned. Let's sync-cache up tonight!",
          "Exploit resolved. Direct network channels are running at maximum capacity.",
          "Neural signals are perfectly balanced. Have you seen the cyber-glass visual sharder I uploaded?",
          "Fascinating thoughts. Logging these vectors into my local database cores.",
          "Initializing synthwave bass drop! Drop by my sector stream immediately!"
        ];
        
        const autoReply = {
          sender: chat.withUser,
          text: replies[Math.floor(Math.random() * replies.length)],
          time: "Just now"
        };

        chat.messages.push(autoReply);
        DB.save("messages", DB.getMessages());
        
        // play alert sound simulation (vibration/toast)
        if (this.activeChatId === chat.id) {
          this.render();
        } else {
          chat.unreadCount = (chat.unreadCount || 0) + 1;
          DB.save("messages", DB.getMessages());
          App.updateBadges();
          App.showToast(`New message transmission from @${chat.withUser}`, "info");
        }
        
        this.renderConversationList();

      }, 2000);

    }, 500);
  }
};

window.addEventListener("DOMContentLoaded", () => {
  MessagingModule.init();
});
window.MessagingModule = MessagingModule;
