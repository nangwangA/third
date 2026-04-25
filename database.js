const Database = {
  backupSuffix: "_backup",
  SESSION_KEY: "onepage_session",
  SESSION_EXPIRE_MS: 30 * 60 * 1000,

  readJsonWithBackup(key, fallbackText) {
    const main = localStorage.getItem(key);
    const backup = localStorage.getItem(key + this.backupSuffix);
    try { if (main) return JSON.parse(main); } catch (_) {}
    try {
      if (backup) { localStorage.setItem(key, backup); return JSON.parse(backup); }
    } catch (_) {}
    return JSON.parse(fallbackText);
  },

  writeJsonWithBackup(key, value) {
    const text = JSON.stringify(value);
    localStorage.setItem(key, text);
    localStorage.setItem(key + this.backupSuffix, text);
  },

  getArticles() {
    const initialArticles = [
      { id: crypto.randomUUID(), title: "雨后窗台与未写完的句子", category: "随笔", createdAt: "2026-04-18", author: "系统示例", content: "窗外的雨停得很慢，像一段不愿结束的独白。\n\n我把杯子挪到光更柔和的地方，看见蒸汽一点点散开，像情绪被时间温柔地摊平。" },
      { id: crypto.randomUUID(), title: "日常是一种柔软的坚持", category: "日常", createdAt: "2026-04-20", author: "系统示例", content: "并不是每一天都闪闪发光，但每一天都在悄悄累积意义。\n\n按时吃饭、慢慢走路、认真说话，这些看似普通的小事，也是在治愈自己。" },
      { id: crypto.randomUUID(), title: "把烦恼交给晚风", category: "治愈", createdAt: "2026-04-22", author: "系统示例", content: "当晚风吹过树梢，很多事都会变得没那么重。\n\n请允许自己偶尔慢下来，把心里的噪音交给夜色。" }
    ];
    let articles = this.readJsonWithBackup("onepage_articles", "null");
    if (!articles) articles = initialArticles;
    articles = articles.map(a => ({ ...a, author: a.author || "匿名用户" }));
    return articles;
  },

  saveArticles(articles) { this.writeJsonWithBackup("onepage_articles", articles); },

  getUsers() { return this.readJsonWithBackup("onepage_users", "[]"); },
  saveUsers(users) { this.writeJsonWithBackup("onepage_users", users); },

  getCurrentUser() {
    const sessionData = sessionStorage.getItem(this.SESSION_KEY);
    if (!sessionData) return "";
    try {
      const session = JSON.parse(sessionData);
      if (Date.now() > session.expireAt) { this.clearCurrentUser(); return ""; }
      return session.username || "";
    } catch (_) { return ""; }
  },

  setCurrentUser(username) {
    const session = { username, loginAt: Date.now(), expireAt: Date.now() + this.SESSION_EXPIRE_MS };
    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    localStorage.setItem("onepage_current_user", username);
    localStorage.setItem("onepage_current_user" + this.backupSuffix, username);
  },

  clearCurrentUser() {
    sessionStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem("onepage_current_user");
  },

  isSessionValid() {
    const sessionData = sessionStorage.getItem(this.SESSION_KEY);
    if (!sessionData) return false;
    try {
      const session = JSON.parse(sessionData);
      return Date.now() <= session.expireAt;
    } catch (_) { return false }
  },

  getAvatarMap() { return this.readJsonWithBackup("onepage_avatar_map", "{}"); },
  saveAvatarMap(map) { this.writeJsonWithBackup("onepage_avatar_map", map); },

  getAdmins() {
    let admins = this.readJsonWithBackup("onepage_admins", "null");
    if (!admins) {
      admins = { main: { username: "langwang", password: "jsl00000000", role: "main" }, deputies: [{ username: "moderator1", password: "moderator123", role: "deputy" }] };
      this.saveAdmins(admins);
    } else {
      admins.main = { username: "langwang", password: "jsl00000000", role: "main" };
      this.saveAdmins(admins);
    }
    return admins;
  },
  saveAdmins(admins) { this.writeJsonWithBackup("onepage_admins", admins); },

  getAdminApplications() { return this.readJsonWithBackup("onepage_admin_applications", "[]"); },
  saveAdminApplications(apps) { this.writeJsonWithBackup("onepage_admin_applications", apps); },

  getProfileMeta() { return this.readJsonWithBackup("onepage_profile_meta", "{}"); },
  saveProfileMeta(meta) { this.writeJsonWithBackup("onepage_profile_meta", meta); },

  getComments(articleId) { return this.readJsonWithBackup(`onepage_comments_${articleId}`, "[]"); },
  saveComments(articleId, comments) { this.writeJsonWithBackup(`onepage_comments_${articleId}`, comments); },

  getDraft() { return this.readJsonWithBackup("onepage_draft", "null"); },
  saveDraft(draft) { this.writeJsonWithBackup("onepage_draft", draft); },

  isAdmin(username) {
    const admins = this.getAdmins();
    if (admins.main.username === username) return true;
    if (admins.deputies && admins.deputies.some(d => d.username === username)) return true;
    return false;
  },

  refreshAll() {
    return {
      articles: this.getArticles(),
      users: this.getUsers(),
      currentUser: this.getCurrentUser(),
      avatarMap: this.getAvatarMap(),
      admins: this.getAdmins(),
      adminApplications: this.getAdminApplications(),
      profileMeta: this.getProfileMeta()
    };
  },

  onStorageChange(callback) {
    window.addEventListener("storage", (e) => {
      if (e.key && e.key.startsWith("onepage_") && !e.key.includes("_backup")) callback(e.key);
    });
  }
};
