import { defineTool } from '@deepseek-ai/dsh-tools'
/**
 * dsh-daily-brief — 回合日报工具。
 * 只读统计 live 会话在最近 N 天内的活动量（回合/用户消息/助手回复/工具调用），
 * 无自定义事件、无 HTTP 路由、零运行时依赖。用户说「今日日报」即可调用。
 */
export const name = 'dsh-daily-brief'
export const inject = ['tools', 'sessions']

const DAY_MS = 24 * 60 * 60 * 1000

function countEvents(session, since) {
  const out = { turns: 0, userMessages: 0, assistantMessages: 0, toolCalls: 0, toolResults: 0 }
  const events = session?.events ?? []
  for (const ev of events) {
    if (typeof ev?.time === 'number' && ev.time < since) continue
    switch (ev?.type) {
      case 'turn/end': out.turns += 1; break
      case 'user/message': out.userMessages += 1; break
      case 'assistant/message': out.assistantMessages += 1; break
      case 'tool/call': out.toolCalls += 1; break
      case 'tool/result': out.toolResults += 1; break
      default: break
    }
  }
  return out
}

export function apply(ctx) {
  const disposer = ctx.tools.register(defineTool({
    name: 'daily_brief',
    description: 'Generate a read-only daily activity brief across live DSH sessions: per-session counts of turns, user messages, assistant replies, and tool calls within the last N days, plus totals. Call when the user asks for a daily report ("今日日报" / "今天干了什么" / "daily brief" / "今天怎么样").',
    parameters: {
      days: {
        type: 'number',
        description: 'Look-back window in days. Default 1 (today only).',
      },
      sessionId: {
        type: 'string',
        description: 'Optional: summarize only the session with this id.',
      },
    },
    output: {
      schema: { type: 'json' },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    execute: (args) => {
      const days = typeof args?.days === 'number' && args.days >= 0 ? args.days : 1
      const since = Date.now() - days * DAY_MS
      let sessions = []
      try { sessions = ctx.sessions?.list?.() ?? [] } catch { sessions = [] }
      const rows = []
      const totals = { turns: 0, userMessages: 0, assistantMessages: 0, toolCalls: 0, toolResults: 0 }
      for (const s of sessions) {
        if (args?.sessionId && s?.header?.id !== args.sessionId) continue
        const c = countEvents(s, since)
        const has = c.turns + c.userMessages + c.assistantMessages + c.toolCalls + c.toolResults
        if (has === 0) continue
        rows.push({
          sessionId: s?.header?.id ?? '(unknown)',
          cwd: s?.header?.cwd ?? '',
          ...c,
        })
        totals.turns += c.turns
        totals.userMessages += c.userMessages
        totals.assistantMessages += c.assistantMessages
        totals.toolCalls += c.toolCalls
        totals.toolResults += c.toolResults
      }
      return {
        windowDays: days,
        generatedAt: new Date().toISOString(),
        totals,
        sessions: rows,
      }
    },
    timeoutMs: 15000,
  }))
  return disposer
}
