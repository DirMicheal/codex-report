#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const path = __importStar(require("path"));
const parser_1 = require("./parser");
const analyzer_1 = require("./analyzer");
const optimizer_1 = require("./optimizer");
const visualizer_1 = require("./visualizer");
const OUTPUT_DIR = path.join(process.cwd(), 'codex-token-report');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'index.html');
function printHelp() {
    console.log(`
📊 codex-token-analyzer - Codex Token 使用分析工具

用法:
  codex-token-analyzer <轨迹文件路径>

描述:
  分析 Codex 轨迹文件中的 Token 使用情况，生成可视化报告网站，
  并提供 Token 优化建议。

参数:
  <轨迹文件路径>    Codex 轨迹文件或包含轨迹文件的目录路径
                    支持 .jsonl 格式的 rollout 文件

输出:
  报告将生成在当前目录下的 codex-token-report/index.html

示例:
  codex-token-analyzer ~/.codex/sessions
  codex-token-analyzer ./rollout-2024-01-01.jsonl
`);
}
function main() {
    const args = process.argv.slice(2);
    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        printHelp();
        process.exit(0);
    }
    const inputPath = args[0];
    console.log('📊 Codex Token 使用分析工具');
    console.log('='.repeat(50));
    console.log(`📁 输入路径: ${inputPath}`);
    console.log(`📤 输出路径: ${OUTPUT_FILE}`);
    console.log('');
    try {
        console.log('🔍 正在解析轨迹文件...');
        const events = (0, parser_1.parseTraceDirectory)(inputPath);
        console.log(`✅ 成功解析 ${events.length} 条事件记录`);
        console.log('📈 正在分析 Token 使用情况...');
        const analysis = (0, analyzer_1.analyzeTokenUsage)(events);
        console.log(`✅ 分析完成，共 ${analysis.sessions} 个会话`);
        console.log(`   统计周期: ${analysis.dateRange.start} 至 ${analysis.dateRange.end}`);
        console.log(`   总 Token: ${analysis.total.total_tokens.toLocaleString()}`);
        console.log(`   缓存命中率: ${(analysis.cacheHitRate * 100).toFixed(2)}%`);
        console.log('💡 正在生成优化建议...');
        const suggestions = (0, optimizer_1.generateOptimizationSuggestions)(analysis);
        console.log(`✅ 生成了 ${suggestions.length} 条优化建议`);
        console.log('🌐 正在生成可视化报告...');
        const outputPath = (0, visualizer_1.generateVisualization)(analysis, suggestions, OUTPUT_FILE);
        console.log(`✅ 报告已生成: ${outputPath}`);
        console.log('');
        console.log('🎉 分析完成！');
        console.log('='.repeat(50));
        console.log(`📊 总 Token 消耗: ${analysis.total.total_tokens.toLocaleString()}`);
        console.log(`💾 缓存节省: ${analysis.total.cached_input_tokens.toLocaleString()} Token (${(analysis.cacheHitRate * 100).toFixed(2)}%)`);
        console.log(`📈 净用量: ${analysis.netUsage.toLocaleString()} Token`);
        console.log('');
        console.log(`👉 请在浏览器中打开报告查看详细信息:`);
        console.log(`   file://${outputPath}`);
    }
    catch (error) {
        console.error('');
        console.error('❌ 错误:', error.message);
        console.error('');
        console.error('使用 --help 查看帮助信息');
        process.exit(1);
    }
}
main();
//# sourceMappingURL=index.js.map