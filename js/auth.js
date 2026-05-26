// Auth Module handles User Login, Signup and Social Auth
const AuthModule = {
  isSignupMode: false,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    // Switch between Login and Signup modes
    const toggleLink = document.getElementById("auth-toggle-link");
    const toggleText = document.getElementById("auth-toggle-text");
    const loginForm = document.getElementById("auth-login-form");
    const signupForm = document.getElementById("auth-signup-form");

    if (toggleLink) {
      toggleLink.addEventListener("click", (e) => {
        e.preventDefault();
        this.isSignupMode = !this.isSignupMode;

        if (this.isSignupMode) {
          loginForm.classList.add("hidden");
          signupForm.classList.remove("hidden");
          toggleText.textContent = "Already have an account? ";
          toggleLink.textContent = "Sign In";
        } else {
          loginForm.classList.remove("hidden");
          signupForm.classList.add("hidden");
          toggleText.textContent = "Don't have an account? ";
          toggleLink.textContent = "Create One";
        }
      });
    }

    // Bind Forms
    loginForm?.addEventListener("submit", (e) => this.handleLogin(e));
    signupForm?.addEventListener("submit", (e) => this.handleSignup(e));

    // Bind Social Login Actions
    document.getElementById("btn-auth-gmail")?.addEventListener("click", () => this.handleGmailAuth());
    document.getElementById("btn-auth-mobile")?.addEventListener("click", () => this.handleMobileAuth());
  },

  handleLogin(e) {
    e.preventDefault();
    const userOrEmail = document.getElementById("login-user").value.trim();
    const pass = document.getElementById("login-pass").value;

    const users = DB.getUsers();
    // In mock: match either username or email, any password >= 4 chars works!
    const foundUser = users.find(u => u.username === userOrEmail || u.email === userOrEmail);

    if (!foundUser) {
      App.showToast("Connection rejected: Identifier not found.", "error");
      return;
    }

    if (pass.length < 4) {
      App.showToast("Connection rejected: Cryptokey invalid length.", "error");
      return;
    }

    // Success login
    this.loginSession(foundUser.username);
  },

  handleSignup(e) {
    e.preventDefault();
    const fullname = document.getElementById("signup-name").value.trim();
    const username = document.getElementById("signup-username").value.trim().toLowerCase();
    const email = document.getElementById("signup-email").value.trim();
    const phone = document.getElementById("signup-phone").value.trim();
    const pass = document.getElementById("signup-pass").value;

    if (username.length < 3) {
      App.showToast("Username must be at least 3 characters.", "error");
      return;
    }

    const users = DB.getUsers();
    if (users.some(u => u.username === username)) {
      App.showToast("Grid error: Username address already registered.", "error");
      return;
    }

    // Create profile
    const newUser = {
      username,
      fullname,
      email,
      phone: phone || null,
      avatar: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${username}`,
      banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
      bio: "Newly initialized connection on LAKSH CONNECT.",
      location: "Neo-Earth Sector",
      website: "",
      accentColor: "#00f0ff",
      postsCount: 0,
      followersCount: 0,
      followingCount: 0,
      isMe: true
    };

    users.push(newUser);
    DB.save("users", users);

    App.showToast(`Initial identity ${username.toUpperCase()} constructed!`, "success");
    this.loginSession(username);
  },

  handleGmailAuth() {
    App.showToast("Establishing secure link with Google Neural API...", "info");
    setTimeout(() => {
      // Mock Gmail authentication
      const username = "google_hacker";
      const users = DB.getUsers();
      let foundUser = users.find(u => u.username === username);
      
      if (!foundUser) {
        foundUser = {
          username,
          fullname: "OAuth Connection",
          email: "hacker@gmail.com",
          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
          banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
          bio: "Linked via secure Gmail credential layer.",
          location: "Google Shard Node",
          website: "google.com",
          accentColor: "#ff6b35",
          postsCount: 0,
          followersCount: 50,
          followingCount: 50,
          isMe: true
        };
        users.push(foundUser);
        DB.save("users", users);
      }
      
      this.loginSession(username);
    }, 1500);
  },

  handleMobileAuth() {
    const num = prompt("Enter active grid transmission line (mobile number):", "+91 ");
    if (!num) return;
    
    App.showToast(`Transmitting OTP burst payload to ${num}...`, "info");
    setTimeout(() => {
      const code = prompt("Enter 4-digit neural verification decrypt-key:");
      if (code === "1234" || code) {
        // Mock successful login
        const username = `wire_${Math.floor(Math.random() * 900) + 100}`;
        const users = DB.getUsers();
        const newUser = {
          username,
          fullname: `Signal Link ${username}`,
          email: `${username}@neoconnect.io`,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
          banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
          bio: "Authenticated via mobile network link.",
          location: "Mobile Link Tower",
          website: "",
          accentColor: "#39ff14",
          postsCount: 0,
          followersCount: 1,
          followingCount: 10,
          isMe: true
        };
        users.push(newUser);
        DB.save("users", users);
        this.loginSession(username);
      } else {
        App.showToast("Decryption code failed. Broadcast terminated.", "error");
      }
    }, 1200);
  },

  loginSession(username) {
    DB.save("current_user", username);
    App.showToast("Secure connection established. Syncing profile...", "success");
    
    // Setup composer avatar and layout configs
    App.checkAuth();
    
    const user = DB.getCurrentUser();
    App.applyAccentColor(user.accentColor || "#00f0ff");
    
    setTimeout(() => {
      App.navigate("feed");
    }, 1000);
  }
};

window.addEventListener("DOMContentLoaded", () => {
  AuthModule.init();
});
