# Coding Agent 读取规范（不含自动适配器）

1. 从 knowledge-index.json 按原始 Knowledge ID、kind、componentTypes 和 summary 检索。NOT_IMPLEMENTED 表示没有本地完整方案，不应把索引存在说成已验证实现。
2. 读取对应 manifest，再读 rule.md。先确认原始 evidenceLevel 与 reviewStatus，不能因为 Demo 通过而推定规则已获批准。
3. 实际读取 recommended、avoid、comparison 的本地入口和源码。外部链接只补充语境，不能替代本地例子。
4. 查看 implementationFiles、libraries 及 library-registry 的版本、License、维护说明和实际使用路径。迁移时以目标项目技术栈为准，不强行引入一整套依赖。
5. 核对参数、状态和 verificationEvidence；NOT_TESTED 或设备限制不能从其他 PASS 项中推断通过。
6. 有适用的已建设案例时 SHOULD 优先参考其行为和状态。若偏离，记录不直接复用的业务原因、原案例不适用部分、改变的行为及相同操作路径的对照证据。
7. 没有对应方案时明确说明缺口。修改目标项目后沿真实产品入口使用真实浏览器验收；不要把演示计数、固定结果或本地状态当成目标业务已成功。

增加单元时保留原始 ID、kind、reviewStatus、evidenceLevel、sourceReferences 和原始关系。新增推导单独标识。全部原始节点及关联保留在 relation-graph.json；未建设单元只保留检索记录，不生成占位文章。
