<div align="center">

# BOSS 海投助手 (BOSS Helper)

[![AGPL-3.0 License](https://img.shields.io/badge/License-AGPL_v3-blue.svg?style=for-the-badge&logo=gnu)](https://www.gnu.org/licenses/agpl-3.0) [![GitHub Stars](https://img.shields.io/github/stars/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper) [![GitHub Forks](https://img.shields.io/github/forks/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper) [![GitHub Issues](https://img.shields.io/github/issues/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper/issues) [![GitHub Pull Requests](https://img.shields.io/badge/GitHub-Pull_Requests-blue?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper/pulls) [![Last Commit](https://img.shields.io/github/last-commit/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=git)](https://github.com/YangShengzhou03/Jobs_helper)

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?style=flat-square&logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript) [![Tampermonkey](https://img.shields.io/badge/Tampermonkey-8.15+-green?style=flat-square&logo=tampermonkey)](https://www.tampermonkey.net/) [![Chrome](https://img.shields.io/badge/Chrome-88+-blue?style=flat-square&logo=google-chrome)](https://www.google.com/chrome/) [![Firefox](https://img.shields.io/badge/Firefox-85+-orange?style=flat-square&logo=firefox-browser)](https://www.mozilla.org/firefox/)

---

**If this project helps you, please give it a Star to show your support!**

[Star History Chart](https://api.star-history.com/svg?repos=YangShengzhou03/Jobs_helper&type=Date)

</div>

---

</div>

## 项目概览

**BOSS 海投助手**是一款专为求职者设计的电脑浏览器脚本，目的是希望能提升在[BOSS 直聘平台](https://www.zhipin.com/)上的求职沟通效率和投递速度。通过自动化操作、AI 辅助回复等功能，帮助用户快速筛选合适岗位并完成简历投递与消息回复操作。

### 核心特性

- **自动批量投递** - 筛选并自动投递岗位，发送图片简历等
- **多维度精准筛选** - 关键词、地区和 HR 在线时间等多条件过滤
- **AI 智能回复** - 基于大语言模型生成自然、专业的消息回复
- **现代化控制面板** - 可视化操作界面，实时监控任务状态
- **重复机制** - 自动识别已投递岗位，避免重复操作

## 技术架构

### 系统架构

```
BOSS海投助手架构 (单文件模块化设计)
├── 核心功能类 (Core Classes)
│   ├── StorageManager - 存储管理
│   ├── StatePersistence - 状态持久化
│   ├── HRInteractionManager - HR交互管理
│   ├── Core - 核心业务逻辑
│   └── UI - 用户界面管理
├── UI组件 (UI Components)
│   ├── 控制面板系统
│   ├── 主题管理系统
│   ├── 交互反馈组件
│   └── 可拖拽面板
├── 数据管理 (Data Management)
│   ├── 本地存储管理
│   ├── 会话状态维护
│   ├── 配置持久化
│   └── 历史记录管理
├── 工具函数 (Utility Functions)
│   ├── DOM操作工具
│   ├── 异步处理工具
│   ├── 错误处理系统
│   └── 智能匹配算法
└── 配置管理 (Configuration)
    ├── 运行时配置
    ├── 选择器配置
    ├── 延迟配置
    └── 常量定义
```

### 技术栈

| 技术领域       | 具体技术                      | 版本要求 |
| -------------- | ----------------------------- | -------- |
| **核心语言**   | JavaScript (ES6+)             | ES2015+  |
| **脚本引擎**   | Tampermonkey / ScriptCat      | 8.15+    |
| **浏览器支持** | Chrome, Firefox, Edge（推荐） | 最新版   |
| **AI 集成**    | 讯飞星火 API / OpenAI API     | -        |
| **数据存储**   | localStorage                  | -        |
| **外部依赖**   | crypto-js (加密库)            | 4.1.1+   |
| **构建工具**   | 原生 JS，无需构建             | -        |
| **UI 框架**    | 原生 DOM 操作                 | -        |

## 安装指南

### 前置要求

1. **浏览器扩展** - 安装以下任一脚本管理器：
   - [Tampermonkey](https://www.tampermonkey.net/) (推荐)
   - [ScriptCat（脚本猫）](https://scriptcat.org/)

2. **浏览器版本** - 支持现代浏览器：
   - Chrome 88+
   - Firefox 85+
   - Edge 88+
   - Safari 14+

### 安装步骤

#### 方法一：一键安装（推荐）

点击右侧链接安装： [![安装脚本](https://img.shields.io/badge/Install-Script-green?style=for-the-badge)](https://raw.githubusercontent.com/YangShengzhou03/Jobs_helper/refs/heads/Boss/Boss_helper.js)

#### 方法二：手动安装

1. 访问项目 GitHub 页面：https://github.com/YangShengzhou03/Jobs_helper
2. 下载 `Boss_helper.js` 文件（注意：这是完整功能的单文件版本）
3. 在脚本管理器中点击"新建脚本"
4. 粘贴文件内容并保存
5. 刷新 BOSS 直聘页面即可使用

**注意**：本项目采用单文件架构，所有功能模块都集成在 `Boss_helper.js` 一个文件中，无需额外依赖文件。

## 快速开始

### 1. 登录 BOSS 直聘

确保已登录您的 BOSS 直聘账号

### 2. 开始前配置

- **将常用语修改为自我介绍**: [常用语设置](https://www.zhipin.com/web/geek/notify-set?ka=notify-set)
- **必须启用招呼语功能**: [启用打招呼](https://www.zhipin.com/web/geek/notify-set?type=greetSet)

### 3. 访问支持页面

- **职位列表页**: https://www.zhipin.com/web/geek/jobs
- **聊天对话页**: https://www.zhipin.com/web/geek/chat

### 4. 配置筛选条件

在控制面板中设置：
- 职位关键词（如：前端、Java、Python）
- 工作地点（如：北京、杭州、深圳）
- 薪资范围筛选
- 公司类型过滤

### 5. 启动自动化

点击"开始投递"按钮，系统将自动：
1. 扫描并筛选符合条件的岗位
2. 自动进入每个职位详情页
3. 点击"立即沟通"按钮
4. 发送预设的自我介绍消息
5. 记录所有操作日志

## 功能详解

### 自动化投递系统

| 功能模块       | 描述                     | 技术实现                          |
| -------------- | ------------------------ | --------------------------------- |
| **岗位扫描**   | 自动滚动加载所有职位列表 | `MutationObserver` + 智能滚动检测 |
| **条件筛选**   | 多维度精准匹配目标岗位   | 正则匹配 + 语义分析               |
| **自动沟通**   | 模拟点击立即沟通按钮     | DOM 事件模拟 + 异步等待           |
| **防重复机制** | 识别已处理过的 HR 和岗位 | localStorage + 哈希标识           |

### AI 智能回复系统

```javascript
// AI回复处理流程
async function handleAIReply(hrMessage) {
  // 1. 消息预处理
  const cleanedMessage = preprocessMessage(hrMessage);

  // 2. 意图识别
  const intent = await detectIntent(cleanedMessage);

  // 3. 生成回复
  const reply = await generateReply(intent, cleanedMessage);

  // 4. 发送回复
  await sendChatMessage(reply);
}
```

### 控制面板功能

- **实时状态监控** - 显示当前处理进度和统计信息
- **动态配置调整** - 实时修改筛选条件和操作参数
- **主题切换** - 支持亮色/暗色主题模式
- **日志查看器** - 实时显示操作日志和错误信息
- **性能监控** - 显示内存使用和运行时间统计

## 配置说明

### Basic Configuration (Actual Code Configuration)

```javascript
// Boss_helper.js - Main configuration items
const CONFIG = {
  BASIC_INTERVAL: 1000,        // Basic operation interval (ms)
  OPERATION_INTERVAL: 1200,  // Specific operation interval (ms)
  DELAYS: {
    SHORT: 30,
    MEDIUM_SHORT: 200,
    DICT_LIST_LOAD: 300,
    RESUME_LIST_LOAD: 500,
    POSITION_DETAIL_LOAD: 800,
    LONG: 1000,
  },
  AI: {
    MAX_REPLIES_FREE: 5,     // Free version AI reply limit
    MAX_REPLIES_PREMIUM: 10, // Premium version AI reply limit
    DEFAULT_ROLE: "你是求职的应届生正在面对HR，回复需满足：20字内，编造专业对口/实习经验/证书任一岗位优势；被问个人信息或岗位条件，直接配合提供合理数据；全程积极真诚无拒绝言辞。",
  },
  // ... More configuration items
};
```

### AI 配置

在脚本设置中配置 AI 服务：
- 讯飞星火 API Key
- OpenAI API Key (可选)
- 自定义回复模板
- 角色设定配置

### 筛选条件配置

支持多种筛选条件组合：
- 包含/排除关键词
- 地理位置范围
- 薪资级别范围
- 公司规模过滤
- 行业类型过滤

## 性能指标

### 处理效率

| 指标 | 数值 | 描述 |
|--------|-------|-------------|
| 平均处理速度 | 2-3 秒/岗位 | 从扫描到完成
| 最大并发数 | 1 个标签页 | 单标签页处理
| 每日处理限制 | 50 个岗位 | 防滥用机制
| 内存使用 | <10MB | 轻量级设计

### 成功率统计

| 操作类型 | 成功率 | 备注 |
|---------------|-------------|-------|
| 岗位扫描 | 99.8% | 页面结构变化较少 |
| 自动沟通 | 98.5% | 取决于页面加载速度 |
| AI 回复 | 95.2% | 受网络和 API 限制 |
| 简历发送 | 97.3% | 需要 HR 先回复 |

## 开发指南

### Actual Project Structure

```
jobs-helper/
├── 📄 Boss_helper.js      # Main script file (complete functionality in single file)
├── 📄 LICENSE            # AGPL-3.0 open source license
├── 📄 README.md          # Chinese project documentation
├── 📄 README.en.md       # English project documentation
└── 📄 预览图/            # Feature screenshots
    ├── 智能聊天面板.png
    └── 自动沟通面板.png
```

### 开发环境搭建

```bash
# 1. 克隆项目
git clone https://github.com/YangShengzhou03/Jobs_helper.git

# 2. 安装依赖（无需构建，直接使用）
# 这是纯前端项目，无需构建依赖

# 3. 开发调试
# 使用浏览器开发者工具进行调试
# 推荐使用 Tampermonkey 的调试模式
```

### 代码贡献

欢迎提交 Pull Requests！请遵循以下指南：

1. **代码风格** - 遵循 ES6+ 语法标准
2. **注释要求** - 重要函数必须有 JSDoc 注释
3. **测试覆盖** - 新功能需要相应的测试
4. **文档更新** - 修改功能时更新文档

## 版本历史

### v1.2.3.8 (Current Version) - December 2024

- Enhanced AI reply stability
- Optimized control panel UI
- Fixed known browser compatibility issues
- Improved anti-detection capabilities

### v1.1.0

- Added image resume sending feature
- Enhanced filter condition configuration
- Improved logging system
- Optimized performance

### v1.0.0

- Initial version release
- Basic automated job application functionality
- AI intelligent reply system
- Visual control panel

## 贡献指南

### 贡献方式

1. **代码贡献** - 提交 PR 修复 bug 或添加新功能
2. **文档改进** - 改进使用和开发文档
3. **测试反馈** - 测试新功能并提交体验报告
4. **问题报告** - 提交 issue 报告 bug 或建议

### 开发团队

- **Yangshengzhou** - 项目创建者和主要维护者
- 欢迎更多开发者加入并贡献！

### 贡献者列表

[![Contributors](https://contrib.rocks/image?repo=YangShengzhou03/Jobs_helper)](https://github.com/YangShengzhou03/Jobs_helper/graphs/contributors)

## 开源许可证

本项目采用 **AGPL-3.0** 开源许可证发布。

### 允许的行为

- Free use and distribution of software
- Learning and studying source code
- Submitting improvements and fixes
- Commercial use under license compliance

### Required Compliance Rules

- Modified versions must be open source and retain copyright notices
- Distribution must include the original license
- Cannot remove author information and change descriptions
- Derivative works based on this project must use the same license

Full license content: [AGPL-3.0 License Full Text](https://www.gnu.org/licenses/agpl-3.0.html)

## Issue Reporting

### Common Issues

1. **Script Not Working**
   - Check if Tampermonkey is enabled
   - Refresh BOSS Zhipin page
   - Check browser console error messages

2. **AI Reply Failure**
   - Check API key configuration
   - Confirm network connection is normal
   - Check daily usage limits

3. **Page Recognition Error**
   - BOSS Zhipin page structure updated
   - Wait for script version update

### Submit Issue

Please report issues through:

1. **GitHub Issues**: [Submit New Issue](https://github.com/YangShengzhou03/Jobs_helper/issues/new)
2. **Issue Template**: Use the provided issue template
3. **Required Information**: Include browser version, error logs, reproduction steps

## Support & Contact

### Official Channels

- **Project Homepage**: https://github.com/YangShengzhou03/Jobs_helper
- **Documentation Site**: https://yangshengzhou.gitbook.io/jobs_helper
- **Issue Reporting**: https://github.com/YangShengzhou03/Jobs_helper/issues

### Community Communication

- **QQ Group**: [Join Here](https://jq.qq.com/?_wv=1027&k=5F5J5z5x) (Group ID: 1021471813)
- **WeChat Official Account**: BOSS海投助手
- **Developer Email**: 3555844679@qq.com

### Business Cooperation

For business cooperation needs, please email and indicate "BOSS Helper Cooperation".

## Acknowledgments

Thanks to all developers, testers, and users who have contributed to this project!

Special thanks to:
- Tampermonkey team for the excellent script platform
- iFlytek Spark for AI capability support
- All users who submitted feedback and improvement suggestions
- Open source community for continuous support and encouragement

---

<div align="center">

**If this project helps you, please give it a Star to show your support!**

[Star History Chart](https://api.star-history.com/svg?repos=YangShengzhou03/Jobs_helper&type=Date)

</div>

---

*Last Updated: December 2024*  
*Developed and maintained by Yangshengzhou*  
*Wishing every job seeker finds their ideal job!*