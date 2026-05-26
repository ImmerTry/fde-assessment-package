# 过程记录

## 1. 需求理解

本题核心场景：AI 辅助的研发工作项管理系统，包含看板视图、状态流转、需求澄清和 AI 分析四大能力。

核心对象：
- **工作项 (WorkItem)**：研发需求的载体，具有类型、优先级、状态、验收标准等属性
- **澄清问题 (Clarification)**：对工作项的疑问，有严重程度和解决状态
- **AI 分析结果**：对工作项的智能分析，输出结构化建议

核心业务规则：
- 状态按固定路径流转，支持退回上一步
- P0/P1 未解决澄清问题阻断状态前进（进入 READY 及之后）
- AI 分析为辅助能力，不直接修改工作项数据

## 2. 任务拆解

| 序号 | 任务 | 预估 | 实际 |
|------|------|------|------|
| 1 | 初始化前后端项目 | 20min | 15min |
| 2 | 定义类型系统 | 15min | 10min |
| 3 | 实现后端（路由+状态机+AI Mock+种子数据） | 60min | 50min |
| 4 | 实现前端看板视图 | 40min | 35min |
| 5 | 实现详情面板+状态流转 | 40min | 40min |
| 6 | 实现澄清问题面板 | 30min | 30min |
| 7 | 实现 AI 分析面板 | 25min | 20min |
| 8 | 编写文档 | 30min | 25min |

## 3. 技术方案

### 技术栈选择

- **Vite**：零配置 TypeScript 支持，HMR 极快
- **Tailwind CSS v4**：新版 `@theme` 语法，无需 tailwind.config.js
- **Zustand**：相比 Redux 零 boilerplate，适合中小项目
- **Express**：轻量后端，与前端共享 TypeScript 生态

### 工程结构

```
frontend/src/
├── api/          # axios 封装
├── components/   # 按功能域分组（kanban/detail/clarification/ai/ui）
├── store/        # Zustand 单 store
├── types/        # 类型定义 + 常量映射
└── lib/          # 工具函数

server/src/
├── routes/       # Express 路由
├── services/     # 状态机 + AI 服务
└── data/         # 种子数据
```

### 关键设计决策

1. **单 Store 模式**：工作项列表、详情、AI 结果统一管理，避免状态同步问题
2. **状态机独立模块**：`stateMachine.ts` 纯函数实现，易于测试和扩展
3. **AI Service 接口化**：Mock 实现与接口分离，替换为真实 LLM 只需修改一个文件

## 4. API / 数据 / 状态设计

### 数据模型

WorkItem 包含：id, title, description, type, priority, status, assignee, tags, acceptanceCriteria, clarifications, statusHistory, createdAt, updatedAt。

Clarification 包含：id, content, severity(P0/P1/P2), status(open/resolved), answer, createdAt。

### 页面状态

```typescript
// Zustand Store 核心状态
items: WorkItemSummary[]      // 看板列表
selectedItem: WorkItem | null // 详情面板数据
aiResult: AIAnalysisResult    // AI 分析结果
toast: { message, type }      // 全局通知
```

### 状态流转设计

前端通过 `GET /transitions` 获取可用目标状态，动态渲染按钮。流转失败时后端返回具体原因，前端通过 Toast 展示。

## 5. AI 使用过程

| 阶段 | 使用方式 |
|------|----------|
| 需求分析 | 让 AI 阅读题目，生成实现计划 |
| 架构设计 | 讨论技术选型和项目结构 |
| 代码实现 | AI 生成组件代码，人工审查调整 |
| 类型修复 | AI 定位并修复 TypeScript 编译错误 |
| 文档生成 | AI 基于实现生成项目文档 |

## 6. 遇到的问题

| 问题 | 解决方式 |
|------|----------|
| Tailwind CSS v4 语法变化 | 使用 `@import "tailwindcss"` + `@theme` 替代旧版 config |
| 未使用导入导致 TS 编译失败 | 移除 `PRIORITY_COLORS` 和 `Clarification` 的多余导入 |
| Vite 代理配置 | 在 `vite.config.ts` 中配置 `/api` 代理到 3001 端口 |

## 7. 验证记录

| 验证项 | 方式 | 结果 |
|--------|------|------|
| 后端启动 | `npm run dev` + curl 测试 | 6 条种子数据正常返回 |
| 前端编译 | `npm run build` | 零错误通过 |
| 状态流转 | curl PATCH 请求 | 合法流转成功，非法流转返回 400 |
| 阻断规则 | 对含 P0 问题的工作项流转 | 正确阻断并返回错误信息 |
| AI 分析 | curl POST 请求 | 返回结构化分析结果 |

## 8. 取舍说明

**优先保证的**：
- 核心业务闭环（看板→详情→流转→澄清→AI）
- 状态机正确性和业务规则完整性
- 代码可读性和类型安全

**主动放弃的**：
- 拖拽排序：按钮流转已满足核心需求，拖拽为锦上添花
- 自动化测试：时间有限，优先功能完整性
- 移动端适配：桌面端为主要场景
- 国际化：当前仅中文，满足题目要求
