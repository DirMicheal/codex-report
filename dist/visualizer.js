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
exports.generateVisualization = generateVisualization;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function formatNumber(num) {
    return Math.round(num).toLocaleString('zh-CN');
}
function formatPercentage(num) {
    return (num * 100).toFixed(2) + '%';
}
function getImpactColor(impact) {
    switch (impact) {
        case 'high': return '#ef4444';
        case 'medium': return '#f59e0b';
        case 'low': return '#10b981';
        default: return '#6b7280';
    }
}
function getImpactLabel(impact) {
    switch (impact) {
        case 'high': return '高';
        case 'medium': return '中';
        case 'low': return '低';
        default: return '未知';
    }
}
function generateVisualization(analysis, suggestions, outputPath) {
    const dailyLabels = JSON.stringify(analysis.daily.map(d => d.date));
    const dailyTotalTokens = JSON.stringify(analysis.daily.map(d => d.total_tokens));
    const dailyInputTokens = JSON.stringify(analysis.daily.map(d => d.input_tokens));
    const dailyOutputTokens = JSON.stringify(analysis.daily.map(d => d.output_tokens));
    const dailyCachedTokens = JSON.stringify(analysis.daily.map(d => d.cached_input_tokens));
    const modelLabels = JSON.stringify(analysis.topModels.map(m => m.model));
    const modelData = JSON.stringify(analysis.topModels.map(m => m.total_tokens));
    const suggestionsHtml = suggestions.map(s => `
    <div class="suggestion-card">
      <div class="suggestion-header">
        <span class="category-tag">${s.category}</span>
        <span class="impact-badge" style="background-color: ${getImpactColor(s.impact)}">
          ${getImpactLabel(s.impact)}影响
        </span>
      </div>
      <h3 class="suggestion-title">${s.title}</h3>
      <p class="suggestion-desc">${s.description}</p>
      <div class="suggestion-content">
        <strong>优化建议：</strong>
        <p>${s.suggestion}</p>
      </div>
    </div>
  `).join('');
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Codex Token 使用分析报告</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      padding: 20px;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      text-align: center;
      color: white;
      margin-bottom: 30px;
    }

    .header h1 {
      font-size: 2.5rem;
      margin-bottom: 10px;
    }

    .header p {
      opacity: 0.9;
      font-size: 1.1rem;
    }

    .date-range {
      display: inline-block;
      background: rgba(255, 255, 255, 0.2);
      padding: 8px 20px;
      border-radius: 20px;
      margin-top: 10px;
      font-size: 0.9rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }

    .stat-card {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-5px);
    }

    .stat-card .label {
      color: #6b7280;
      font-size: 0.9rem;
      margin-bottom: 8px;
    }

    .stat-card .value {
      font-size: 1.8rem;
      font-weight: 700;
      color: #1f2937;
    }

    .stat-card .sub-value {
      font-size: 0.85rem;
      color: #9ca3af;
      margin-top: 4px;
    }

    .stat-card.primary .value {
      color: #667eea;
    }

    .stat-card.success .value {
      color: #10b981;
    }

    .stat-card.warning .value {
      color: #f59e0b;
    }

    .stat-card.danger .value {
      color: #ef4444;
    }

    .charts-section {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 20px;
      margin-bottom: 30px;
    }

    @media (max-width: 768px) {
      .charts-section {
        grid-template-columns: 1fr;
      }
    }

    .chart-card {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
    }

    .chart-card h2 {
      font-size: 1.2rem;
      color: #1f2937;
      margin-bottom: 20px;
    }

    .chart-container {
      position: relative;
      height: 300px;
    }

    .section-title {
      color: white;
      font-size: 1.5rem;
      margin: 30px 0 20px 0;
    }

    .suggestions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 20px;
    }

    .suggestion-card {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      transition: transform 0.3s ease;
    }

    .suggestion-card:hover {
      transform: translateY(-3px);
    }

    .suggestion-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .category-tag {
      background: #e0e7ff;
      color: #4338ca;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .impact-badge {
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 500;
    }

    .suggestion-title {
      font-size: 1.1rem;
      color: #1f2937;
      margin-bottom: 8px;
    }

    .suggestion-desc {
      color: #6b7280;
      font-size: 0.9rem;
      margin-bottom: 16px;
      line-height: 1.5;
    }

    .suggestion-content {
      background: #f9fafb;
      padding: 16px;
      border-radius: 12px;
      font-size: 0.9rem;
      line-height: 1.6;
      color: #374151;
    }

    .suggestion-content strong {
      color: #1f2937;
    }

    .suggestion-content p {
      margin-top: 8px;
    }

    .table-card {
      background: white;
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
      margin-bottom: 30px;
    }

    .table-card h2 {
      font-size: 1.2rem;
      color: #1f2937;
      margin-bottom: 20px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
    }

    th, td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }

    th {
      background: #f9fafb;
      font-weight: 600;
      color: #374151;
      font-size: 0.9rem;
    }

    tr:hover {
      background: #f9fafb;
    }

    .footer {
      text-align: center;
      color: rgba(255, 255, 255, 0.7);
      margin-top: 40px;
      font-size: 0.9rem;
    }

    .tabs {
      display: flex;
      gap: 10px;
      margin-bottom: 20px;
    }

    .tab-btn {
      padding: 8px 16px;
      border: none;
      background: #e5e7eb;
      color: #374151;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
      transition: all 0.2s ease;
    }

    .tab-btn.active {
      background: #667eea;
      color: white;
    }

    .tab-content {
      display: none;
    }

    .tab-content.active {
      display: block;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 Codex Token 使用分析报告</h1>
      <p>全面分析您的 Codex Token 消耗情况</p>
      <div class="date-range">
        统计周期：${analysis.dateRange.start} 至 ${analysis.dateRange.end}
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card primary">
        <div class="label">总 Token 消耗量</div>
        <div class="value">${formatNumber(analysis.total.total_tokens)}</div>
        <div class="sub-value">${analysis.sessions} 个会话</div>
      </div>
      <div class="stat-card">
        <div class="label">输入 Token</div>
        <div class="value">${formatNumber(analysis.total.input_tokens)}</div>
        <div class="sub-value">占比 ${analysis.total.total_tokens > 0 ? formatPercentage(analysis.total.input_tokens / analysis.total.total_tokens) : '0%'}</div>
      </div>
      <div class="stat-card success">
        <div class="label">缓存命中 Token</div>
        <div class="value">${formatNumber(analysis.total.cached_input_tokens)}</div>
        <div class="sub-value">命中率 ${formatPercentage(analysis.cacheHitRate)}</div>
      </div>
      <div class="stat-card warning">
        <div class="label">输出 Token</div>
        <div class="value">${formatNumber(analysis.total.output_tokens)}</div>
        <div class="sub-value">占比 ${analysis.total.total_tokens > 0 ? formatPercentage(analysis.total.output_tokens / analysis.total.total_tokens) : '0%'}</div>
      </div>
      <div class="stat-card danger">
        <div class="label">推理输出 Token</div>
        <div class="value">${formatNumber(analysis.total.reasoning_output_tokens)}</div>
        <div class="sub-value">占输出 ${analysis.total.output_tokens > 0 ? formatPercentage(analysis.total.reasoning_output_tokens / analysis.total.output_tokens) : '0%'}</div>
      </div>
      <div class="stat-card primary">
        <div class="label">净用量</div>
        <div class="value">${formatNumber(analysis.netUsage)}</div>
        <div class="sub-value">输入-缓存 + 输出</div>
      </div>
    </div>

    <div class="charts-section">
      <div class="chart-card">
        <h2>📈 每日 Token 使用趋势</h2>
        <div class="tabs">
          <button class="tab-btn active" onclick="switchTab('total')">总量</button>
          <button class="tab-btn" onclick="switchTab('detail')">详细分类</button>
        </div>
        <div id="tab-total" class="tab-content active">
          <div class="chart-container">
            <canvas id="dailyTotalChart"></canvas>
          </div>
        </div>
        <div id="tab-detail" class="tab-content">
          <div class="chart-container">
            <canvas id="dailyDetailChart"></canvas>
          </div>
        </div>
      </div>
      <div class="chart-card">
        <h2>🥧 Token 构成分布</h2>
        <div class="chart-container">
          <canvas id="pieChart"></canvas>
        </div>
      </div>
    </div>

    ${analysis.topModels.length > 0 ? `
    <div class="table-card">
      <h2>🤖 模型使用排行</h2>
      <table>
        <thead>
          <tr>
            <th>排名</th>
            <th>模型名称</th>
            <th>消耗 Token</th>
            <th>占比</th>
          </tr>
        </thead>
        <tbody>
          ${analysis.topModels.map((m, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${m.model}</td>
              <td>${formatNumber(m.total_tokens)}</td>
              <td>${analysis.total.total_tokens > 0 ? formatPercentage(m.total_tokens / analysis.total.total_tokens) : '0%'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    ` : ''}

    ${analysis.peakDay ? `
    <div class="stats-grid">
      <div class="stat-card warning">
        <div class="label">📅 峰值日</div>
        <div class="value">${analysis.peakDay.date}</div>
        <div class="sub-value">${formatNumber(analysis.peakDay.total_tokens)} Token · ${analysis.peakDay.sessions} 个会话</div>
      </div>
      <div class="stat-card">
        <div class="label">📊 日均 Token</div>
        <div class="value">${formatNumber(analysis.averageDaily)}</div>
        <div class="sub-value">共 ${analysis.daily.length} 天</div>
      </div>
      <div class="stat-card success">
        <div class="label">💾 缓存节省</div>
        <div class="value">${formatNumber(analysis.total.cached_input_tokens)}</div>
        <div class="sub-value">相当于节省了 ${formatPercentage(analysis.cacheHitRate)} 的输入成本</div>
      </div>
    </div>
    ` : ''}

    <h2 class="section-title">💡 Token 优化建议</h2>
    <div class="suggestions-grid">
      ${suggestionsHtml}
    </div>

    <div class="footer">
      <p>由 codex-token-analyzer 生成 · ${new Date().toLocaleString('zh-CN')}</p>
    </div>
  </div>

  <script>
    const dailyLabels = ${dailyLabels};
    const dailyTotalTokens = ${dailyTotalTokens};
    const dailyInputTokens = ${dailyInputTokens};
    const dailyOutputTokens = ${dailyOutputTokens};
    const dailyCachedTokens = ${dailyCachedTokens};
    const modelLabels = ${modelLabels};
    const modelData = ${modelData};

    function switchTab(tabName) {
      document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
      
      event.target.classList.add('active');
      document.getElementById('tab-' + tabName).classList.add('active');
      
      if (tabName === 'total' && !window.totalChartInited) {
        initTotalChart();
        window.totalChartInited = true;
      } else if (tabName === 'detail' && !window.detailChartInited) {
        initDetailChart();
        window.detailChartInited = true;
      }
    }

    function initTotalChart() {
      const ctx = document.getElementById('dailyTotalChart').getContext('2d');
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: dailyLabels,
          datasets: [{
            label: '总 Token',
            data: dailyTotalTokens,
            borderColor: '#667eea',
            backgroundColor: 'rgba(102, 126, 234, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#667eea',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.05)'
              }
            },
            x: {
              grid: {
                display: false
              }
            }
          }
        }
      });
    }

    function initDetailChart() {
      const ctx = document.getElementById('dailyDetailChart').getContext('2d');
      new Chart(ctx, {
        type: 'line',
        data: {
          labels: dailyLabels,
          datasets: [
            {
              label: '输入 Token',
              data: dailyInputTokens,
              borderColor: '#3b82f6',
              backgroundColor: 'transparent',
              tension: 0.4,
              pointRadius: 3
            },
            {
              label: '输出 Token',
              data: dailyOutputTokens,
              borderColor: '#f59e0b',
              backgroundColor: 'transparent',
              tension: 0.4,
              pointRadius: 3
            },
            {
              label: '缓存 Token',
              data: dailyCachedTokens,
              borderColor: '#10b981',
              backgroundColor: 'transparent',
              tension: 0.4,
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom'
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(0, 0, 0, 0.05)'
              }
            },
            x: {
              grid: {
                display: false
              }
            }
          }
        }
      });
    }

    function initPieChart() {
      const ctx = document.getElementById('pieChart').getContext('2d');
      const inputNonCached = ${analysis.total.input_tokens - analysis.total.cached_input_tokens};
      
      new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['非缓存输入', '缓存输入', '输出', '推理输出'],
          datasets: [{
            data: [
              inputNonCached,
              ${analysis.total.cached_input_tokens},
              ${analysis.total.output_tokens - analysis.total.reasoning_output_tokens},
              ${analysis.total.reasoning_output_tokens}
            ],
            backgroundColor: [
              '#3b82f6',
              '#10b981',
              '#f59e0b',
              '#ef4444'
            ],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 15,
                usePointStyle: true
              }
            }
          }
        }
      });
    }

    document.addEventListener('DOMContentLoaded', function() {
      initTotalChart();
      window.totalChartInited = true;
      initPieChart();
    });
  </script>
</body>
</html>`;
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    fs.writeFileSync(outputPath, html, 'utf-8');
    return outputPath;
}
//# sourceMappingURL=visualizer.js.map