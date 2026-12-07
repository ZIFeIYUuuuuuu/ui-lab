# 工作台桌面与手机复核

桌面在 1440 × 960 的 Chrome 里从正常入口打开第二个宿主。主区域能直接操作 MESSAGE 页，右侧明确写出抽卡起点，版本栏显示当前选择。原版和大胆版都执行了两次背景动画开关，检查按钮实际的 aria-pressed 状态恢复。见 01-entry.png、02-compare.png、interaction.webm。

同视口复查 B、C、D、E、F 的实际样式见 computed.json。D 只给选中的 #message-title 改了内边距，B、C、D 的布局列宽相同。手调 E 让圆角从 16px 到 18px，从 E 抽出的幅度 0 版 F 保持 18px。手调与重新抽卡补录见 tune.webm。

第一轮生成的 signal 双列模板把正文列压到 0px，已有版本 B 至 F 仍然保存当时的结果。该问题已反馈给候选生成器的维护者。

手机初次复核在 390px 视口出现横向滚动。缩放的 iframe 参与了网格列最小宽度计算，导致整列比屏幕宽。将单列模板改为 minmax(0, 1fr) 并清除子项自动最小宽度后，从相同入口重开，页面和预览均为 390px。见 mobile.png、computed.json。

修正后的 G 在相同视口把两列分为 73.8438px 和 246.156px。关闭 MESSAGE 再重开成功，锁住布局从 G 抽 H 后列宽相同。证据为 layout-recheck.webm、06-columns-fixed.png、07-columns-locked.png 和 layout-recheck.json。候选栏已改成单行横向浏览，支持只看收藏和候选较多时直接跳版。
