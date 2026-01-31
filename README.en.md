<div align="center">

# BOSS Job Application Assistant (BOSS Helper)

[![AGPL-3.0 License](https://img.shields.io/badge/License-AGPL_v3-blue.svg?style=for-the-badge&logo=gnu)](https://www.gnu.org/licenses/agpl-3.0) [![GitHub Stars](https://img.shields.io/github/stars/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper) [![GitHub Forks](https://img.shields.io/github/forks/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper) [![GitHub Issues](https://img.shields.io/github/issues/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper/issues) [![GitHub Pull Requests](https://img.shields.io/github/issues-pr/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=github)](https://github.com/YangShengzhou03/Jobs_helper/pulls) [![Last Commit](https://img.shields.io/github/last-commit/YangShengzhou03/Jobs_helper?style=for-the-badge&logo=git)](https://github.com/YangShengzhou03/Jobs_helper)

</div>

---

<div align="center">

**If this project has helped you, please give it a Star to support me!**

[![Star History Chart](https://api.star-history.com/svg?repos=YangShengzhou03/Jobs_helper&type=Date)](https://star-history.com/#YangShengzhou03/Jobs_helper&Date)

</div>

---

## Why Use This Tool?

Job hunting is truly exhausting. Every day, you browse job listings on BOSS Zhipin, submit resumes, and wait for responses. Repeating these operations over and over can really drive you crazy over time. My motivation for writing this tool is simple: let these mechanical tasks be handled by scripts, so you can devote more time and energy to more important things like preparing for interviews and improving yourself.

This tool is not some kind of black magic technology. It's simply a browser script that helps you automatically click, filter, and reply. It can do things that you can do yourself, but it does them faster, more accurately, and without getting tired.

When I was job hunting myself, I tried manual applications. I spent several hours a day on BOSS Zhipin, submitted hundreds of resumes, but the response rate was less than 10%. Later, I wrote this script. I only needed to spend a few minutes configuring it each day, and let the script handle the rest automatically. The response rate actually improved significantly.

So this tool is not meant to replace you, but to assist you, allowing you to spend your time on more valuable things.

## What Can It Help You Do?

**Automatic Batch Applications**: You only need to set up filter criteria, such as job keywords, location, and salary range. The script will automatically scan all positions on the page, open each one, click "Chat Now," and send your self-introduction. You don't need to click one by one or copy and paste. The script will handle it for you.

When I was applying manually, I could only submit about 50 applications a day before getting exhausted. After using this script, I can easily submit over 100 applications, and it ensures each one is submitted properly without missing any.

**Precise Job Filtering**: Not all positions are worth applying to. The script can filter based on multiple conditions such as keywords, location, and HR online time, helping you filter out unsuitable positions or positions where HRs have been inactive for a long time, improving application effectiveness.

For example, you can set it to only apply for positions in "Beijing," "Frontend Development," with HRs active "within 3 days." This way, the probability of HR responses will be much higher.

**AI Smart Replies**: When an HR replies to your message, you can let AI help generate a response. AI will generate natural and professional reply content based on the HR's question and your resume information, helping you quickly respond to various interview scenarios.

Sometimes HRs ask complex questions, and you might struggle to think of how to answer. This is when AI comes in handy. It can provide you with some ideas, and you can modify them based on your situation, resulting in higher quality responses.

**Visual Control Panel**: When the script is running, you can see a control panel on the page that displays real-time processing progress, statistical information, and operation logs. You can pause, continue, or adjust filter conditions at any time. The entire process is transparent.

I designed this control panel to be very intuitive. You can see at a glance what the script is doing, how many have been processed, how many succeeded, and how many failed. If you feel it's applying too fast, you can pause at any time. If you find the filter conditions are incorrect, you can also adjust them at any time.

**Anti-Duplication Mechanism**: The script records the positions you've already applied to and the HRs you've contacted. When it runs again, it will automatically skip them, avoiding duplicate applications and saving your quota.

BOSS Zhipin has a daily limit on the number of applications. Applying to the same position repeatedly is a waste of quota. This feature automatically records the positions you've applied to and automatically skips them when running again, so you can use your quota on more new positions.

## Technical Architecture

This script adopts a single-file modular design, with all functions encapsulated in one JS file for easy installation and management. The overall architecture is divided into several core modules:

```
BOSS Job Application Assistant Architecture (Single-file Modular Design)
├── Core Classes
│   ├── StorageManager - Storage Management
│   ├── StatePersistence - State Persistence
│   ├── HRInteractionManager - HR Interaction Management
│   ├── Core - Core Business Logic
│   └── UI - User Interface Management
├── UI Components
│   ├── Control Panel System
│   ├── Theme Management System
│   ├── Interaction Feedback Components
│   └── Draggable Panel
├── Data Management
│   ├── Local Storage Management
│   ├── Session State Maintenance
│   ├── Configuration Persistence
│   └── History Record Management
├── Utility Functions
│   ├── DOM Operation Tools
│   ├── Async Processing Tools
│   ├── Error Handling System
│   └── Smart Matching Algorithms
└── Configuration Management
    ├── Runtime Configuration
    ├── Selector Configuration
    ├── Delay Configuration
    └── Constant Definitions
```

### Tech Stack

| Technology Area | Specific Technology          | Version Requirement |
| --------------- | ---------------------------- | ------------------- |
| **Core Language**   | JavaScript (ES6+)             | ES2015+             |
| **Script Engine**   | Tampermonkey / ScriptCat      | 8.15+               |
| **Browser Support** | Chrome, Firefox, Edge (Recommended) | Latest Version      |
| **AI Integration**    | iFlytek Spark API / OpenAI API     | -                   |
| **Data Storage**   | localStorage                  | -                   |
| **External Dependencies**   | crypto-js (Encryption Library)            | 4.1.1+              |
| **Build Tools**   | Native JS, No Build Required             | -                   |
| **UI Framework**    | Native DOM Operations                 | -                   |

[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?style=flat-square&logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript) [![Tampermonkey](https://img.shields.io/badge/Tampermonkey-8.15+-green?style=flat-square&logo=tampermonkey)](https://www.tampermonkey.net/) [![Chrome](https://img.shields.io/badge/Chrome-88+-blue?style=flat-square&logo=google-chrome)](https://www.google.com/chrome/) [![Firefox](https://img.shields.io/badge/Firefox-85+-orange?style=flat-square&logo=firefox-browser)](https://www.mozilla.org/firefox/)

## How to Install?

### Step 1: Install Browser Extension

This script needs to run on a script manager like Tampermonkey or ScriptCat. I recommend using Tampermonkey as it's more stable and has more complete features.

- [Tampermonkey Official Website](https://www.tampermonkey.net/) - Click to download and install
- Or use [ScriptCat](https://scriptcat.org/) - Also a good choice

For browsers, Chrome, Firefox, and Edge are all fine. I recommend using the latest version for better compatibility. Safari can also work but may require additional configuration.

### Step 2: Install Script

There are two installation methods, depending on your preference.

**Method 1: One-Click Installation (Simplest)**

Click this link directly, and the browser will automatically open the Tampermonkey installation page. Click the "Install" button:

[![Install Script](https://img.shields.io/badge/Install-Script-green?style=for-the-badge)](https://raw.githubusercontent.com/YangShengzhou03/Jobs_helper/refs/heads/Boss/Boss_helper.js)

**Method 2: Manual Installation (For Those Who Like to Tinker)**

1. Open the project's GitHub page: https://github.com/YangShengzhou03/Jobs_helper
2. Find the `Boss_helper.js` file and download it
3. Open Tampermonkey and click "Add New Script"
4. Copy and paste the downloaded file content
5. Press Ctrl+S to save
6. Refresh the BOSS Zhipin page, and the script will run automatically

## How to Use?

### Step 1: Log in to BOSS Zhipin

This script requires you to be logged in to BOSS Zhipin to use it, so first ensure your account is logged in. If you don't have an account yet, you need to register one first.

### Step 2: Configure Common Phrases

The script will automatically send a greeting message when applying. You need to set this message up first. This message is very important because it's the first thing HRs see, so write it carefully.

1. Open the [Common Phrases Settings Page](https://www.zhipin.com/web/geek/notify-set?ka=notify-set)
2. Change the first common phrase to your self-introduction
3. For example: "Hello, I'm Zhang San. I have 3 years of frontend development experience, familiar with Vue, React, TypeScript and other tech stacks. I've worked on multiple large-scale projects and am very interested in this position at your company. I hope to have the opportunity to communicate further."
4. Remember to save

I suggest highlighting your core strengths in your self-introduction, such as work experience, tech stack, project experience, etc., so HRs can see your highlights at a glance.

### Step 3: Enable Greeting Function

This is really important. If not enabled, the script cannot automatically send messages, and applications will be wasted.

1. Open the [Greeting Settings Page](https://www.zhipin.com/web/geek/notify-set?type=greetSet)
2. Ensure the "Greeting" function is enabled
3. Choose to use common phrases as the greeting content

### Step 4: Open Job List Page

The script supports two pages, corresponding to different functions:

- **Job List Page**: https://www.zhipin.com/web/geek/jobs - This is the main page for automatic applications, where the script will scan positions and automatically apply
- **Chat Page**: https://www.zhipin.com/web/geek/chat - This is the main page for AI replies. When an HR replies to you, the script will help generate replies here

### Step 5: Configure Filter Conditions

After opening the job list page, a control panel will appear on the page. Here you can set filter conditions that determine which positions the script will apply to.

- **Job Keywords**: For example, "Frontend," "Java," "Python." Separate multiple keywords with commas. I recommend setting 3-5 related keywords for broader coverage.
- **Location**: For example, "Beijing," "Hangzhou," "Shenzhen." If you're looking for jobs in multiple cities, you can separate them with commas, but I recommend applying to only one city at a time for better results.
- **Salary Range**: Set the minimum salary requirement, such as "15k" or "20k." Determine this based on your experience and market conditions. Don't set it too high or too low.
- **Company Type**: For example, only apply to internet companies, state-owned enterprises, etc. If you have preferences, you can set them here.
- **HR Online Time**: I recommend setting it to "within 3 days" to greatly improve response rates.

### Step 6: Start Applying

Click the "Start Application" button on the control panel, and the script will start working. It will automatically complete the following steps:

1. **Automatically scroll the page to load all positions** - The script will automatically scroll the page to load all positions
2. **Filter out unsuitable positions based on your set filter conditions** - Positions that don't meet keyword, location, salary, and other conditions will be skipped
3. **Open job detail pages one by one** - The script will open job detail pages one by one to view detailed information
4. **Click the "Chat Now" button** - Find and click the "Chat Now" button
5. **Automatically send your preset self-introduction message** - Send the common phrase you set up earlier
6. **Record operations in the log** - Each operation will be recorded in the log for your review

You don't need to worry about anything during this process. The script will handle everything automatically. You can see real-time progress and statistical information on the control panel, including processed count, successful application count, skipped count, error count, etc.

If you want to pause midway, click the "Pause Application" button. To continue, click "Continue Application."

### Step 7: View Results

After completing applications, you can view application results on the BOSS Zhipin "Chat" page. If an HR replies, you can reply manually or use the AI smart reply feature.

I recommend checking application results daily to see which HRs have replied and which haven't. If the response rate for a certain keyword or region is particularly low, you can adjust the filter conditions next time.

## Usage Tips and Precautions

### About HR Online Time Filtering

This feature is really super important. Remember to enable it! BOSS Zhipin displays the HR's last active time. You can set it to only apply to HRs who have been active within the last three days.

I learned this the hard way. I applied to HRs who were last active six months ago, and as you can imagine, either the HR had already left the company or the position had already been filled. Applying was like sending a message into a void. Rather than wasting your precious quota, it's better to save opportunities for HRs who are still recently active.

Find the "HR Online Time Filter" option on the control panel. I recommend setting it to "within 3 days," and at most not exceeding "7 days." This can greatly improve application effectiveness, with response rates improving by at least 30%.

### About Application Frequency and Quantity

BOSS Zhipin has a daily limit on the number of applications you can submit. If you apply too frequently, the system may judge it as abnormal behavior, which could affect even normal applications. So don't be greedy. I recommend applying no more than 150 per day.

My personal experience is this:
- **9-10 AM** - Apply once. At this time, HRs have just started work and opened BOSS Zhipin. Your messages are more likely to appear at the front
- **2-3 PM** - Apply again. After lunch break, HRs start checking messages again
- **7-8 PM** - You can also apply once. Some HRs also process messages in the evening

About 50 applications each time is enough. Don't apply too many at once. This ensures application quantity while not being too dense, and the system won't think you're spamming.

Also, on weekends, HRs may not be very online, so application results may be poorer. You can appropriately reduce application quantity or simply take a break.

### About Setting Filter Conditions

The more precise the filter conditions, the higher the application effectiveness. When I started, I set them too broadly and ended up applying to a bunch of unsuitable positions, wasting a lot of quota. I slowly gained some experience later.

**Job Keywords**: Be more specific. For example, "Frontend Development" is better than "Frontend," and "Java Backend Development" is more precise than "Java." If you have multiple keywords, separate them with commas, like "Frontend Development, Frontend Engineer, Web Frontend."

**Location**: Don't be too scattered. Focusing on 1-2 cities works best. If you're looking for jobs in both Beijing and Shanghai, you can apply over two days: apply to Beijing today and Shanghai tomorrow.

**Salary Range**: Be reasonable. Don't set it too high, or there will be too few positions that meet the criteria. Don't set it too low either, or HRs might think your requirements are too low and question your ability. Determine this based on your experience and market conditions.

**Company Type**: You can exclude some company types you're not interested in. For example, if you don't want to work for outsourcing companies, you can exclude the keyword "outsourcing" in the filter conditions.

**Company Size**: If you have preferences, you can also set this. For example, only apply to companies with 100-499 people, or only apply to large companies with 500+ people.

### About AI Reply Feature

The AI reply feature requires configuring API keys and supports iFlytek Spark and OpenAI. If you don't have API keys, you can try iFlytek Spark first. It has a free quota that's enough for you.

However, I need to remind you that AI replies are not all-powerful. They can only help you generate some general replies. For specific questions, such as HRs asking about your project experience, technical details, salary expectations, etc., I recommend replying yourself. This will be more accurate and sincere.

Another tip is to let AI generate a reply first, then modify it based on the actual situation. This saves time while ensuring reply quality.

### About Anti-Duplication Mechanism

The script records the positions you've already applied to and the HRs you've contacted. When it runs again, it will automatically skip them. This feature is enabled by default. I recommend not disabling it, otherwise it's easy to repeatedly apply to the same position and waste quota.

If you find that some positions clearly haven't been applied to but the script skips them, it might be that previous data has issues, or you changed computers. You can click "Clear History" on the control panel to start over.

Also, if you manually applied to some positions, the script will also automatically recognize and skip them. Don't worry about duplication.

### About Script Running Status

When the script is running, the control panel will display real-time status, including:
- **Processed Count**: How many positions have been scanned
- **Successful Application Count**: How many were successfully applied to
- **Skipped Count**: How many were skipped (including duplicates and those that don't meet conditions)
- **Error Count**: How many errors occurred
- **Currently Processing Position**: Which position is currently being processed

If you encounter errors, you can check the log to understand the specific reason. Most errors are due to slow page loading or network issues. Just wait a while and try again. If errors keep appearing, it might be that BOSS Zhipin updated the page structure, and you'll need to wait for the script to be updated.

### Some Practical Tips

**Tip 1: Manually Filter First, Then Auto Apply**

Before running the script, I recommend manually browsing the job list first to see if there are any particularly interesting ones, and apply manually. Then run the script. This ensures important positions aren't missed while improving efficiency.

**Tip 2: Pay Attention to Response Rates**

After applying, remember to pay attention to response rates. If the response rate for a certain keyword or region is particularly low, you can adjust the filter conditions next time to exclude irrelevant ones.

**Tip 3: Update Your Resume Timely**

If you recently updated your resume, remember to sync it on BOSS Zhipin so HRs see the latest information. Before applying, it's best to check if your resume is complete and if your contact information is correct.

**Tip 4: Stay Active**

Besides applying, you can also actively browse some positions and bookmark interesting ones. This makes BOSS Zhipin think you're an active user and might recommend more suitable positions to you.

**Tip 5: Pay Attention to Account Security**

Don't use this script on public computers, and don't lend your account to others. BOSS Zhipin is quite strict about abnormal behavior. If judged as spamming or cheating, your account might be banned.

## Feature Details

### Automated Application System

| Feature Module       | Description                     | Technical Implementation                          |
| -------------- | ------------------------ | --------------------------------- |
| **Position Scanning**   | Automatically scroll to load all position lists | `MutationObserver` + Smart Scroll Detection |
| **Condition Filtering**   | Multi-dimensional precise matching of target positions   | Regex Matching + Semantic Analysis               |
| **Auto Communication**   | Simulate clicking the Chat Now button     | DOM Event Simulation + Async Waiting           |
| **Anti-Duplication Mechanism** | Identify HRs and positions already processed | localStorage + Hash Identifier           |

### AI Smart Reply System

```javascript
// AI reply processing flow
async function handleAIReply(hrMessage) {
  // 1. Message preprocessing
  const cleanedMessage = preprocessMessage(hrMessage);

  // 2. Intent recognition
  const intent = await detectIntent(cleanedMessage);

  // 3. Generate reply
  const reply = await generateReply(intent, cleanedMessage);

  // 4. Send reply
  await sendChatMessage(reply);
}
```

### Control Panel Features

- **Real-time Status Monitoring** - Display current processing progress and statistical information
- **Dynamic Configuration Adjustment** - Real-time modification of filter conditions and operation parameters
- **Theme Switching** - Support light/dark theme modes
- **Log Viewer** - Real-time display of operation logs and error information
- **Performance Monitoring** - Display memory usage and runtime statistics

## Configuration Instructions

### Basic Configuration

```javascript
// config.js - Main configuration items
const CONFIG = {
  BASIC_INTERVAL: 1000, // Basic operation interval (ms)
  OPERATION_INTERVAL: 800, // Specific operation interval (ms)
  MAX_REPLIES_FREE: 5, // Free version AI reply count
  MAX_REPLIES_PREMIUM: 10, // Premium version AI reply count
  DEFAULT_AI_ROLE: "Job Seeker Persona Setting", // AI default persona
};
```

### AI Configuration

Configure AI services in script settings:

- iFlytek Spark API Key
- OpenAI API Key (optional)
- Custom reply templates
- Persona configuration

### Filter Condition Configuration

Support multiple filter condition combinations:

- Include/exclude keywords
- Geographic location range
- Salary level range
- Company size filtering
- Industry type filtering

## Performance Metrics

### Processing Efficiency

| Metric         | Value        | Description             |
| ------------ | ----------- | ---------------- |
| Average Processing Speed | 2-3 seconds/position | From scanning to completing communication |

---

> _You are never alone. We stand with you through this employment winter. May you find your dream job._
