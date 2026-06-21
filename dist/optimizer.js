"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOptimizationSuggestions = generateOptimizationSuggestions;
function generateOptimizationSuggestions(analysis) {
    const suggestions = [];
    if (analysis.cacheHitRate < 0.5 && analysis.total.input_tokens > 0) {
        suggestions.push({
            category: '缓存优化',
            title: '提升缓存命中率',
            description: `当前缓存命中率为 ${(analysis.cacheHitRate * 100).toFixed(2)}%，低于 50% 的健康水平。`,
            impact: 'high',
            suggestion: '尽量在同一会话中完成相关任务，利用上下文缓存；避免频繁开启新会话；保持工作目录的一致性。'
        });
    }
    else if (analysis.cacheHitRate >= 0.8) {
        suggestions.push({
            category: '缓存优化',
            title: '缓存表现优秀',
            description: `当前缓存命中率为 ${(analysis.cacheHitRate * 100).toFixed(2)}%，表现优秀。`,
            impact: 'low',
            suggestion: '继续保持良好的使用习惯，在同一会话中处理相关任务以维持高缓存命中率。'
        });
    }
    const outputRatio = analysis.total.input_tokens > 0
        ? analysis.total.output_tokens / analysis.total.input_tokens
        : 0;
    if (outputRatio > 0.3) {
        suggestions.push({
            category: '输出优化',
            title: '输出 Token 占比较高',
            description: `输出 Token 占输入 Token 的 ${(outputRatio * 100).toFixed(2)}%，可能存在不必要的长输出。`,
            impact: 'medium',
            suggestion: '在指令中明确要求简洁回复；对于代码生成，可以要求只输出关键部分而非完整文件；使用「简要总结」等指令控制输出长度。'
        });
    }
    if (analysis.total.reasoning_output_tokens > 0) {
        const reasoningRatio = analysis.total.output_tokens > 0
            ? analysis.total.reasoning_output_tokens / analysis.total.output_tokens
            : 0;
        if (reasoningRatio > 0.5) {
            suggestions.push({
                category: '推理优化',
                title: '推理 Token 消耗较高',
                description: `推理 Token 占输出 Token 的 ${(reasoningRatio * 100).toFixed(2)}%，深度思考消耗较多资源。`,
                impact: 'medium',
                suggestion: '对于简单任务，可在提示中要求「快速回答」或「不需要深度思考」；复杂任务保留深度思考以确保质量。'
            });
        }
    }
    if (analysis.sessions > 0 && analysis.daily.length > 0) {
        const avgTokensPerSession = analysis.total.total_tokens / analysis.sessions;
        if (avgTokensPerSession > 50000) {
            suggestions.push({
                category: '会话管理',
                title: '单会话 Token 消耗过高',
                description: `平均每会话消耗 ${Math.round(avgTokensPerSession).toLocaleString()} Token，会话可能过长。`,
                impact: 'medium',
                suggestion: '对于大型任务，考虑拆分为多个子任务分别处理；定期开启新会话以避免上下文无限增长。'
            });
        }
    }
    if (analysis.peakDay && analysis.averageDaily > 0) {
        const peakRatio = analysis.peakDay.total_tokens / analysis.averageDaily;
        if (peakRatio > 3) {
            suggestions.push({
                category: '使用模式',
                title: '使用量波动较大',
                description: `峰值日（${analysis.peakDay.date}）消耗量是日均的 ${peakRatio.toFixed(1)} 倍。`,
                impact: 'low',
                suggestion: '如果峰值日有大型任务，可考虑分阶段完成；合理规划任务，避免单日 Token 消耗过高。'
            });
        }
    }
    if (analysis.topModels.length > 1) {
        suggestions.push({
            category: '模型选择',
            title: '多模型混合使用',
            description: `检测到 ${analysis.topModels.length} 个不同模型的使用记录。`,
            impact: 'low',
            suggestion: '简单任务优先使用轻量模型；复杂任务再使用高级模型；根据任务难度选择合适的模型可以优化成本。'
        });
    }
    if (analysis.total.input_tokens > 100000) {
        suggestions.push({
            category: '输入优化',
            title: '输入 Token 量较大',
            description: `总输入 Token 达到 ${analysis.total.input_tokens.toLocaleString()}，可能包含大量冗余上下文。`,
            impact: 'medium',
            suggestion: '定期清理不需要的上下文；使用 .gitignore 或 .codexignore 排除无关文件；按需提供文件而非一次性全部加载。'
        });
    }
    if (suggestions.length === 0) {
        suggestions.push({
            category: '总体评估',
            title: 'Token 使用健康',
            description: '当前 Token 使用模式健康，暂无明显优化空间。',
            impact: 'low',
            suggestion: '继续保持良好的使用习惯，定期监控 Token 使用情况。'
        });
    }
    const impactOrder = { high: 0, medium: 1, low: 2 };
    suggestions.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);
    return suggestions;
}
//# sourceMappingURL=optimizer.js.map