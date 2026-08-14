# dsh-daily-brief · 回合日报 🐋

> 「今天 AI 到底帮我干了多少活？」——一句话，让它交出账本。

用了 AI 一天，回头却说不清干了什么？dsh-daily-brief 给你的 dsh 装上「日报能力」：跨会话统计你的回合数、消息数、AI 回复数和工具调用数。零配置，装上就能问。

## 💬 实例

**你说**：

> 今日日报

**AI 调用 `daily_brief`，返回**：

```json
{
  "windowDays": 1,
  "totals": { "turns": 23, "userMessages": 12, "assistantMessages": 23, "toolCalls": 86, "toolResults": 86 },
  "sessions": [
    { "sessionId": "session-a99a174c-…", "cwd": "E:\\Yes", "turns": 20, "toolCalls": 79 },
    { "sessionId": "session-3eb58936-…", "cwd": "E:\\surdet", "turns": 3, "toolCalls": 7 }
  ]
}
```

AI 把它整理成自然语言：「今天你在两个项目里干了 23 个回合，共发起 86 次工具调用……」——你的 AI 一天的工作量，一目了然。

## 功能

- 跨 live 会话聚合统计（按工作目录分组）；
- 五个指标：回合、你的消息、AI 回复、工具调用、工具结果；
- `days` 参数支持回溯（「最近 3 天的日报」）；
- `sessionId` 参数只看某个会话。

## 安装

```sh
dsh plugin --profile web add link:/path/to/dsh-daily-brief
# 重启 dsh web
```

## 安全

只读统计内存中的会话事件；零运行时依赖；无自定义会话事件；无 HTTP 路由。卸载即净。

## License

MIT
