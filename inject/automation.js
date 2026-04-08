// BOSS海投助手 - 自动化核心引擎 (Electron版)
// 从 Boss_helper.js 提取，去除UI代码，使用 electronBridge 通信

(function () {
  if (window.__bossHelperReady) return;
  window.__bossHelperReady = true;

  const bridge = window.electronBridge;

  const CONFIG = {
    BASIC_INTERVAL: 1000,
    OPERATION_INTERVAL: 1200,
    DELAYS: {
      SHORT: 30,
      MEDIUM_SHORT: 200,
    },
    STORAGE_KEYS: {
      PROCESSED_HRS: "processedHRs",
      SENT_GREETINGS_HRS: "sentGreetingsHRs",
      SENT_RESUME_HRS: "sentResumeHRs",
      SENT_IMAGE_RESUME_HRS: "sentImageResumeHRs",
      AI_REPLY_COUNT: "aiReplyCount",
      LAST_AI_DATE: "lastAiDate",
    },
    STORAGE_LIMITS: {
      PROCESSED_HRS: 500,
      SENT_GREETINGS_HRS: 500,
      SENT_RESUME_HRS: 300,
      SENT_IMAGE_RESUME_HRS: 300,
    },
    API: {
      TIMEOUT: 10000,
      BASE_URL: 'https://jasun.xyz/api',
    },
    PERFORMANCE: {
      DOM_CACHE_MAX_AGE: 5000,
    }
  };

  // ==================== Utility Functions ====================

  const getStoredJSON = (key, defaultValue) => {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  };

  // ==================== State ====================

  const state = {
    isRunning: false,
    currentIndex: 0,
    includeKeywords: [],
    locationKeywords: [],
    jobList: [],

    hrInteractions: {
      processedHRs: new Set(getStoredJSON("processedHRs", [])),
      sentGreetingsHRs: new Set(getStoredJSON("sentGreetingsHRs", [])),
      sentResumeHRs: new Set(getStoredJSON("sentResumeHRs", [])),
      sentImageResumeHRs: new Set(getStoredJSON("sentImageResumeHRs", [])),
    },

    ai: {
      replyCount: getStoredJSON("aiReplyCount", 0),
      lastAiDate: localStorage.getItem("lastAiDate") || "",
      useAiReply: true,
    },

    activation: {
      isActivated: localStorage.getItem("activationStatus") === "true",
      activationCode: localStorage.getItem("activationCode") || "",
      cardKey: localStorage.getItem("cardKey") || "",
      activatedAt: localStorage.getItem("activationDate") || "",
    },

    comments: {
      currentCompanyName: "",
      commentsList: [],
      isLoading: false,
      isCommentMode: false,
    },
  };

  // Settings - loaded from control panel via IPC
  const settings = {
    useAutoSendResume: getStoredJSON("useAutoSendResume", false),
    actionDelays: {
      click: parseInt(localStorage.getItem("clickDelay") || "130"),
    },
    ai: {
      role: localStorage.getItem("aiRole") ||
        "你是有经验的求职者，你会用口语化的表达（如\"行\"、\"呃\"）和语气词（如\"啊\"、\"吗\"）使对话自然。你回复对方很肯定且言简意赅，不会发送段落和长句子。",
    },
    autoReply: getStoredJSON("autoReply", false),
    useAutoSendImageResume: getStoredJSON("useAutoSendImageResume", false),
    imageResumeData: localStorage.getItem("imageResumeData") || null,
    communicationMode: localStorage.getItem("communicationMode") || "new-only",
    communicationIncludeKeywords: localStorage.getItem("communicationIncludeKeywords") || "",
    recruiterActivityStatus: getStoredJSON("recruiterActivityStatus", ["不限"]),
    excludeHeadhunters: getStoredJSON("excludeHeadhunters", false),
    imageResumes: getStoredJSON("imageResumes", []),
    greetingsList: getStoredJSON("greetingsList", []),
  };

  // ==================== Storage Manager ====================

  class StorageManager {
    static setItem(key, value) {
      try {
        localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
        return true;
      } catch (error) {
        Core.log(`设置存储项 ${key} 失败: ${error.message}`);
        return false;
      }
    }

    static getItem(key, defaultValue = null) {
      try {
        const value = localStorage.getItem(key);
        return value !== null ? value : defaultValue;
      } catch (error) {
        return defaultValue;
      }
    }

    static addRecordWithLimit(storageKey, record, currentSet, limit) {
      try {
        if (currentSet.has(record)) return;
        let records = this.getParsedItem(storageKey, []);
        records = Array.isArray(records) ? records : [];
        if (records.length >= limit) records.shift();
        records.push(record);
        currentSet.add(record);
        this.setItem(storageKey, records);
      } catch (error) {
        console.log(`存储管理出错: ${error.message}`);
      }
    }

    static getParsedItem(storageKey, defaultValue = []) {
      try {
        const data = this.getItem(storageKey);
        return data ? JSON.parse(data) : defaultValue;
      } catch (error) {
        return defaultValue;
      }
    }

    static ensureStorageLimits() {
      const limitConfigs = [
        { key: CONFIG.STORAGE_KEYS.PROCESSED_HRS, set: state.hrInteractions.processedHRs, limit: CONFIG.STORAGE_LIMITS.PROCESSED_HRS },
        { key: CONFIG.STORAGE_KEYS.SENT_GREETINGS_HRS, set: state.hrInteractions.sentGreetingsHRs, limit: CONFIG.STORAGE_LIMITS.SENT_GREETINGS_HRS },
        { key: CONFIG.STORAGE_KEYS.SENT_RESUME_HRS, set: state.hrInteractions.sentResumeHRs, limit: CONFIG.STORAGE_LIMITS.SENT_RESUME_HRS },
        { key: CONFIG.STORAGE_KEYS.SENT_IMAGE_RESUME_HRS, set: state.hrInteractions.sentImageResumeHRs, limit: CONFIG.STORAGE_LIMITS.SENT_IMAGE_RESUME_HRS },
      ];
      limitConfigs.forEach(({ key, set, limit }) => {
        const records = this.getParsedItem(key, []);
        if (records.length > limit) {
          const trimmedRecords = records.slice(-limit);
          this.setItem(key, trimmedRecords);
          set.clear();
          trimmedRecords.forEach((record) => set.add(record));
        }
      });
    }
  }

  class StatePersistence {
    static saveState() {
      try {
        const stateMap = {
          aiReplyCount: state.ai.replyCount,
          lastAiDate: state.ai.lastAiDate,
          useAiReply: state.ai.useAiReply,
          useAutoSendResume: settings.useAutoSendResume,
          useAutoSendImageResume: settings.useAutoSendImageResume,
          imageResumeData: settings.imageResumeData,
          imageResumes: settings.imageResumes || [],
          greetingsList: settings.greetingsList || [],
          clickDelay: settings.actionDelays.click,
          includeKeywords: state.includeKeywords,
          locationKeywords: state.locationKeywords,
        };
        Object.entries(stateMap).forEach(([key, value]) => {
          StorageManager.setItem(key, value);
        });
      } catch (error) {
        Core.log(`保存状态失败: ${error.message}`);
      }
    }

    static loadState() {
      try {
        state.includeKeywords = StorageManager.getParsedItem("includeKeywords", []);
        state.locationKeywords = StorageManager.getParsedItem("locationKeywords") ||
          StorageManager.getParsedItem("excludeKeywords", []);
        const imageResumes = StorageManager.getParsedItem("imageResumes", []);
        if (Array.isArray(imageResumes)) settings.imageResumes = imageResumes;
        const greetingsList = StorageManager.getParsedItem("greetingsList", []);
        if (Array.isArray(greetingsList)) settings.greetingsList = greetingsList;
        StorageManager.ensureStorageLimits();
      } catch (error) {
        Core.log(`加载状态失败: ${error.message}`);
      }
    }
  }

  // ==================== DOM Cache ====================

  class DOMCache {
    static cache = new Map();
    static maxAge = CONFIG.PERFORMANCE.DOM_CACHE_MAX_AGE;

    static get(selector) {
      const cached = this.cache.get(selector);
      if (cached && Date.now() - cached.time < this.maxAge) return cached.element;
      const element = document.querySelector(selector);
      if (element) this.cache.set(selector, { element, time: Date.now() });
      return element;
    }

    static getAll(selector) {
      return document.querySelectorAll(selector);
    }

    static clear() {
      this.cache.clear();
    }
  }

  // ==================== HR Interaction Manager ====================

  class HRInteractionManager {
    static async handleHRInteraction(hrKey) {
      const hasResponded = await this.hasHRResponded();

      if (!state.hrInteractions.sentGreetingsHRs.has(hrKey)) {
        await this._handleFirstInteraction(hrKey);
        return;
      }

      if (!state.hrInteractions.sentResumeHRs.has(hrKey) ||
          !state.hrInteractions.sentImageResumeHRs.has(hrKey)) {
        if (hasResponded) {
          await this._handleFollowUpResponse(hrKey);
        }
        return;
      }

      await Core.aiReply();
    }

    static async _handleFirstInteraction(hrKey) {
      Core.log(`首次沟通: ${hrKey}`);
      const sentGreeting = await this.sendGreetings();

      if (sentGreeting) {
        StorageManager.addRecordWithLimit(
          CONFIG.STORAGE_KEYS.SENT_GREETINGS_HRS, hrKey,
          state.hrInteractions.sentGreetingsHRs, CONFIG.STORAGE_LIMITS.SENT_GREETINGS_HRS
        );
        await this._handleResumeSending(hrKey);
      }
    }

    static async _handleResumeSending(hrKey) {
      if (settings.useAutoSendResume && !state.hrInteractions.sentResumeHRs.has(hrKey)) {
        const sentResume = await this.sendResume();
        if (sentResume) {
          StorageManager.addRecordWithLimit(
            CONFIG.STORAGE_KEYS.SENT_RESUME_HRS, hrKey,
            state.hrInteractions.sentResumeHRs, CONFIG.STORAGE_LIMITS.SENT_RESUME_HRS
          );
        }
      }

      if (settings.useAutoSendImageResume && !state.hrInteractions.sentImageResumeHRs.has(hrKey)) {
        const sentImageResume = await this.sendImageResume();
        if (sentImageResume) {
          StorageManager.addRecordWithLimit(
            CONFIG.STORAGE_KEYS.SENT_IMAGE_RESUME_HRS, hrKey,
            state.hrInteractions.sentImageResumeHRs, CONFIG.STORAGE_LIMITS.SENT_IMAGE_RESUME_HRS
          );
        }
      }
    }

    static async _handleFollowUpResponse(hrKey) {
      if (this.hasCardMessage()) {
        const handled = await this.handleCardMessage(hrKey);
        if (handled) return;
      }

      const lastMessage = await Core.getLastFriendMessageText();
      if (lastMessage && (lastMessage.includes("简历") || lastMessage.includes("发送简历"))) {
        Core.log(`HR提到"简历"，发送简历: ${hrKey}`);

        if (settings.useAutoSendImageResume && !state.hrInteractions.sentImageResumeHRs.has(hrKey)) {
          const sentImageResume = await this.sendImageResume();
          if (sentImageResume) {
            state.hrInteractions.sentImageResumeHRs.add(hrKey);
            StatePersistence.saveState();
            Core.log(`已向 ${hrKey} 发送图片简历`);
            return;
          }
        }

        if (!state.hrInteractions.sentResumeHRs.has(hrKey)) {
          const sentResume = await this.sendResume();
          if (sentResume) {
            state.hrInteractions.sentResumeHRs.add(hrKey);
            StatePersistence.saveState();
            Core.log(`已向 ${hrKey} 发送简历`);
          }
        }
      }
    }

    static async sendCustomReply(replyText) {
      try {
        const inputBox = await Core.waitForElement("#chat-input");
        if (!inputBox) { Core.log("未找到聊天输入框"); return false; }

        inputBox.textContent = "";
        inputBox.focus();
        document.execCommand("insertText", false, replyText);
        await Core.delay(CONFIG.OPERATION_INTERVAL / 10);

        const sendButton = DOMCache.get(".btn-send");
        if (sendButton) {
          await Core.simulateClick(sendButton);
        } else {
          const enterKeyEvent = new KeyboardEvent("keydown", {
            key: "Enter", keyCode: 13, code: "Enter", which: 13, bubbles: true
          });
          inputBox.dispatchEvent(enterKeyEvent);
        }
        return true;
      } catch (error) {
        Core.log(`发送自定义回复出错: ${error.message}`);
        return false;
      }
    }

    static async hasHRResponded() {
      await Core.delay(settings.actionDelays.click);
      const chatContainer = DOMCache.get(".chat-message .im-list");
      if (!chatContainer) return false;
      const friendMessages = Array.from(chatContainer.querySelectorAll("li.message-item.item-friend"));
      return friendMessages.length > 0;
    }

    static hasCardMessage() {
      try {
        const chatContainer = DOMCache.get(".chat-message .im-list");
        if (!chatContainer) return false;
        const friendMessages = Array.from(chatContainer.querySelectorAll("li.message-item.item-friend"));
        if (friendMessages.length === 0) return false;
        const lastMessageEl = friendMessages[friendMessages.length - 1];
        return lastMessageEl.querySelector(".message-card-wrap") !== null;
      } catch (error) {
        return false;
      }
    }

    static async handleCardMessage(hrKey) {
      try {
        const chatContainer = DOMCache.get(".chat-message .im-list");
        if (!chatContainer) return false;
        const friendMessages = Array.from(chatContainer.querySelectorAll("li.message-item.item-friend"));
        if (friendMessages.length === 0) return false;

        const lastMessageEl = friendMessages[friendMessages.length - 1];
        const cardButtons = lastMessageEl.querySelectorAll(".card-btn");
        if (!cardButtons || cardButtons.length === 0) return false;

        for (const btn of cardButtons) {
          if (btn.textContent.trim() === "同意") {
            await Core.simulateClick(btn);
            await Core.delay(settings.actionDelays.click);
            return true;
          }
        }
        return false;
      } catch (error) {
        Core.log(`处理卡片消息出错: ${error.message}`);
        return false;
      }
    }

    static async sendGreetings() {
      try {
        if (!settings.greetingsList || settings.greetingsList.length === 0) return false;

        for (let i = 0; i < settings.greetingsList.length; i++) {
          const greeting = settings.greetingsList[i];
          if (!greeting.content || !greeting.content.trim()) continue;
          Core.log(`发送自我介绍：第${i + 1}条/共${settings.greetingsList.length}条`);
          await this.sendCustomReply(greeting.content);
          await Core.delay(settings.actionDelays.click);
        }
        return true;
      } catch (error) {
        Core.log(`发送自我介绍出错: ${error.message}`);
        return false;
      }
    }

    static _findMatchingResume(resumeItems, positionName) {
      try {
        const positionNameLower = positionName.toLowerCase();
        const twoCharKeywords = Core.extractTwoCharKeywords(positionNameLower);

        for (const keyword of twoCharKeywords) {
          for (const item of resumeItems) {
            const resumeNameElement = item.querySelector(".resume-name");
            if (!resumeNameElement) continue;
            const resumeName = resumeNameElement.textContent.trim().toLowerCase();
            if (resumeName.includes(keyword)) {
              Core.log(`智能匹配: "${resumeNameElement.textContent.trim()}" 依据: "${keyword}"`);
              return item;
            }
          }
        }
        return null;
      } catch (error) {
        return null;
      }
    }

    static async sendResume() {
      try {
        const resumeBtn = await Core.waitForElement(() => {
          return [...document.querySelectorAll(".toolbar-btn")].find(
            (el) => el.textContent.trim() === "发简历"
          );
        });
        if (!resumeBtn) { Core.log("未找到发简历按钮"); return false; }
        if (resumeBtn.classList.contains("unable")) { Core.log("对方未回复，您无权发送简历"); return false; }

        let positionName = Core.getPositionName();
        await Core.simulateClick(resumeBtn);
        await Core.delay(settings.actionDelays.click * 0.8);
        await Core.delay(800);

        const confirmDialog = document.querySelector(".panel-resume.sentence-popover");
        if (confirmDialog) {
          Core.log("您只有一份附件简历");
          const confirmBtn = confirmDialog.querySelector(".btn-sure-v2");
          if (!confirmBtn) return false;
          await Core.simulateClick(confirmBtn);
          return true;
        }

        const resumeList = await Core.waitForElement("ul.resume-list");
        if (!resumeList) { Core.log("未找到简历列表"); return false; }

        const resumeItems = Array.from(resumeList.querySelectorAll("li.list-item"));
        if (resumeItems.length === 0) { Core.log("未找到简历列表项"); return false; }

        let selectedResumeItem = null;
        if (positionName) {
          selectedResumeItem = this._findMatchingResume(resumeItems, positionName);
        }

        if (!selectedResumeItem) {
          selectedResumeItem = resumeItems[0];
          const resumeName = selectedResumeItem.querySelector(".resume-name").textContent.trim();
          Core.log('使用第一个简历: "' + resumeName + '"');
        }

        await Core.simulateClick(selectedResumeItem);
        await Core.delay(settings.actionDelays.click * 0.8);
        await Core.delay(500);

        const sendBtn = await Core.waitForElement("button.btn-v2.btn-sure-v2.btn-confirm");
        if (!sendBtn) { Core.log("未找到发送按钮"); return false; }
        if (sendBtn.disabled) { Core.log("发送按钮不可用"); return false; }

        await Core.simulateClick(sendBtn);
        return true;
      } catch (error) {
        Core.log(`发送简历出错: ${error.message}`);
        return false;
      }
    }

    static selectImageResume(positionName) {
      try {
        const positionNameLower = positionName.toLowerCase();
        if (settings.imageResumes.length === 1) return settings.imageResumes[0];

        const twoCharKeywords = Core.extractTwoCharKeywords(positionNameLower);
        for (const keyword of twoCharKeywords) {
          for (const resume of settings.imageResumes) {
            if (resume.path.toLowerCase().includes(keyword)) {
              Core.log(`智能匹配: "${resume.path}" 依据: "${keyword}"`);
              return resume;
            }
          }
        }
        return settings.imageResumes[0];
      } catch (error) {
        return settings.imageResumes[0] || null;
      }
    }

    static async sendImageResume() {
      try {
        if (!settings.useAutoSendImageResume || !settings.imageResumes || settings.imageResumes.length === 0) {
          return false;
        }

        let positionName = Core.getPositionName();
        const selectedResume = this.selectImageResume(positionName);
        if (!selectedResume || !selectedResume.data) {
          Core.log("没有可发送的图片简历数据");
          return false;
        }

        const imageSendBtn = await Core.waitForElement('.toolbar-btn-content.icon.btn-sendimg input[type="file"]');
        if (!imageSendBtn) { Core.log("未找到图片发送按钮"); return false; }

        const byteCharacters = atob(selectedResume.data.split(",")[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "image/jpeg" });
        const file = new File([blob], selectedResume.path, { type: "image/jpeg", lastModified: Date.now() });
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        imageSendBtn.files = dataTransfer.files;
        imageSendBtn.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      } catch (error) {
        Core.log(`发送图片出错: ${error.message}`);
        return false;
      }
    }
  }

  // ==================== Core Automation Engine ====================

  const Core = {
    CONFIG,
    messageObserver: null,
    lastProcessedMessage: null,
    processingMessage: false,
    currentMonitoredHR: null,
    domCache: {},

    getCachedElement(selector, forceRefresh = false) {
      if (forceRefresh || !this.domCache[selector]) {
        this.domCache[selector] = document.querySelector(selector);
      }
      return this.domCache[selector];
    },

    clearDomCache() {
      this.domCache = {};
    },

    // Main processing loop
    async startProcessing() {
      if (location.pathname.includes("/jobs")) await this.autoScrollJobList();

      while (state.isRunning) {
        if (location.pathname.includes("/jobs")) await this.processJobList();
        else if (location.pathname.includes("/chat")) await this.handleChatPage();
        await this.delay(CONFIG.BASIC_INTERVAL);
      }
    },

    async autoScrollJobList() {
      return new Promise((resolve) => {
        const cardSelector = "li.job-card-box";
        const maxHistory = 3;
        const waitTime = CONFIG.BASIC_INTERVAL;
        let cardCountHistory = [];
        let isStopped = false;

        const scrollStep = async () => {
          if (isStopped) return;
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
          await this.delay(waitTime);

          const cards = document.querySelectorAll(cardSelector);
          const currentCount = cards.length;
          cardCountHistory.push(currentCount);
          if (cardCountHistory.length > maxHistory) cardCountHistory.shift();

          if (cardCountHistory.length === maxHistory && new Set(cardCountHistory).size === 1) {
            this.log("当前页面岗位加载完成，开始沟通");
            resolve(cards);
            return;
          }
          scrollStep();
        };

        scrollStep();
        this.stopAutoScroll = () => { isStopped = true; resolve(null); };
      });
    },

    async processJobList() {
      const activeStatusFilter = state.activation.isActivated
        ? settings.recruiterActivityStatus : ["不限"];

      if (!state.jobList || state.jobList.length === 0) {
        const excludeHeadhunters = settings.excludeHeadhunters;
        state.jobList = Array.from(document.querySelectorAll("li.job-card-box")).filter((card) => {
          const title = card.querySelector(".job-name")?.textContent?.toLowerCase() || "";
          const addressText = (
            card.querySelector(".job-address-desc")?.textContent ||
            card.querySelector(".company-location")?.textContent ||
            card.querySelector(".job-area")?.textContent || ""
          ).toLowerCase().trim();
          const headhuntingElement = card.querySelector(".job-tag-icon");
          const altText = headhuntingElement ? headhuntingElement.alt : "";

          const includeMatch = state.includeKeywords.length === 0 ||
            state.includeKeywords.some((kw) => kw && title.includes(kw.trim()));
          const locationMatch = state.locationKeywords.length === 0 ||
            state.locationKeywords.some((kw) => kw && addressText.includes(kw.trim()));
          const excludeHeadhunterMatch = !excludeHeadhunters || !altText.includes("猎头");

          return includeMatch && locationMatch && excludeHeadhunterMatch;
        });

        if (!state.jobList.length) {
          this.log("没有符合条件的职位");
          toggleProcess();
          return;
        }
      }

      if (state.currentIndex >= state.jobList.length) {
        this.resetCycle();
        state.jobList = [];
        return;
      }

      const currentCard = state.jobList[state.currentIndex];
      currentCard.scrollIntoView({ behavior: "smooth", block: "center" });
      currentCard.click();

      await this.delay(CONFIG.OPERATION_INTERVAL * 2);

      let activeTime = "未知";
      const onlineTag = document.querySelector(".boss-online-tag");
      if (onlineTag && onlineTag.textContent.trim() === "在线") {
        activeTime = "在线";
      } else {
        const activeTimeElement = document.querySelector(".boss-active-time");
        activeTime = activeTimeElement?.textContent?.trim() || "未知";
      }

      const isActiveStatusMatch = activeStatusFilter.includes("不限") || activeStatusFilter.includes(activeTime);
      if (!isActiveStatusMatch) {
        this.log(`跳过: 招聘者状态 "${activeTime}"`);
        state.currentIndex++;
        return;
      }

      const includeLog = state.includeKeywords.length
        ? `职位名包含[${state.includeKeywords.join("、")}]` : "职位名不限";
      const locationLog = state.locationKeywords.length
        ? `工作地包含[${state.locationKeywords.join("、")}]` : "工作地不限";
      this.log(`正在沟通：${++state.currentIndex}/${state.jobList.length}，${includeLog}，${locationLog}，招聘者"${activeTime}"`);

      const chatBtn = document.querySelector("a.op-btn-chat");
      if (chatBtn) {
        const btnText = chatBtn.textContent.trim();
        if (btnText === "立即沟通") {
          chatBtn.click();
          await this.handleGreetingModal();
        }
      }
    },

    async handleGreetingModal() {
      await this.delay(CONFIG.OPERATION_INTERVAL * 4);
      const btn = [...document.querySelectorAll(".default-btn.cancel-btn")]
        .find((b) => b.textContent.trim() === "留在此页");
      if (btn) {
        btn.click();
        await this.delay(CONFIG.OPERATION_INTERVAL * 2);
      }
    },

    async handleChatPage() {
      const latestChatLi = await this.waitForElement(this.getLatestChatLi);
      if (!latestChatLi) return;

      const nameEl = latestChatLi.querySelector(".name-text");
      const companyEl = latestChatLi.querySelector(".name-box span:nth-child(2)");
      const name = (nameEl?.textContent || "未知").trim();
      const company = (companyEl?.textContent || "").trim();
      const hrKey = `${name}-${company}`.toLowerCase();

      if (this.currentMonitoredHR === hrKey && this.messageObserver) return;

      this.currentMonitoredHR = hrKey;
      this.resetMessageState();

      if (this.messageObserver) {
        this.messageObserver.disconnect();
        this.messageObserver = null;
      }

      if (settings.communicationIncludeKeywords && settings.communicationIncludeKeywords.trim()) {
        await this.simulateClick(latestChatLi.querySelector(".figure"));
        await this.delay(CONFIG.OPERATION_INTERVAL * 2);

        const positionName = this.getPositionName();
        const includeKeywords = settings.communicationIncludeKeywords
          .toLowerCase().split(/[，,]/).map((kw) => kw.trim()).filter((kw) => kw.length > 0);

        const positionNameLower = positionName.toLowerCase();
        const isMatch = includeKeywords.some((keyword) => positionNameLower.includes(keyword));

        if (!isMatch) {
          this.log(`跳过岗位，不含关键词[${includeKeywords.join(", ")}]`);
          if (settings.communicationMode === "auto") await this.scrollUserList();
          return;
        }
      }

      if (!latestChatLi.classList.contains("last-clicked")) {
        await this.simulateClick(latestChatLi.querySelector(".figure"));
        latestChatLi.classList.add("last-clicked");
        await this.delay(CONFIG.OPERATION_INTERVAL);
        await HRInteractionManager.handleHRInteraction(hrKey);
        if (settings.communicationMode === "auto") await this.scrollUserList();
      }

      await this.setupMessageObserver(hrKey);
    },

    async scrollUserList() {
      const userListContent = document.querySelector(".user-list-content");
      if (userListContent) {
        const totalHeight = userListContent.scrollHeight;
        const clientHeight = userListContent.clientHeight;
        const maxScrollTop = totalHeight - clientHeight;
        if (maxScrollTop <= 0) return;

        const scrollSteps = Math.floor(Math.random() * 3) + 3;
        for (let i = 0; i < scrollSteps; i++) {
          const randomTop = Math.floor(Math.random() * maxScrollTop);
          userListContent.scrollTo({ top: randomTop, behavior: "smooth" });
          const randomDelay = Math.floor(Math.random() * 2000) + 1000;
          await this.delay(randomDelay);
        }
        const finalPosition = Math.random() > 0.5 ? maxScrollTop : 0;
        userListContent.scrollTo({ top: finalPosition, behavior: "smooth" });
      }
    },

    resetMessageState() {
      this.lastProcessedMessage = null;
      this.processingMessage = false;
    },

    async setupMessageObserver(hrKey) {
      const chatContainer = await this.waitForElement(".chat-message .im-list");
      if (!chatContainer) return;

      this.messageObserver = new MutationObserver(async (mutations) => {
        let hasNewFriendMessage = false;
        for (const mutation of mutations) {
          if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
            hasNewFriendMessage = Array.from(mutation.addedNodes).some((node) =>
              node.classList?.contains("item-friend")
            );
            if (hasNewFriendMessage) break;
          }
        }
        if (hasNewFriendMessage) await this.handleNewMessage(hrKey);
      });

      this.messageObserver.observe(chatContainer, { childList: true, subtree: true });
    },

    async handleNewMessage(hrKey) {
      if (!state.isRunning) return;
      if (this.processingMessage) return;
      this.processingMessage = true;

      try {
        await this.delay(CONFIG.OPERATION_INTERVAL);
        const lastMessage = await this.getLastFriendMessageText();
        if (!lastMessage) return;

        const cleanedMessage = this.cleanMessage(lastMessage);
        const shouldSendResumeOnly = cleanedMessage.includes("简历");
        if (cleanedMessage === this.lastProcessedMessage) return;

        this.lastProcessedMessage = cleanedMessage;
        this.log(`已同意交换，对方: ${lastMessage}`);

        await this.delay(CONFIG.DELAYS.MEDIUM_SHORT);
        const updatedMessage = await this.getLastFriendMessageText();
        if (updatedMessage && this.cleanMessage(updatedMessage) !== cleanedMessage) {
          await this.handleNewMessage(hrKey);
          return;
        }

        const autoSendResume = settings.useAutoSendResume;
        const autoReplyEnabled = settings.autoReply;

        if (shouldSendResumeOnly && autoSendResume) {
          this.log('对方提到"简历"，正在发送简历');
          const sent = await HRInteractionManager.sendResume();
          if (sent) {
            state.hrInteractions.sentResumeHRs.add(hrKey);
            StatePersistence.saveState();
            this.log(`已向 ${hrKey} 发送简历`);
          }
        } else if (autoReplyEnabled) {
          await HRInteractionManager.handleHRInteraction(hrKey);
        }

        await this.delay(CONFIG.DELAYS.MEDIUM_SHORT);
      } catch (error) {
        this.log(`处理消息出错: ${error.message}`);
      } finally {
        this.processingMessage = false;
      }
    },

    cleanMessage(message) {
      if (!message) return "";
      let clean = message.replace(/<[^>]*>/g, "");
      clean = clean.trim().replace(/\s+/g, " ").replace(/[\u200B-\u200D\uFEFF]/g, "");
      return clean;
    },

    getLatestChatLi() {
      return document.querySelector('ul[role="group"] li[role="listitem"][class]:has(.friend-content-warp)');
    },

    getPositionName() {
      try {
        const positionNameElement =
          this.getCachedElement(".position-name", true) ||
          this.getCachedElement(".job-name", true) ||
          document.querySelector(".position-name") ||
          document.querySelector(".job-name");
        return positionNameElement ? positionNameElement.textContent.trim() : "";
      } catch (e) {
        return "";
      }
    },

    async aiReply() {
      if (!state.isRunning) return;
      try {
        if (!settings.autoReply) return false;

        const lastMessage = await this.getLastFriendMessageText();
        if (!lastMessage) return false;

        const today = new Date().toISOString().split("T")[0];
        if (state.ai.lastAiDate !== today) {
          state.ai.replyCount = 0;
          state.ai.lastAiDate = today;
          StatePersistence.saveState();
        }

        if (state.ai.replyCount >= 10) {
          this.log(`AI回复已达上限`);
          return false;
        }

        const aiReplyText = await this.requestAi(lastMessage);
        if (!aiReplyText) return false;

        this.log(`AI回复: ${aiReplyText.slice(0, 30)}...`);
        state.ai.replyCount++;
        StatePersistence.saveState();

        const inputBox = await this.waitForElement("#chat-input");
        if (!inputBox) return false;

        inputBox.textContent = "";
        inputBox.focus();
        document.execCommand("insertText", false, aiReplyText);
        await this.delay(CONFIG.OPERATION_INTERVAL / 10);

        const sendButton = DOMCache.get(".btn-send");
        if (sendButton) {
          await this.simulateClick(sendButton);
        } else {
          const enterKeyEvent = new KeyboardEvent("keydown", {
            key: "Enter", keyCode: 13, code: "Enter", which: 13, bubbles: true
          });
          inputBox.dispatchEvent(enterKeyEvent);
        }
        return true;
      } catch (error) {
        this.log(`AI回复出错: ${error.message}`);
        return false;
      }
    },

    async requestAi(message) {
      const authToken = (function () {
        const c = [
          0x73, 0x64, 0x56, 0x45, 0x44, 0x41, 0x42, 0x6a, 0x5a, 0x65, 0x49,
          0x6b, 0x77, 0x58, 0x4e, 0x42, 0x46, 0x4e, 0x42, 0x73, 0x3a, 0x43,
          0x71, 0x4d, 0x58, 0x6a, 0x71, 0x65, 0x50, 0x56, 0x43, 0x4a, 0x62,
          0x55, 0x59, 0x4a, 0x50, 0x63, 0x69, 0x70, 0x4a,
        ];
        return c.map((d) => String.fromCharCode(d)).join("");
      })();

      const apiUrl = "https://spark-api-open.xf-yun.com/v1/chat/completions";

      const requestBody = {
        model: "lite",
        messages: [
          { role: "system", content: settings.ai.role },
          { role: "user", content: message },
        ],
        temperature: 0.9,
        top_p: 0.8,
        max_tokens: 512,
      };

      try {
        const response = await bridge.fetch(apiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + authToken,
          },
          body: JSON.stringify(requestBody),
        });

        const result = await response.json();
        if (result.code !== 0) {
          throw new Error("API错误: " + result.message + "（Code: " + result.code + "）");
        }
        return result.choices[0].message.content.trim();
      } catch (error) {
        this.log(`AI请求失败: ${error.message}`);
        return null;
      }
    },

    async getLastFriendMessageText() {
      try {
        const chatContainer = DOMCache.get(".chat-message .im-list");
        if (!chatContainer) return null;
        const friendMessages = Array.from(chatContainer.querySelectorAll("li.message-item.item-friend"));
        if (friendMessages.length === 0) return null;
        const lastMessageEl = friendMessages[friendMessages.length - 1];
        const textEl = lastMessageEl.querySelector(".text span");
        return textEl?.textContent?.trim() || null;
      } catch (error) {
        return null;
      }
    },

    async simulateClick(element) {
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      const dispatchMouseEvent = (type, options = {}) => {
        const event = new MouseEvent(type, {
          bubbles: true, cancelable: true, view: document.defaultView,
          clientX: x, clientY: y, ...options,
        });
        element.dispatchEvent(event);
      };

      dispatchMouseEvent("mouseover");
      await this.delay(CONFIG.DELAYS.SHORT);
      dispatchMouseEvent("mousemove");
      await this.delay(CONFIG.DELAYS.SHORT);
      dispatchMouseEvent("mousedown", { button: 0 });
      await this.delay(CONFIG.DELAYS.SHORT);
      dispatchMouseEvent("mouseup", { button: 0 });
      await this.delay(CONFIG.DELAYS.SHORT);
      dispatchMouseEvent("click", { button: 0 });
    },

    async waitForElement(selectorOrFunction, timeout = 5000) {
      return new Promise((resolve) => {
        let element;
        if (typeof selectorOrFunction === "function") element = selectorOrFunction();
        else element = document.querySelector(selectorOrFunction);
        if (element) return resolve(element);

        const timeoutId = setTimeout(() => { observer.disconnect(); resolve(null); }, timeout);
        const observer = new MutationObserver(() => {
          if (typeof selectorOrFunction === "function") element = selectorOrFunction();
          else element = document.querySelector(selectorOrFunction);
          if (element) {
            clearTimeout(timeoutId);
            observer.disconnect();
            resolve(element);
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
      });
    },

    extractTwoCharKeywords(text) {
      const keywords = [];
      const cleanedText = text.replace(/[\s,，.。:：;；""''\[\]\(\)\{\}]/g, "");
      for (let i = 0; i < cleanedText.length - 1; i++) {
        keywords.push(cleanedText.substring(i, i + 2));
      }
      return keywords;
    },

    resetCycle() {
      toggleProcess();
      this.log("所有岗位沟通完成，恭喜您即将找到理想工作！");
      state.currentIndex = 0;
    },

    log(message) {
      const logEntry = `[${new Date().toLocaleTimeString()}] ${message}`;
      console.log('[BossHelper]', logEntry);
      if (bridge) {
        bridge.log(logEntry);
      }
    },

    async delay(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    },
  };

  // ==================== Toggle Functions ====================

  function toggleProcess() {
    state.isRunning = !state.isRunning;

    if (state.isRunning) {
      state.comments.isCommentMode = false;
      state.jobList = [];

      Core.log(`开始自动海投，时间：${new Date().toLocaleTimeString()}`);
      Core.log(`筛选条件：职位名包含【${state.includeKeywords.join("、") || "无"}】，工作地包含【${state.locationKeywords.join("、") || "无"}】`);

      bridge.sendStatus({ running: true, mode: 'jobs' });
      Core.startProcessing();
    } else {
      state.isRunning = false;
      state.currentIndex = 0;
      bridge.sendStatus({ running: false, mode: 'jobs' });
    }
  }

  function toggleChatProcess() {
    state.isRunning = !state.isRunning;

    if (state.isRunning) {
      Core.log(`开始智能聊天，时间：${new Date().toLocaleTimeString()}`);
      bridge.sendStatus({ running: true, mode: 'chat' });
      Core.startProcessing();
    } else {
      state.isRunning = false;
      if (Core.messageObserver) {
        Core.messageObserver.disconnect();
        Core.messageObserver = null;
      }
      Core.log(`停止智能聊天，时间：${new Date().toLocaleTimeString()}`);
      bridge.sendStatus({ running: false, mode: 'chat' });
    }
  }

  // ==================== Public API (called by bridge.js) ====================

  StatePersistence.loadState();

  window.__bossHelper = {
    start(config) {
      if (state.isRunning) return;

      // Update keywords from config
      if (config.includeKeywords) {
        state.includeKeywords = config.includeKeywords
          .toLowerCase().split(/[，,]/).filter((kw) => kw.trim() !== "");
      }
      if (config.locationKeywords) {
        state.locationKeywords = config.locationKeywords
          .toLowerCase().split(/[，,]/).filter((kw) => kw.trim() !== "");
      }

      // Update settings from config
      if (config.settings) {
        Object.assign(settings, config.settings);
      }

      const pageType = location.pathname.includes("/chat") ? "chat" : "jobs";
      if (pageType === "chat") {
        if (config.communicationIncludeKeywords !== undefined) {
          settings.communicationIncludeKeywords = config.communicationIncludeKeywords;
        }
        toggleChatProcess();
      } else {
        toggleProcess();
      }
    },

    stop() {
      if (!state.isRunning) return;
      const pageType = location.pathname.includes("/chat") ? "chat" : "jobs";
      if (pageType === "chat") {
        toggleChatProcess();
      } else {
        toggleProcess();
      }
    },

    updateSetting(key, value) {
      if (key === 'aiRole') settings.ai.role = value;
      else if (key === 'clickDelay') settings.actionDelays.click = parseInt(value);
      else if (key === 'greetingsList') settings.greetingsList = value;
      else if (key === 'imageResumes') settings.imageResumes = value;
      else if (key in settings) settings[key] = value;

      // Also persist to localStorage for cross-navigation persistence
      try {
        StorageManager.setItem(key, value);
      } catch (e) {}
    },

    getStatus() {
      return {
        isRunning: state.isRunning,
        currentIndex: state.currentIndex,
        jobListLength: state.jobList.length,
        pageType: location.pathname.includes("/chat") ? "chat" : "jobs",
      };
    },
  };

  // Notify panel that automation is ready
  const pageType = location.pathname.includes("/chat") ? "chat" :
                   location.pathname.includes("/jobs") ? "jobs" : "other";
  bridge.sendStatus({ ready: true, pageType });
  Core.log(`自动化引擎已加载 (${pageType === 'jobs' ? '职位页' : pageType === 'chat' ? '聊天页' : '其他页面'})`);

})();
