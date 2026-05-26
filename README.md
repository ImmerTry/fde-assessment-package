# AI 辅助工作项看板与需求澄清界面

## 1. 题目方向

前端方向

## 2. 功能清单

| 功能 | 状态 | 说明 |
|------|------|------|
| 看板视图 | ✅ | 按 6 种状态分列展示工作项 |
| 工作项详情 | ✅ | 右侧抽屉展示完整信息 |
| 状态流转 | ✅ | 支持前进/退回，含业务规则阻断 |
| 澄清问题管理 | ✅ | 新增、列表、标记解决 |
| 高优阻断规则 | ✅ | P0/P1 未解决时阻断进入 READY+ |
| AI 分析面板 | ✅ | 结构化展示分析结果 |
| 简化后端 | ✅ | Express + 内存存储 + 种子数据 |
| 全局提示 | ✅ | Toast 通知成功/错误/信息 |

## 3. 技术栈

| 层 | 选型 | 版本 |
|----|------|------|
| 前端框架 | React + TypeScript | 18.x |
| 构建工具 | Vite | 6.x |
| 样式方案 | Tailwind CSS | 4.x |
| 状态管理 | Zustand | 5.x |
| HTTP 客户端 | axios | 1.x |
| 图标库 | lucide-react | 0.4x |
| 后端框架 | Express | 4.x |
| 运行时 | tsx (Node TS) | 4.x |

## 4. 如何运行

```bash
# 启动后端（端口 3001）
cd server
npm install
npm run dev

# 启动前端（端口 5173，代理 API 到 3001）
cd frontend
npm install
npm run dev
```

浏览器访问 http://localhost:5173

## 5. 如何测试

手动验证闭环：

1. 打开首页 → 看板 6 列，工作项按状态分布
2. 点击任意卡片 → 右侧抽屉展示详情
3. 点击状态流转按钮 → 卡片移动到目标列
4. 添加 P0 澄清问题 → 尝试流转到 READY → 被阻断并提示
5. 解决该澄清问题 → 再次流转 → 成功
6. 点击"AI 分析需求" → 展示结构化分析结果

API 验证：

```bash
# 获取工作项列表
curl http://localhost:3001/api/work-items

# 触发状态流转
curl -X PATCH http://localhost:3001/api/work-items/WI-001/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"ANALYZING"}'

# AI 分析
curl -X POST http://localhost:3001/api/work-items/WI-002/ai-analyze
```

## 6. 核心设计说明

### 状态机

```
DRAFT → ANALYZING → READY → IN_DEV → TESTING → DONE
         ↩ DRAFT    ↩ ANALYZING  ↩ READY   ↩ IN_DEV
```

业务规则：存在未解决的 P0/P1 澄清问题时，阻断进入 READY 及之后状态。

### AI Service 抽象

后端 `aiService.ts` 封装为独立模块，基于关键词和描述长度生成 Mock 结果。接口设计为 `analyzeWorkItem(item: WorkItem): AIAnalysisResult`，可直接替换为真实 LLM 调用。

### 前端状态管理

使用 Zustand 单 store 管理全局状态，包含工作项列表、选中详情、AI 分析结果、Toast 通知。Action 内部封装 API 调用和错误处理，组件只需调用 action 即可。

## 7. 已完成内容

- 完整看板视图（6 列状态分布）
- 工作项详情侧边栏（描述、验收标准、标签、状态历史）
- 状态流转（前进/退回按钮，业务规则校验）
- 澄清问题全流程（新增、列表、解决、高优高亮）
- AI 分析面板（5 维结构化结果展示）
- 简化后端（Express + 状态机 + Mock AI + 种子数据）
- 全局 Toast 通知
- 加载/错误/空状态处理

## 8. 未完成内容及原因

| 内容 | 原因 |
|------|------|
| 拖拽排序 | 时间限制，当前通过按钮流转实现核心功能 |
| 搜索/筛选 | 非核心功能，优先保证主流程闭环 |
| 单元/集成测试 | 时间限制，优先保证功能完整性 |
| 移动端适配 | 桌面端为主要使用场景 |
| 表单校验增强 | 基础校验已有，未做复杂规则 |

## 9. AI 使用说明

| 阶段 | AI 工具 | 用途 |
|------|---------|------|
| 需求分析 | Claude Code | 理解题目要求，拆解任务 |
| 方案设计 | Claude Code | 技术选型讨论，架构规划 |
| 代码生成 | Claude Code | 生成前后端代码框架和组件 |
| 调试修复 | Claude Code | TypeScript 类型错误修复 |
| 文档编写 | Claude Code | 生成项目文档 |

详见 `ai-usage.md`。

## 10. 后续优化方向

1. 引入 React DnD 实现拖拽排序
2. 添加搜索、筛选、分页能力
3. 接入真实 LLM API 替换 Mock AI
4. 补充 Vitest 单元测试和 Playwright E2E 测试
5. WebSocket 实现多人协作实时更新
6. 响应式布局适配移动端
7. 引入 React Query 优化数据获取和缓存

## 11. 自我评价

### 完成度

核心业务闭环（看板→详情→流转→澄清→AI）100% 完成，状态机逻辑、业务阻断规则、Mock AI 均已实现并通过 API 验证。

### 亮点

- **状态机设计**：独立模块，纯函数实现，易测试易扩展
- **AI Service 抽象**：接口化设计，替换真实 LLM 只需改一个文件
- **类型安全**：前后端共享类型定义，TypeScript 严格模式
- **UI 完整度**：加载/错误/空状态全覆盖，Toast 通知反馈清晰

### 不足

- 未编写自动化测试（单元/E2E），手动验证覆盖有限
- 前端未做移动端响应式适配
- 内存存储无并发控制，仅适用于单用户开发场景
