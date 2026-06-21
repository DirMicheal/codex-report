export interface TokenUsage {
    input_tokens: number;
    cached_input_tokens: number;
    output_tokens: number;
    reasoning_output_tokens: number;
    total_tokens: number;
}
export interface SessionMeta {
    model_provider: string;
    cli_version: string;
    model?: string;
}
export interface TurnContext {
    model: string;
    turn_id: number;
}
export interface BaseEvent {
    timestamp: string;
    type: string;
    payload: any;
}
export interface SessionMetaEvent extends BaseEvent {
    type: 'session_meta';
    payload: SessionMeta;
}
export interface EventMsgEvent extends BaseEvent {
    type: 'event_msg';
    payload: {
        type: string;
        [key: string]: any;
    };
}
export interface TokenCountInfo {
    last_token_usage: TokenUsage;
    total_token_usage: TokenUsage;
    model_context_window?: number;
}
export interface TokenCountEvent extends BaseEvent {
    type: 'event_msg';
    payload: {
        type: 'token_count';
        info?: TokenCountInfo;
        last_token_usage?: TokenUsage;
        total_token_usage?: TokenUsage;
        rate_limits?: any;
    };
}
export interface ResponseItemEvent extends BaseEvent {
    type: 'response_item';
    payload: {
        type: string;
        [key: string]: any;
    };
}
export interface TurnContextEvent extends BaseEvent {
    type: 'turn_context';
    payload: TurnContext;
}
export type TraceEvent = SessionMetaEvent | EventMsgEvent | ResponseItemEvent | TurnContextEvent | BaseEvent;
export interface DailyTokenUsage {
    date: string;
    input_tokens: number;
    cached_input_tokens: number;
    output_tokens: number;
    reasoning_output_tokens: number;
    total_tokens: number;
    sessions: number;
}
export interface TokenAnalysis {
    total: TokenUsage;
    daily: DailyTokenUsage[];
    sessions: number;
    dateRange: {
        start: string;
        end: string;
    };
    cacheHitRate: number;
    netUsage: number;
    peakDay: DailyTokenUsage | null;
    averageDaily: number;
    topModels: {
        model: string;
        total_tokens: number;
    }[];
}
export interface OptimizationSuggestion {
    category: string;
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    suggestion: string;
}
//# sourceMappingURL=types.d.ts.map