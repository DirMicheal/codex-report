#!/usr/bin/env node

import * as path from 'path';
import { parseTraceDirectory } from './parser';
import { analyzeTokenUsage } from './analyzer';
import { generateOptimizationSuggestions } from './optimizer';
import { generateVisualization } from './visualizer';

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
  console.log('=' .repeat(50));
  console.log(`📁 输入路径: ${inputPath}`);
  console.log(`📤 输出路径: ${OUTPUT_FILE}`);
  console.log('');

  try {
    console.log('🔍 正在解析轨迹文件...');
    const events = parseTraceDirectory(inputPath);
    console.log(`✅ 成功解析 ${events.length} 条事件记录`);

    console.log('📈 正在分析 Token 使用情况...');
    const analysis = analyzeTokenUsage(events);
    console.log(`✅ 分析完成，共 ${analysis.sessions} 个会话`);
    console.log(`   统计周期: ${analysis.dateRange.start} 至 ${analysis.dateRange.end}`);
    console.log(`   总 Token: ${analysis.total.total_tokens.toLocaleString()}`);
    console.log(`   缓存命中率: ${(analysis.cacheHitRate * 100).toFixed(2)}%`);

    console.log('💡 正在生成优化建议...');
    const suggestions = generateOptimizationSuggestions(analysis);
    console.log(`✅ 生成了 ${suggestions.length} 条优化建议`);

    console.log('🌐 正在生成可视化报告...');
    const outputPath = generateVisualization(analysis, suggestions, OUTPUT_FILE);
    console.log(`✅ 报告已生成: ${outputPath}`);

    console.log('');
    console.log('🎉 分析完成！');
    console.log('=' .repeat(50));
    console.log(`📊 总 Token 消耗: ${analysis.total.total_tokens.toLocaleString()}`);
    console.log(`💾 缓存节省: ${analysis.total.cached_input_tokens.toLocaleString()} Token (${(analysis.cacheHitRate * 100).toFixed(2)}%)`);
    console.log(`📈 净用量: ${analysis.netUsage.toLocaleString()} Token`);
    console.log('');
    console.log(`👉 请在浏览器中打开报告查看详细信息:`);
    console.log(`   file://${outputPath}`);

  } catch (error) {
    console.error('');
    console.error('❌ 错误:', (error as Error).message);
    console.error('');
    console.error('使用 --help 查看帮助信息');
    process.exit(1);
  }
}

main();
