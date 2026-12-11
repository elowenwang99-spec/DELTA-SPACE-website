# DELTA SPACE 官网代码规则

范围：展示型官网基础工程。报名、申报、预约等业务未启用；不要把外链预留解释为已具备业务后台。

- 页面只通过`src/lib/content/repository.ts`读取内容；展示组件只收Props，不直接读内容文件或飞书。
- 数据模型与运行时校验放`schema.ts`，内容快照放`content/*.json`。外部输入必须先校验和选取公开字段。
- 私有资料不入仓库；密钥不用`NEXT_PUBLIC_`，不放public、组件或JSON内容。当前不需要任何AppSecret。
- 示例必须保留isDemo标识。草稿不能通过列表或详情URL读取。
- 开发新行为前补关键测试；提交前运行`npm run check`。依赖使用package-lock，安装用npm ci。
- 新数据源通过异步ContentRepository边界接入。不要承诺所有扩展都零改动；新增状态和异步失败必须另设计。
- 参考站视觉尚未定稿，本轮不加入Canvas、3D、滚动动画和新后台。
- 知识库不存代码与缓存；未授权不推送远端、不公开部署、不改旧飞书任务或Events数据。
