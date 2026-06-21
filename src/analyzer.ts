import { TraceEvent, TokenUsage, TokenAnalysis, DailyTokenUsage } from './types';

function createEmptyTokenUsage(): TokenUsage {
  return {
    input_tokens: 0,
    cached_input_tokens: 0,
    output_tokens: 0,
    reasoning_output_tokens: 0,
    total_tokens: 0,
  };
}

function createEmptyDailyUsage(date: string): DailyTokenUsage {
  return {
    date,
    input_tokens: 0,
    cached_input_tokens: 0,
    output_tokens: 0,
    reasoning_output_tokens: 0,
    total_tokens: 0,
    sessions: 0,
  };
}

function getDateFromTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toISOString().split('T')[0];
}

export function analyzeTokenUsage(events: TraceEvent[]): TokenAnalysis {
  const total = createEmptyTokenUsage();
  const dailyMap = new Map<string, DailyTokenUsage>();
  const modelUsage = new Map<string, number>();
  let sessionCount = 0;
  let currentModel = 'unknown';
  let sessionsStarted = new Set<string>();

  for (const event of events) {
    const dateStr = getDateFromTimestamp(event.timestamp);
    
    if (!dailyMap.has(dateStr)) {
      dailyMap.set(dateStr, createEmptyDailyUsage(dateStr));
    }

    if (event.type === 'session_meta') {
      sessionCount++;
      sessionsStarted.add(dateStr);
      const daily = dailyMap.get(dateStr)!;
      daily.sessions++;
      
      if (event.payload.model) {
        currentModel = event.payload.model;
      } else if (event.payload.model_provider) {
        currentModel = event.payload.model_provider;
      }
    }

    if (event.type === 'turn_context' && event.payload.model) {
      currentModel = event.payload.model;
    }

    if (event.type === 'event_msg' && event.payload.type === 'token_count') {
      const tokenCount = event.payload as any;
      const tokenInfo = tokenCount.info || tokenCount;
      const lastUsage = tokenInfo.last_token_usage;
      
      if (lastUsage) {
        total.input_tokens += lastUsage.input_tokens || 0;
        total.cached_input_tokens += lastUsage.cached_input_tokens || 0;
        total.output_tokens += lastUsage.output_tokens || 0;
        total.reasoning_output_tokens += lastUsage.reasoning_output_tokens || 0;
        total.total_tokens += lastUsage.total_tokens || 0;

        const daily = dailyMap.get(dateStr)!;
        daily.input_tokens += lastUsage.input_tokens || 0;
        daily.cached_input_tokens += lastUsage.cached_input_tokens || 0;
        daily.output_tokens += lastUsage.output_tokens || 0;
        daily.reasoning_output_tokens += lastUsage.reasoning_output_tokens || 0;
        daily.total_tokens += lastUsage.total_tokens || 0;

        const modelTokens = lastUsage.total_tokens || 0;
        modelUsage.set(currentModel, (modelUsage.get(currentModel) || 0) + modelTokens);
      }
    }
  }

  const daily = Array.from(dailyMap.values()).sort((a, b) => 
    a.date.localeCompare(b.date)
  );

  const cacheHitRate = total.input_tokens > 0 
    ? total.cached_input_tokens / total.input_tokens 
    : 0;

  const netUsage = (total.input_tokens - total.cached_input_tokens) + total.output_tokens;

  let peakDay: DailyTokenUsage | null = null;
  for (const d of daily) {
    if (!peakDay || d.total_tokens > peakDay.total_tokens) {
      peakDay = d;
    }
  }

  const averageDaily = daily.length > 0 
    ? total.total_tokens / daily.length 
    : 0;

  const topModels = Array.from(modelUsage.entries())
    .map(([model, total_tokens]) => ({ model, total_tokens }))
    .sort((a, b) => b.total_tokens - a.total_tokens)
    .slice(0, 5);

  const dateRange = {
    start: daily.length > 0 ? daily[0].date : 'N/A',
    end: daily.length > 0 ? daily[daily.length - 1].date : 'N/A',
  };

  return {
    total,
    daily,
    sessions: sessionCount,
    dateRange,
    cacheHitRate,
    netUsage,
    peakDay,
    averageDaily,
    topModels,
  };
}
