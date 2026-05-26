# 测试说明

## 1. 测试范围

| 功能模块 | 覆盖情况 | 测试方式 |
|----------|----------|----------|
| 看板视图渲染 | ✅ | 手动验证 + API 测试 |
| 工作项详情展示 | ✅ | 手动验证 |
| 状态流转（合法） | ✅ | API 测试 + 手动验证 |
| 状态流转（非法） | ✅ | API 测试 |
| 状态流转（阻断） | ✅ | API 测试 + 手动验证 |
| 澄清问题新增 | ✅ | API 测试 + 手动验证 |
| 澄清问题解决 | ✅ | API 测试 + 手动验证 |
| AI 分析触发与展示 | ✅ | API 测试 + 手动验证 |
| 错误提示 | ✅ | 手动验证 |
| 加载/空状态 | ✅ | 手动验证 |

## 2. 核心业务规则验证

| 规则 | 验证方式 | 结果 |
|------|----------|------|
| 状态只能按定义路径流转 | PATCH 非法目标状态，期望 400 | ✅ 返回错误信息 |
| P0/P1 未解决时阻断进入 READY+ | 对含 P0 open 问题的工作项流转到 READY | ✅ 返回阻断提示 |
| 解决问题后可正常流转 | 先 resolve 澄清问题，再流转 | ✅ 流转成功 |
| P2 问题不阻断流转 | 对仅含 P2 open 问题的工作项流转 | ✅ 正常通过 |
| DONE 状态无法继续流转 | PATCH DONE 工作项到任意状态 | ✅ 返回 400 |
| 流转记录状态历史 | 流转后 GET 详情检查 statusHistory | ✅ 新增记录 |

## 3. 状态流转测试

### 合法流转

```bash
# DRAFT → ANALYZING
curl -s -X PATCH http://localhost:3001/api/work-items/WI-001/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"ANALYZING"}' | jq .status
# 期望: "ANALYZING"

# ANALYZING → READY（无高优阻断问题时）
curl -s -X PATCH http://localhost:3001/api/work-items/WI-001/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"READY"}' | jq .status
# 期望: "READY"
```

### 非法流转

```bash
# DRAFT → READY（跳跃，不允许）
curl -s -X PATCH http://localhost:3001/api/work-items/WI-001/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"READY"}'
# 期望: 400 { "error": "不允许从 DRAFT 流转到 READY" }

# DONE → ANALYZING（终态无法流转）
curl -s -X PATCH http://localhost:3001/api/work-items/WI-006/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"ANALYZING"}'
# 期望: 400
```

### 退回场景

```bash
# ANALYZING → DRAFT（退回）
curl -s -X PATCH http://localhost:3001/api/work-items/WI-002/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"DRAFT"}' | jq .status
# 期望: "DRAFT"
```

## 4. 澄清问题测试

### 新增澄清问题

```bash
# 添加 P0 问题
curl -s -X POST http://localhost:3001/api/work-items/WI-001/clarifications \
  -H "Content-Type: application/json" \
  -d '{"content":"并发量预期是多少？","severity":"P0"}' | jq .severity
# 期望: "P0"
```

### 高优阻断验证

```bash
# 先将 WI-001 流转到 ANALYZING
curl -s -X PATCH http://localhost:3001/api/work-items/WI-001/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"ANALYZING"}' > /dev/null

# 尝试流转到 READY（存在 P0 未解决）
curl -s -X PATCH http://localhost:3001/api/work-items/WI-001/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"READY"}'
# 期望: 400 { "error": "存在未解决的高优先级澄清问题，无法进入 READY 状态" }
```

### 解决后放行

```bash
# 解决该澄清问题（需要先获取 clarification id）
CLARI_ID=$(curl -s http://localhost:3001/api/work-items/WI-001/clarifications | jq -r '.[0].id')
curl -s -X PATCH "http://localhost:3001/api/clarifications/$CLARI_ID" \
  -H "Content-Type: application/json" \
  -d '{"status":"resolved","answer":"预期 1000 QPS"}' | jq .status
# 期望: "resolved"

# 再次流转到 READY
curl -s -X PATCH http://localhost:3001/api/work-items/WI-001/transition \
  -H "Content-Type: application/json" \
  -d '{"targetStatus":"READY"}' | jq .status
# 期望: "READY"
```

## 5. AI 能力测试

### 触发分析

```bash
curl -s -X POST http://localhost:3001/api/work-items/WI-002/ai-analyze | jq keys
# 期望: ["risks", "suggestedAcceptanceCriteria", "suggestedClarifications", "summary", "taskBreakdown"]
```

### 结果结构验证

```bash
RESULT=$(curl -s -X POST http://localhost:3001/api/work-items/WI-002/ai-analyze)

# 验证 summary 非空
echo $RESULT | jq -e '.summary | length > 0'
# 期望: true

# 验证 taskBreakdown 包含 task 和 estimate 字段
echo $RESULT | jq -e '.taskBreakdown[0] | has("task", "estimate")'
# 期望: true

# 验证 risks 为数组
echo $RESULT | jq -e '.risks | type == "array"'
# 期望: true
```

### 不同工作项产生不同结果

```bash
# 对比两个不同工作项的分析结果
R1=$(curl -s -X POST http://localhost:3001/api/work-items/WI-001/ai-analyze | jq .summary)
R2=$(curl -s -X POST http://localhost:3001/api/work-items/WI-003/ai-analyze | jq .summary)
[ "$R1" != "$R2" ] && echo "PASS: 不同工作项产生不同分析"
```

## 6. 未覆盖风险

| 未覆盖项 | 原因 | 风险等级 |
|----------|------|----------|
| 自动化单元测试 | 时间限制，优先功能完整性 | 中 |
| E2E 测试 | 未引入 Playwright/Cypress | 中 |
| 并发操作 | 内存存储无锁机制，单用户场景可接受 | 低 |
| 大数据量性能 | 种子数据仅 6 条，未做分页压测 | 低 |
| 浏览器兼容性 | 仅在 Chrome 验证 | 低 |
| 网络异常恢复 | 前端有错误提示但无自动重试 | 低 |
