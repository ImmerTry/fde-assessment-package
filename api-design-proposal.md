# API 设计说明

## 1. API 设计目标

支持前端看板应用的完整业务闭环：工作项展示、状态流转、澄清问题管理、AI 辅助分析。

设计原则：
- RESTful 风格，资源语义清晰
- 错误响应统一格式 `{ error: string }`
- 状态流转内置业务规则校验

## 2. 资源划分

| 资源 | 路径前缀 | 职责 |
|------|----------|------|
| 工作项 | `/api/work-items` | CRUD + 状态流转 |
| 澄清问题 | `/api/work-items/:id/clarifications` | 隶属于工作项的子资源 |
| 澄清问题操作 | `/api/clarifications/:id` | 独立更新（解决/回答） |
| AI 分析 | `/api/work-items/:id/ai-analyze` | 触发分析，返回结果 |

## 3. API 列表

| 能力 | 方法 | 路径 | 输入摘要 | 输出摘要 | 说明 |
|------|------|------|----------|----------|------|
| 工作项列表 | GET | `/api/work-items` | — | `WorkItemSummary[]` | 返回摘要信息含 clarificationCount |
| 工作项详情 | GET | `/api/work-items/:id` | — | `WorkItem` (含 clarifications) | 完整详情 |
| 可用流转 | GET | `/api/work-items/:id/transitions` | — | `{ transitions: string[] }` | 当前状态可达的目标状态 |
| 状态流转 | PATCH | `/api/work-items/:id/transition` | `{ targetStatus }` | `WorkItem` | 含业务规则校验 |
| 澄清问题列表 | GET | `/api/work-items/:id/clarifications` | — | `Clarification[]` | |
| 新增澄清问题 | POST | `/api/work-items/:id/clarifications` | `{ content, severity }` | `Clarification` | severity: P0/P1/P2 |
| 更新澄清问题 | PATCH | `/api/clarifications/:id` | `{ status?, answer? }` | `Clarification` | 标记解决或填写回答 |
| AI 分析 | POST | `/api/work-items/:id/ai-analyze` | — | `AIAnalysisResult` | 模拟 800ms 延迟 |

## 4. 状态流转错误设计

### 非法流转

```json
// 请求: PATCH /api/work-items/WI-006/transition { "targetStatus": "ANALYZING" }
// 响应: 400
{
  "error": "不允许从 DONE 流转到 ANALYZING"
}
```

### 业务规则阻断

当工作项存在未解决的 P0 或 P1 澄清问题时，阻断进入 READY、IN_DEV、TESTING 状态：

```json
// 请求: PATCH /api/work-items/WI-002/transition { "targetStatus": "READY" }
// 响应: 400
{
  "error": "存在未解决的高优先级澄清问题，无法进入 READY 状态"
}
```

### 工作项不存在

```json
// 响应: 404
{
  "error": "工作项不存在"
}
```

## 5. AI 分析结果设计

```typescript
interface AIAnalysisResult {
  summary: string;                    // 需求摘要
  suggestedAcceptanceCriteria: string[]; // 建议验收标准
  risks: string[];                    // 风险点
  suggestedClarifications: string[];  // 建议澄清问题
  taskBreakdown: {                    // 任务拆解
    task: string;
    estimate: string;
  }[];
}
```

Mock 实现逻辑：
- 基于工作项描述长度生成不同数量的建议
- 基于关键词（性能、安全、并发等）生成对应风险点
- 基于验收标准数量判断是否需要补充建议

## 6. 前后端协作说明

### 数据流

```
前端组件 → Zustand Action → axios API 调用 → Express 路由 → 内存数据操作 → JSON 响应
```

### 代理配置

前端 Vite 开发服务器配置 proxy，将 `/api` 请求代理到后端 `localhost:3001`，避免跨域问题：

```typescript
// vite.config.ts
server: {
  proxy: {
    '/api': { target: 'http://localhost:3001' }
  }
}
```

### 错误处理

axios 响应拦截器统一提取错误信息：
- 优先使用 `response.data.error`
- 降级到 HTTP 状态文本
- 网络错误返回通用提示

## 7. 后续扩展

真实系统中需补充：

| 能力 | 说明 |
|------|------|
| 认证鉴权 | JWT/OAuth2 + 角色权限控制 |
| 分页排序 | `?page=1&size=20&sort=priority` |
| 搜索筛选 | `?q=关键词&status=READY&assignee=张三` |
| 批量操作 | `POST /api/work-items/batch-transition` |
| WebSocket | 实时推送状态变更通知 |
| 审计日志 | 记录所有操作的完整审计轨迹 |
| 文件附件 | 工作项关联文件上传/下载 |
| 评论系统 | 工作项讨论和 @mention |
