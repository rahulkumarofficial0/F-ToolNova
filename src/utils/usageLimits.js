
const DAILY_TOTAL_LIMIT = 10
const DAILY_TOOL_LIMIT = 3

const getToday = () => {
  return new Date().toLocaleDateString('en-CA')
}

const getUsage = () => {
  try {
    const saved = localStorage.getItem('toolnova_usage')
    const usage = saved ? JSON.parse(saved) : null

    if (!usage || usage.date !== getToday()) {
      return {
        date: getToday(),
        total: 0,
        tools: {},
      }
    }

    return usage
  } catch {
    return {
      date: getToday(),
      total: 0,
      tools: {},
    }
  }
}

const saveUsage = (usage) => {
  localStorage.setItem('toolnova_usage', JSON.stringify(usage))
}

export const getUsageStatus = (toolName) => {
  const usage = getUsage()

  return {
    totalUsed: usage.total,
    totalRemaining: Math.max(0, DAILY_TOTAL_LIMIT - usage.total),
    toolUsed: usage.tools[toolName] || 0,
    toolRemaining: Math.max(
      0,
      DAILY_TOOL_LIMIT - (usage.tools[toolName] || 0)
    ),
    allowed:
      usage.total < DAILY_TOTAL_LIMIT &&
      (usage.tools[toolName] || 0) < DAILY_TOOL_LIMIT,
  }
}

export const recordToolUsage = (toolName) => {
  const usage = getUsage()
  const toolUsed = usage.tools[toolName] || 0

  if (
    usage.total >= DAILY_TOTAL_LIMIT ||
    toolUsed >= DAILY_TOOL_LIMIT
  ) {
    return false
  }

  usage.total += 1
  usage.tools[toolName] = toolUsed + 1

  saveUsage(usage)
  return true
}

export const getDailyLimits = () => ({
  total: DAILY_TOTAL_LIMIT,
  perTool: DAILY_TOOL_LIMIT,
})
