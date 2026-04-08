// BOSS海投助手 - 控制面板 JS

(async function () {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  let currentSettings = {};
  let isRunning = false;
  let currentMode = null; // 'jobs' or 'chat'

  // ==================== Load Settings ====================

  async function loadSettings() {
    currentSettings = await panel.getSettings();
    applySettingsToUI();
  }

  function applySettingsToUI() {
    // Keywords
    $('#include-keywords').value = currentSettings.includeKeywords || '';
    $('#location-keywords').value = currentSettings.locationKeywords || '';
    $('#communication-keywords').value = currentSettings.communicationIncludeKeywords || '';

    // Communication mode
    $$('.mode-option').forEach(el => {
      el.classList.toggle('active', el.dataset.mode === (currentSettings.communicationMode || 'new-only'));
    });

    // AI settings
    $('#ai-role').value = currentSettings.aiRole || '';
    $('#toggle-auto-reply').checked = currentSettings.autoReply || false;

    // Advanced toggles
    $('#toggle-auto-resume').checked = currentSettings.useAutoSendResume || false;
    $('#toggle-auto-image-resume').checked = currentSettings.useAutoSendImageResume || false;
    $('#toggle-exclude-headhunters').checked = currentSettings.excludeHeadhunters || false;

    // Image resume section visibility
    $('#image-resume-section').style.display = currentSettings.useAutoSendImageResume ? 'block' : 'none';

    // Recruiter activity status
    const statusList = currentSettings.recruiterActivityStatus || ['不限'];
    $$('.status-chip').forEach(el => {
      el.classList.toggle('active', statusList.includes(el.dataset.status));
    });

    // Greetings
    renderGreetingsList(currentSettings.greetingsList || []);

    // Image resumes
    renderImageResumes(currentSettings.imageResumes || []);

    // Activation
    if (currentSettings.activationStatus) {
      $('#activation-status').style.display = 'block';
      $('#activation-form').style.display = 'none';
    }
  }

  // ==================== Tab Navigation ====================

  $$('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.tab').forEach(t => t.classList.remove('active'));
      $$('.tab-content').forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      $(`#tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  // ==================== Start/Stop Controls ====================

  $('#btn-start-jobs').addEventListener('click', async () => {
    if (isRunning && currentMode === 'jobs') {
      panel.stopAutomation();
      setRunningState(false, 'jobs');
      return;
    }

    const includeKeywords = $('#include-keywords').value.trim();
    const locationKeywords = $('#location-keywords').value.trim();

    // Save keywords
    await panel.setSettings({
      includeKeywords,
      locationKeywords,
    });

    panel.startAutomation({
      includeKeywords,
      locationKeywords,
      settings: currentSettings,
    });

    setRunningState(true, 'jobs');
  });

  $('#btn-start-chat').addEventListener('click', async () => {
    if (isRunning && currentMode === 'chat') {
      panel.stopAutomation();
      setRunningState(false, 'chat');
      return;
    }

    const communicationIncludeKeywords = $('#communication-keywords').value.trim();
    const communicationMode = $('.mode-option.active')?.dataset.mode || 'new-only';

    await panel.setSettings({
      communicationIncludeKeywords,
      communicationMode,
    });

    panel.startAutomation({
      communicationIncludeKeywords,
      communicationMode,
      settings: currentSettings,
    });

    setRunningState(true, 'chat');
  });

  function setRunningState(running, mode) {
    isRunning = running;
    currentMode = mode;

    if (mode === 'jobs') {
      $('#btn-start-jobs').textContent = running ? '停止海投' : '启动海投';
      $('#btn-start-jobs').className = `btn ${running ? 'btn-danger' : 'btn-primary'}`;
    } else if (mode === 'chat') {
      $('#btn-start-chat').textContent = running ? '停止智能聊天' : '开始智能聊天';
      $('#btn-start-chat').className = `btn ${running ? 'btn-danger' : 'btn-success'}`;
    }

    $('#status-dot').className = `status-dot ${running ? 'running' : 'ready'}`;
    $('#status-text').textContent = running ? (mode === 'jobs' ? '海投运行中...' : '智能聊天运行中...') : '就绪';
  }

  // ==================== Communication Mode ====================

  $$('.mode-option').forEach(el => {
    el.addEventListener('click', () => {
      $$('.mode-option').forEach(o => o.classList.remove('active'));
      el.classList.add('active');
      panel.setSetting('communicationMode', el.dataset.mode);
    });
  });

  // ==================== Settings Auto-Save ====================

  // AI role
  let aiRoleTimer;
  $('#ai-role').addEventListener('input', (e) => {
    clearTimeout(aiRoleTimer);
    aiRoleTimer = setTimeout(() => {
      panel.setSetting('aiRole', e.target.value);
    }, 500);
  });

  // Toggles
  $('#toggle-auto-reply').addEventListener('change', (e) => {
    panel.setSetting('autoReply', e.target.checked);
  });

  $('#toggle-auto-resume').addEventListener('change', (e) => {
    panel.setSetting('useAutoSendResume', e.target.checked);
  });

  $('#toggle-auto-image-resume').addEventListener('change', (e) => {
    panel.setSetting('useAutoSendImageResume', e.target.checked);
    $('#image-resume-section').style.display = e.target.checked ? 'block' : 'none';
  });

  $('#toggle-exclude-headhunters').addEventListener('change', (e) => {
    panel.setSetting('excludeHeadhunters', e.target.checked);
  });

  // ==================== Recruiter Activity Status ====================

  $$('.status-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const status = chip.dataset.status;

      if (status === '不限') {
        // Clear all, set only 不限
        $$('.status-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
      } else {
        // Remove 不限
        $(`.status-chip[data-status="不限"]`).classList.remove('active');
        chip.classList.toggle('active');

        // If none selected, set 不限
        const activeChips = [...$$('.status-chip.active')];
        if (activeChips.length === 0) {
          $(`.status-chip[data-status="不限"]`).classList.add('active');
        }
      }

      const selected = [...$$('.status-chip.active')].map(c => c.dataset.status);
      panel.setSetting('recruiterActivityStatus', selected);
    });
  });

  // ==================== Greetings List ====================

  function renderGreetingsList(greetings) {
    const container = $('#greetings-list');
    container.innerHTML = '';

    if (!greetings || greetings.length === 0) {
      container.innerHTML = '<div style="color:var(--text-secondary);text-align:center;padding:12px;">暂无自我介绍内容</div>';
      return;
    }

    greetings.forEach((greeting, index) => {
      const item = document.createElement('div');
      item.className = 'greeting-item';
      item.innerHTML = `
        <span class="num">${index + 1}.</span>
        <input type="text" value="${escapeHtml(greeting.content)}" placeholder="输入自我介绍内容" data-id="${greeting.id}">
        <button class="btn btn-sm" style="background:#fef2f2;color:#dc2626;border:1px solid #fca5a5;" data-id="${greeting.id}">删除</button>
      `;

      // Input change
      item.querySelector('input').addEventListener('input', (e) => {
        const g = greetings.find(g => g.id === e.target.dataset.id);
        if (g) {
          g.content = e.target.value;
          panel.setSetting('greetingsList', greetings);
        }
      });

      // Delete
      item.querySelector('button').addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const updated = greetings.filter(g => g.id !== id);
        currentSettings.greetingsList = updated;
        panel.setSetting('greetingsList', updated);
        renderGreetingsList(updated);
      });

      container.appendChild(item);
    });
  }

  $('#btn-add-greeting').addEventListener('click', () => {
    const greetings = currentSettings.greetingsList || [];
    greetings.push({ id: Date.now().toString(), content: '' });
    currentSettings.greetingsList = greetings;
    panel.setSetting('greetingsList', greetings);
    renderGreetingsList(greetings);
  });

  // ==================== Image Resumes ====================

  function renderImageResumes(resumes) {
    const container = $('#image-resume-list');
    container.innerHTML = '';

    resumes.forEach((resume, index) => {
      const item = document.createElement('div');
      item.className = 'image-resume-item';
      item.innerHTML = `
        <span class="num">${index + 1}.</span>
        <span class="name">${escapeHtml(resume.path)}</span>
        <button class="btn btn-sm" style="background:#fef2f2;color:#dc2626;border:1px solid #fca5a5;padding:2px 8px;font-size:11px;" data-index="${index}">删除</button>
      `;

      item.querySelector('button').addEventListener('click', () => {
        resumes.splice(index, 1);
        currentSettings.imageResumes = resumes;
        panel.setSetting('imageResumes', resumes);
        renderImageResumes(resumes);
      });

      container.appendChild(item);
    });
  }

  $('#btn-upload-image-resume').addEventListener('click', () => {
    $('#image-resume-upload').click();
  });

  $('#image-resume-upload').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files);
    const resumes = currentSettings.imageResumes || [];

    if (resumes.length + files.length > 5) {
      alert('最多上传5个图片简历');
      return;
    }

    for (const file of files) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        resumes.push({
          path: file.name,
          data: ev.target.result,
        });
        currentSettings.imageResumes = resumes;
        panel.setSetting('imageResumes', resumes);
        renderImageResumes(resumes);
      };
      reader.readAsDataURL(file);
    }

    e.target.value = '';
  });

  // ==================== Activation ====================

  $('#btn-activate').addEventListener('click', async () => {
    const cardKey = $('#card-key-input').value.trim();
    if (!cardKey || !/^[A-Za-z0-9]{32}$/.test(cardKey)) {
      $('#activation-msg').textContent = '请输入32位有效卡密';
      $('#activation-msg').style.color = 'var(--danger)';
      return;
    }

    $('#btn-activate').disabled = true;
    $('#btn-activate').textContent = '验证中...';

    const result = await panel.verifyActivation(cardKey);

    if (result.success) {
      $('#activation-status').style.display = 'block';
      $('#activation-form').style.display = 'none';
      currentSettings.activationStatus = true;
    } else {
      $('#activation-msg').textContent = result.message || '激活失败';
      $('#activation-msg').style.color = 'var(--danger)';
    }

    $('#btn-activate').disabled = false;
    $('#btn-activate').textContent = '激活';
  });

  // ==================== Log Listener ====================

  let logInited = false;

  panel.onLog((msg) => {
    const logPanel = $('#log-panel');
    if (!logInited) {
      logPanel.innerHTML = '';
      logInited = true;
    }

    const item = document.createElement('div');
    item.className = 'log-item';
    item.textContent = msg;
    logPanel.appendChild(item);
    logPanel.scrollTop = logPanel.scrollHeight;

    // Keep max 200 entries
    while (logPanel.children.length > 200) {
      logPanel.removeChild(logPanel.firstChild);
    }
  });

  // ==================== Status Listener ====================

  panel.onStatus((status) => {
    if (status.ready) {
      $('#status-dot').className = 'status-dot ready';
      $('#status-text').textContent = `已连接 (${status.pageType === 'jobs' ? '职位页' : status.pageType === 'chat' ? '聊天页' : '其他'})`;
    }

    if (status.running !== undefined) {
      setRunningState(status.running, status.mode);
    }
  });

  // ==================== Helpers ====================

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  // ==================== Init ====================

  await loadSettings();
  $('#status-text').textContent = '已初始化，等待页面加载...';

})();
