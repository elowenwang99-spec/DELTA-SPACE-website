# DELTA SPACE · 迭代空间

Node 24、Next.js App Router、React、TypeScript。使用 npm ci 后运行 npm run dev -- -p 3268。验收运行 npm run check 和 npm run test:e2e，本地需要 Chrome，CI 使用 Chromium。生产用 npm start -- -p 3268。

## 体验

首页选择角色，点击物件或使用方向键、A/D 行走，E 触发最近物件。地图可以直接换房。手机竖屏使用底部快捷入口。/?room=lobby&focus=gacha 直达扭蛋。背包和偏好保存在本浏览器。活动、团队、伙伴、项目、来信、企划和相册也可从 /about 导航直达。

## 内容

默认使用 content 下的公开数据。含示例项目、企划和来信，上线前替换。成员昵称和职责需另行授权。公开项目只展示四项。仅发布可公开的精选照片。public 内资源可以直接访问，禁止放入内部文件或未授权内容。

npm run content:pull -- /外部目录/feed.json 接受 calendar、master、projects 三个数组和可选 explore。字段见 scripts/pull-feishu.ts 与 src/lib/content/adapters。时间用带时区 ISO 字符串，外链用 HTTPS，媒体须先经授权并存为 /media/ 下的图片路径。无文件参数时使用已登录的 lark-cli 读取带同名发布列的中间表，需配置 CALENDAR_BASE、CALENDAR_TABLE、MASTER_BASE、MASTER_TABLE、PROJECT_BASE、PROJECT_TABLE。原始业务表需先映射，不能直接代入。HIDE_INTERNAL=1 时仅发布双向关联且 internal 未勾选 的记录。默认按日历展示。

快照校验成功后写入 .data/current.json。回退版本时保留最新公开授权，重新生成 feed 并重新拉取。撤回时需同步移除对应公共媒体、清除 CDN 缓存。已下载图片不能远程收回。旧版文档和导出表结构不适用新版。

## 部署

### GitHub Pages 官网与空间体验

在本仓库维护 2D DS 模拟器（`public/simulator/index.html`）和 3D 空间导览（`public/tour/`）。两者共用 `public/tour/blueprint.js` 入场动画。官网入口统一在 `src/app/story.tsx` 定义，构建时会加上 Pages 路径前缀。推送到 `main` 后，Publish website 工作流会一并发布官网和两种体验，无需单独发布模拟器。

模拟器的换装和收藏保存在当前浏览器的站点存储中。旧独立域名的存档不会自动同步到官网。

### Node 服务

单实例 Node 服务，.data 需可写持久卷，备份 SQLite 及签名密钥。npm run stats 查看匿名浏览和感兴趣人数。不要把测试数据库带入生产。配置 NEXT_PUBLIC_SITE_URL 为公开 HTTPS 根地址后重新构建，配置 GUIDE_URL、FORM_URL 指向合作指南和登记入口。分享图片需要系统中文字体。横向扩容前迁移到共享数据库，配置网关限流并验证微信内置浏览器。

npm run content:rollback -- 版本号.json 恢复旧版的选集和顺序，字段和媒体使用当前授权，撤回项不会重现。拉取与回退须串行执行。
