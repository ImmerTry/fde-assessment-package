import { WorkItem, AIAnalysisResult } from '../types.js';

export function generateAnalysis(item: WorkItem): AIAnalysisResult {
  const desc = item.description;
  const hasUI = /UI|样式|界面|前端|页面|显示/.test(desc);
  const hasAPI = /API|接口|服务|后端|接口/.test(desc);
  const hasAI = /AI|模型|智能|LLM/.test(desc);

  const risks: string[] = [];
  if (desc.length < 30) risks.push('描述过短，可能遗漏关键需求');
  if (hasUI && hasAPI) risks.push('前后端耦合风险，建议分阶段交付');
  if (hasAI) risks.push('AI 能力依赖外部服务，需考虑降级策略');
  if (item.acceptanceCriteria.length < 2) risks.push('验收标准不够充分，建议补充');
  if (item.priority === 'P0') risks.push('高优先级任务，需重点关注进度');

  return {
    summary: `该工作项「${item.title}」属于${item.type === 'story' ? '需求' : item.type === 'bug' ? '缺陷' : '任务'}类型，` +
      `优先级为${item.priority}。${desc.slice(0, 80)}${desc.length > 80 ? '...' : ''}`,
    suggestedAcceptanceCriteria: [
      `验证${item.title}核心功能正常`,
      '验证异常输入的错误处理',
      '验证相关模块无回归',
    ],
    risks,
    suggestedClarifications: [
      '是否有明确的性能指标要求？',
      '是否需要兼容旧版浏览器或设备？',
      '是否有相关的安全或权限要求？',
    ],
    taskBreakdown: [
      '1. 需求分析与方案设计',
      '2. 接口定义与数据模型',
      '3. 核心功能开发',
      '4. 单元测试编写',
      '5. 集成测试与联调',
      '6. 文档更新',
    ],
  };
}
