---
name: workbench-motion
description: 用 UI 抽卡工作台的真实案例复刻、优化或补充本地页面动效，根据日常语言查找动效并验证原动作。
---

从项目根的 workbench/terms/index.json 查找 case、scene、pitfall、code、compare。浏览器打开 /workbench/terms/ 查同一份索引，在实际案例上操作再读实现。引用词条时写出词名、案例路径和操作。

复刻时读指定的实际参考，记录触发、对象、起止状态、观察和推测。从空白候选目录实现本地可操作版本。优化时先在原页面复现，分别记录中途打断、快速重入、Esc 返回时的画面和焦点，定位问题后修改。补动效时先走一遍原任务，明确用户要追踪的对象，为可交互状态、减弱动态偏好和中断设计对应行为。

在授权本地项目中保存结果。对照相同视口和操作复验，记录实际 Codex 输出、文件差异、前后录屏和截图，缺少条件时报告未验证。不要使用夹具或预制模型回复。

已有 Codex 对话收到“执行动效清单 <id>”时，读取 reports/workbench-motion/<id>/job.json、request.md 与目录中的 reference-*.jpg，核对执行入口为 existing-codex-chat。将完整独立 HTML 实现写到对应目录 answer.html，执行 node workbench/motion/finish-handoff.mjs <id> 接入 SDK 并登记真实文件。用 Chrome 对比 before.html/父版本和新入口，记录同一视口、操作、结果、源码差异。报告对话入口和 CLI 入口各自状态。
