const Store = require('electron-store');

const store = new Store({
  name: 'boss-helper-settings',
  defaults: {
    // 聊天设置
    aiRole: '你是有经验的求职者，你会用口语化的表达（如"行"、"呃"）和语气词（如"啊"、"吗"）使对话自然。你回复对方很肯定且言简意赅，不会发送段落和长句子。',
    autoReply: false,
    greetingsList: [
      { id: '1', content: '' }
    ],

    // 高级设置
    useAutoSendResume: false,
    useAutoSendImageResume: false,
    imageResumes: [],
    clickDelay: 130,
    recruiterActivityStatus: ['不限'],
    excludeHeadhunters: false,
    communicationMode: 'new-only',
    communicationIncludeKeywords: '',

    // 过滤条件
    includeKeywords: '',
    locationKeywords: '',

    // 激活
    activationStatus: false,
    activationDate: '',
    cardKey: '',
  }
});

module.exports = store;
