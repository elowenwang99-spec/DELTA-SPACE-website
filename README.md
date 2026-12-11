# DELTA SPACE 官网基础仓库

这是模块化展示型官网的基础工程，用于验证文件职责、内容模型和数据流。现有页面是结构预览，不是最终视觉方案；全部初始记录为示例。

## 本地启动

需要Node.js 22.12以上，建议Node.js 24；npm。

```powershell
cd 'D:\Whiliam Projects\delta-space-web-demo'
npm ci
npm run dev
```

打开 http://localhost:3000 。终端会显示实际端口；停止用Ctrl+C。默认只监听本机，不对局域网开放。

已有生产构建时，也可以右键工程目录里的`启动预览.ps1`，选择用PowerShell运行。脚本以独立后台进程启动 http://127.0.0.1:3211 ，日志在`.preview-logs/`。重启电脑后需重新运行；网页内容修改后先重新构建并重启服务。

## 从哪里开始读

1. [整体设计架构](docs/整体设计架构.md)：页面与数据流。
2. [代码架构](docs/代码架构.md)：各模块和文件职责。
3. [内容维护](docs/内容维护.md)：飞书内容表、发布状态、同步与恢复。
4. `src/components/events/EventCard.tsx`：看一条活动怎样变成卡片。

```text
content/*.json → 本地适配器 → Schema校验 → repository
                                               ↓
                                           服务端页面
                                               ↓ Props
                                           展示组件
```

## 常用命令

| 命令                   | 用途                                                     |
| ---------------------- | -------------------------------------------------------- |
| npm run dev            | 本地预览                                                 |
| npm run content:check  | 校验所有内容                                             |
| npm run content:export | 导出三张中文表头CSV                                      |
| npm run content:pull   | 用当前用户lark-cli读取三张指定内容表，验证后更新本地快照 |
| npm test               | 验证草稿、私有字段、非法输入和ID规则                     |
| npm run check          | Lint、类型、测试及生产构建                               |
| npm start              | 构建通过后运行生产预览                                   |

初次只浏览与开发时不需要飞书登录。拉取才需要lark-cli及对指定内容表的读取权限。拉取不修改飞书，不读取旧Events或报名/BP表，不自动发布网站。

当前已实现首页、关于空间（含联系）、活动列表/详情、公开项目列表/详情。站内业务、实时同步和最终品牌视觉未实现。公网托管与域名未配置。

协作仓库：https://github.com/Clinxi/delta-space 。代码已合入原仓库历史；旧个人远端作为 previous-origin 保留，不再是默认推送目标。


## 原仓库说明（保留历史）

以下为接入代码前的 README，保留原有介绍与筹备状态记录；当前实现与运行方法以本文上方为准。

> # Delta Space 官网
> 
> 国科长三角资本管理有限公司发起的青年创业空间（浙江大学 X-Lab 与 Delta X 迭代未来孵化器联合运营）官方网站仓库。
> 
> ## 状态
> 
> 筹备中 —— 建站目标与需求见流程需求文档，本仓库用于官网代码与部署配置。
