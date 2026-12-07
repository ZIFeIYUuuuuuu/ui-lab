# 色彩、导航与空态的同任务复验

新案例将原来的共享操作拆成 17 个独立任务。推荐和反例处理同一输入，保留关键条件差异。底层复用色板、对比计算、表面组件和列表状态。操作题目与正式入口分别由知识单元管理。

## 色彩与导航

12 条知识完成推荐、反面、Comparison 共 36 个 Chrome 场景。Comparison 中对两侧分别实际操作。对比读数使用浏览器返回的颜色值。半透明表面按示例的单层背景计算合成分量，再转换成相对亮度。文字对比检查在同一灰值下分别验证普通正文和大号粗体，测得色比保持不变，判断线随文字角色变化。此方法适用于本例的实色与单层透明面。渐变和图像需另测实际最差区域。

调色比较单轴调整、固定预设色阶、随场景应用色阶和按主题控制冷暖，各自有不同输入。导航验证了 Tab 聚焦、Enter 激活、紧凑预览、灰度及 hover 分离。这里的导航只操作本地内容。

[设计差异](color-experiments.json) · [逐项操作与实测值](evidence/color-experiments/results.json) · [操作录屏](evidence/color-experiments/interaction.webm)

## 空态

5 条知识完成推荐、反面、Comparison 共 15 个 Chrome 场景。预约、初次创建、筛选归零、导入与撤销分别进入实际表单、本地筛选和 File API。导入测试使用当前项目的目录 JSON，失败使用真实 README 触发解析错误。恢复检查包括保留原数据、重新导入、手工清空或清除筛选。查看权限开关用于选择实验状态。

初次测试把 URL 对象直接交给 Playwright，页面尚未打开便失败。修正为传入字符串后，暴露挂载时序和名称定位不唯一。测试现等待可见区域并按列表项判断，实现和期望均保持原样。

[设计差异](empty-experiments.json) · [逐项操作](evidence/empty-experiments/results.json) · [操作录屏](evidence/empty-experiments/interaction.webm)

以上是开发回放记录。最终独立验收需在完整候选版本中执行。

## 冻结候选 4

桌面复验再次通过色彩和导航的 36 个场景以及空态的 15 个场景。390px 视口中的真实触摸、键盘及减弱动态偏好另覆盖 6 个操作。早期减弱动态样式为所有后代赋予了微小过渡时长，颜色读数恰会在过渡生效前采到旧背景。本地色样表面取消了过渡属性，Home、End 后再按 Home，允许从 9.23:1 到 21.00:1 再回到 9.23:1。该轮窄屏还检查四次连续状态反馈、语义导航、首建输入焦点、连续恢复筛选和读取真实文件。

[冻结色彩实测](evidence/color-experiments-candidate-4/results.json) · [冻结空态实测](evidence/empty-experiments-candidate-4/results.json) · [窄屏实测](evidence/editorial-mobile-candidate-4/results.json) · [窄屏录屏](evidence/editorial-mobile-candidate-4/interaction.webm)
