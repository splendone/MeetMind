import axios from 'axios';
import config from '../config';
import logger from '../utils/logger';
import { ActionItem } from '../types';

export class AIService {
  /**
   * 获取百度文心一言访问token
   */
  static async getBaiduAccessToken(): Promise<string> {
    try {
      const response = await axios.post(
        `https://aip.baidubce.com/oauth/2.0/token?grant_type=client_credentials&client_id=${config.baidu.apiKey}&client_secret=${config.baidu.secretKey}`
      );

      return response.data.access_token;
    } catch (error) {
      logger.error('Failed to get Baidu access token:', error);
      throw error;
    }
  }

  /**
   * 使用文心一言生成会议摘要
   */
  static async generateSummary(transcriptionText: string): Promise<{
    summary: string;
    keyPoints: string[];
    decisions: string[];
    actionItems: ActionItem[];
    usage: { prompt_tokens: number; completion_tokens: number };
  }> {
    try {
      // 如果没有配置真实的API密钥，返回模拟数据
      if (!config.baidu.apiKey || config.baidu.apiKey === '') {
        return this.mockSummary(transcriptionText);
      }

      const accessToken = await this.getBaiduAccessToken();

      const prompt = `请分析以下会议记录，并提供：
1. 会议摘要（100-200字）
2. 关键要点（3-5条）
3. 重要决策（如有）
4. 待办事项（包含任务、负责人、截止日期，如能识别）

会议记录：
${transcriptionText}

请以JSON格式返回结果：
{
  "summary": "会议摘要内容",
  "keyPoints": ["要点1", "要点2", ...],
  "decisions": ["决策1", "决策2", ...],
  "actionItems": [
    {"task": "任务描述", "assignee": "负责人", "deadline": "截止日期", "priority": "优先级"}
  ]
}`;

      const response = await axios.post(
        `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions?access_token=${accessToken}`,
        {
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        }
      );

      const result = JSON.parse(response.data.result);

      return {
        summary: result.summary || '',
        keyPoints: result.keyPoints || [],
        decisions: result.decisions || [],
        actionItems: result.actionItems || [],
        usage: {
          prompt_tokens: response.data.usage?.prompt_tokens || 0,
          completion_tokens: response.data.usage?.completion_tokens || 0
        }
      };
    } catch (error) {
      logger.error('Failed to generate summary:', error);
      // 如果API调用失败，返回模拟数据
      return this.mockSummary(transcriptionText);
    }
  }

  /**
   * 模拟生成摘要（用于演示）
   */
  static mockSummary(transcriptionText: string): {
    summary: string;
    keyPoints: string[];
    decisions: string[];
    actionItems: ActionItem[];
    usage: { prompt_tokens: number; completion_tokens: number };
  } {
    return {
      summary:
        '本次会议主要讨论了项目的进度安排和任务分配。产品团队已完成新功能原型设计，技术团队将于下周一开始为期两周的开发工作。市场部需在下周五前提交推广方案。会议确定了明确的时间节点和责任人，各团队达成一致意见。',
      keyPoints: [
        '产品团队完成新功能原型设计',
        '技术团队评估开发周期为两周',
        '确定下周一启动开发工作',
        '两周后进行第一轮测试',
        '市场部需提交推广方案'
      ],
      decisions: [
        '决定下周一开始新功能开发',
        '确定两周开发周期',
        '安排两周后进行第一轮测试',
        '要求市场部下周五前提交推广方案'
      ],
      actionItems: [
        {
          task: '完成新功能开发',
          assignee: '技术团队',
          deadline: '两周后',
          priority: 'high'
        },
        {
          task: '进行第一轮测试',
          assignee: '测试团队',
          deadline: '开发完成后',
          priority: 'high'
        },
        {
          task: '提交推广方案',
          assignee: '市场部',
          deadline: '下周五',
          priority: 'medium'
        }
      ],
      usage: {
        prompt_tokens: 500,
        completion_tokens: 300
      }
    };
  }

  /**
   * 提取关键信息
   */
  static extractKeyInfo(text: string): {
    keywords: string[];
    participants: string[];
    topics: string[];
  } {
    // 简单的关键词提取（实际应使用NLP库）
    const keywords = [
      '项目',
      '开发',
      '测试',
      '推广',
      '功能',
      '原型',
      '方案'
    ];

    const participants = ['Speaker1', 'Speaker2', 'Speaker3', 'Speaker4'];

    const topics = ['项目进度', '任务分配', '时间安排', '推广计划'];

    return {
      keywords,
      participants,
      topics
    };
  }
}

export default AIService;
