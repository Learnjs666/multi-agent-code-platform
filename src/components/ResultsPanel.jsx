import React, { useState } from 'react'
import { AGENTS } from '../agents/agentDefinitions.js'
import styles from './ResultsPanel.module.css'

const SEVERITY_COLORS = {
  critical: '#ff4757',
  high: '#ff6b35',
  medium: '#ffb800',
  low: '#00d4ff',
  info: '#8888aa'
}

const SEVERITY_LABELS = {
  critical: '严重',
  high: '高危',
  medium: '中危',
  low: '低危',
  info: '提示'
}

export default function ResultsPanel({ results, agentStatuses }) {
  const [activeTab, setActiveTab] = useState('orchestrator')
  const [showFullCode, setShowFullCode] = useState(false)

  const tabs = ['orchestrator', 'scanner', 'security', 'refactor', 'test']

  return (
    <div className={styles.panel}>
      <div className={styles.tabs}>
        {tabs.map(agentId => {
          const agent = AGENTS[agentId]
          const status = agentStatuses[agentId] || 'idle'
          return (
            <button
              key={agentId}
              className={styles.tab}
              data-active={activeTab === agentId}
              data-status={status}
              onClick={() => setActiveTab(agentId)}
            >
              <span className={styles.tabIcon}>{agent.icon}</span>
              <span className={styles.tabName}>{agent.name}</span>
              {status === 'running' && <span className={styles.tabSpinner} />}
              {status === 'done' && <span className={styles.tabDone}>✓</span>}
              {status === 'error' && <span className={styles.tabError}>!</span>}
            </button>
          )
        })}
      </div>

      <div className={styles.content}>
        {activeTab === 'orchestrator' && (
          <OrchestratorResult data={results.orchestrator} status={agentStatuses.orchestrator} />
        )}
        {activeTab === 'scanner' && (
          <ScannerResult data={results.scanner} status={agentStatuses.scanner} />
        )}
        {activeTab === 'security' && (
          <SecurityResult data={results.security} status={agentStatuses.security} />
        )}
        {activeTab === 'refactor' && (
          <RefactorResult data={results.refactor} status={agentStatuses.refactor} showFull={showFullCode} setShowFull={setShowFullCode} />
        )}
        {activeTab === 'test' && (
          <TestResult data={results.test} status={agentStatuses.test} />
        )}
      </div>
    </div>
  )
}

function EmptyState({ status, agentName }) {
  if (status === 'running') {
    return (
      <div className={styles.emptyState}>
        <div className={styles.loadingRing} />
        <p>{agentName} 分析中...</p>
        <span>正在进行长链推理</span>
      </div>
    )
  }
  return (
    <div className={styles.emptyState}>
      <span className={styles.emptyIcon}>⟳</span>
      <p>等待分析</p>
      <span>点击「启动 Agent 分析」开始</span>
    </div>
  )
}

function OrchestratorResult({ data, status }) {
  if (!data || data.parseError) return <EmptyState status={status} agentName="编排 Agent" />

  return (
    <div className={styles.resultContent}>
      <div className={styles.scoreBlock}>
        <div className={styles.scoreBig} style={{ '--score-color': data.score >= 70 ? '#00ff9d' : data.score >= 40 ? '#ffb800' : '#ff4757' }}>
          {data.score || '--'}
        </div>
        <div className={styles.scoreLabel}>代码质量评分</div>
      </div>

      <div className={styles.infoGrid}>
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>语言检测</span>
          <span className={styles.infoValue}>{data.language || '未知'}</span>
        </div>
        <div className={styles.infoItem}>
          <span className={styles.infoLabel}>代码行数</span>
          <span className={styles.infoValue}>{data.totalLines || '--'}</span>
        </div>
      </div>

      {data.summary && (
        <div className={styles.summaryBlock}>
          <div className={styles.sectionLabel}>总体评估</div>
          <p className={styles.summaryText}>{data.summary}</p>
        </div>
      )}

      {data.issues && data.issues.length > 0 && (
        <div className={styles.issuesSummary}>
          <div className={styles.sectionLabel}>问题分布</div>
          <div className={styles.issueList}>
            {data.issues.map((issue, i) => (
              <div key={i} className={styles.issueChip} data-severity={issue.severity}>
                <span style={{ color: SEVERITY_COLORS[issue.severity] || '#aaa' }}>
                  {issue.type}
                </span>
                <span className={styles.issueCount}>{issue.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.recommendation && (
        <div className={styles.recommendBlock}>
          <div className={styles.sectionLabel}>💡 改进建议</div>
          <p className={styles.recommendText}>{data.recommendation}</p>
        </div>
      )}

      {data.tasks && data.tasks.length > 0 && (
        <div className={styles.tasksBlock}>
          <div className={styles.sectionLabel}>任务分配</div>
          {data.tasks.map((task, i) => (
            <div key={i} className={styles.taskItem}>
              <span className={styles.taskAgent}>{AGENTS[task.agent]?.icon} {AGENTS[task.agent]?.name}</span>
              <span className={styles.taskDesc}>{task.task}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ScannerResult({ data, status }) {
  if (!data || data.parseError) return <EmptyState status={status} agentName="扫描 Agent" />

  return (
    <div className={styles.resultContent}>
      {data.metrics && (
        <div className={styles.metricsGrid}>
          <div className={styles.metric}>
            <div className={styles.metricValue} style={{ color: '#00d4ff' }}>{data.metrics.complexity || '--'}</div>
            <div className={styles.metricLabel}>圈复杂度</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricValue} style={{ color: '#ffb800' }}>{data.metrics.duplication != null ? data.metrics.duplication + '%' : '--'}</div>
            <div className={styles.metricLabel}>重复率</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricValue} style={{ color: '#00ff9d' }}>{data.metrics.maintainability || '--'}</div>
            <div className={styles.metricLabel}>可维护性</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricValue} style={{ color: '#ff6b35' }}>{data.metrics.technicalDebtMinutes != null ? Math.round(data.metrics.technicalDebtMinutes / 60) + 'h' : '--'}</div>
            <div className={styles.metricLabel}>技术债务</div>
          </div>
        </div>
      )}

      <div className={styles.sectionLabel}>技术债务明细 ({data.technicalDebt?.length || 0} 项)</div>
      <div className={styles.debtList}>
        {(data.technicalDebt || []).map((item, i) => (
          <div key={i} className={styles.debtItem} data-severity={item.severity}>
            <div className={styles.debtHeader}>
              <span className={styles.debtId}>{item.id}</span>
              <span className={styles.debtSeverity} style={{ color: SEVERITY_COLORS[item.severity] || '#aaa' }}>
                {SEVERITY_LABELS[item.severity] || item.severity}
              </span>
              <span className={styles.debtType}>{item.type}</span>
              {item.line && <span className={styles.debtLine}>L{item.line}</span>}
              <span className={styles.debtEffort}>{item.effort}</span>
            </div>
            <p className={styles.debtDesc}>{item.description}</p>
            {item.impact && <p className={styles.debtImpact}>影响：{item.impact}</p>}
          </div>
        ))}
      </div>

      {data.hotspots && data.hotspots.length > 0 && (
        <>
          <div className={styles.sectionLabel}>热点区域</div>
          {data.hotspots.map((h, i) => (
            <div key={i} className={styles.hotspot}>⚠ {h}</div>
          ))}
        </>
      )}

      {data.summary && <div className={styles.summaryText}>{data.summary}</div>}
    </div>
  )
}

function SecurityResult({ data, status }) {
  if (!data || data.parseError) return <EmptyState status={status} agentName="安全 Agent" />

  const criticalCount = (data.vulnerabilities || []).filter(v => v.severity === 'critical').length
  const highCount = (data.vulnerabilities || []).filter(v => v.severity === 'high').length

  return (
    <div className={styles.resultContent}>
      <div className={styles.securityScore}>
        <div className={styles.scoreBig} style={{ '--score-color': data.securityScore >= 70 ? '#00ff9d' : data.securityScore >= 40 ? '#ffb800' : '#ff4757' }}>
          {data.securityScore || '--'}
        </div>
        <div className={styles.scoreLabel}>安全评分</div>
        <div className={styles.securityBadges}>
          {criticalCount > 0 && <span className={styles.badge} style={{ background: 'rgba(255,71,87,0.2)', color: '#ff4757', border: '1px solid #ff4757' }}>{criticalCount} 严重</span>}
          {highCount > 0 && <span className={styles.badge} style={{ background: 'rgba(255,107,53,0.2)', color: '#ff6b35', border: '1px solid #ff6b35' }}>{highCount} 高危</span>}
        </div>
      </div>

      {data.owasp && data.owasp.length > 0 && (
        <>
          <div className={styles.sectionLabel}>OWASP 关联</div>
          <div className={styles.owaspList}>
            {data.owasp.map((o, i) => <span key={i} className={styles.owaspTag}>{o}</span>)}
          </div>
        </>
      )}

      <div className={styles.sectionLabel}>漏洞详情 ({data.vulnerabilities?.length || 0} 项)</div>
      <div className={styles.vulnList}>
        {(data.vulnerabilities || []).map((vuln, i) => (
          <div key={i} className={styles.vulnItem}>
            <div className={styles.vulnHeader}>
              <span className={styles.vulnId}>{vuln.id}</span>
              <span className={styles.vulnSeverity} style={{ background: SEVERITY_COLORS[vuln.severity] + '22', color: SEVERITY_COLORS[vuln.severity], border: `1px solid ${SEVERITY_COLORS[vuln.severity]}` }}>
                {SEVERITY_LABELS[vuln.severity] || vuln.severity}
              </span>
              {vuln.cwe && <span className={styles.cwe}>{vuln.cwe}</span>}
              <span className={styles.vulnType}>{vuln.type}</span>
            </div>
            <p className={styles.vulnDesc}>{vuln.description}</p>
            {vuln.exploit && <p className={styles.vulnExploit}>攻击场景：{vuln.exploit}</p>}
            {vuln.fix && <div className={styles.vulnFix}>修复：{vuln.fix}</div>}
          </div>
        ))}
      </div>

      {data.secureCodeSuggestion && (
        <>
          <div className={styles.sectionLabel}>修复代码示例</div>
          <pre className={styles.codeBlock}>{data.secureCodeSuggestion}</pre>
        </>
      )}
    </div>
  )
}

function RefactorResult({ data, status, showFull, setShowFull }) {
  const [activeChange, setActiveChange] = useState(0)
  if (!data || data.parseError) return <EmptyState status={status} agentName="重构 Agent" />

  return (
    <div className={styles.resultContent}>
      {data.improvements && (
        <div className={styles.metricsGrid}>
          <div className={styles.metric}>
            <div className={styles.metricValue} style={{ color: '#00ff9d' }}>+{data.improvements.readability || '--'}%</div>
            <div className={styles.metricLabel}>可读性</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricValue} style={{ color: '#00d4ff' }}>+{data.improvements.maintainability || '--'}%</div>
            <div className={styles.metricLabel}>可维护性</div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricValue} style={{ color: '#ffb800' }}>+{data.improvements.performance || '--'}%</div>
            <div className={styles.metricLabel}>性能</div>
          </div>
        </div>
      )}

      {data.prDescription && (
        <div className={styles.prBlock}>
          <div className={styles.prTitle}>📋 PR 描述</div>
          <p>{data.prDescription}</p>
        </div>
      )}

      {data.designPatterns && data.designPatterns.length > 0 && (
        <div className={styles.patternList}>
          {data.designPatterns.map((p, i) => <span key={i} className={styles.patternTag}>{p}</span>)}
        </div>
      )}

      {data.changes && data.changes.length > 0 && (
        <>
          <div className={styles.sectionLabel}>变更详情 ({data.changes.length} 项)</div>
          <div className={styles.changeNavList}>
            {data.changes.map((c, i) => (
              <button key={i} className={styles.changeNavItem} data-active={activeChange === i} onClick={() => setActiveChange(i)}>
                {c.type}
              </button>
            ))}
          </div>
          {data.changes[activeChange] && (
            <div className={styles.changeDetail}>
              <div className={styles.changeType}>{data.changes[activeChange].type}</div>
              <p className={styles.changeDesc}>{data.changes[activeChange].description}</p>
              <div className={styles.diffBlock}>
                <div className={styles.diffBefore}>
                  <span className={styles.diffLabel}>Before</span>
                  <pre>{data.changes[activeChange].before}</pre>
                </div>
                <div className={styles.diffAfter}>
                  <span className={styles.diffLabel}>After</span>
                  <pre>{data.changes[activeChange].after}</pre>
                </div>
              </div>
              <div className={styles.changeBenefit}>✓ {data.changes[activeChange].benefit}</div>
            </div>
          )}
        </>
      )}

      {data.refactoredCode && (
        <>
          <div className={styles.sectionLabel} style={{ marginTop: '16px' }}>
            重构后代码
            <button className={styles.toggleBtn} onClick={() => setShowFull(!showFull)}>
              {showFull ? '收起' : '展开'}
            </button>
          </div>
          {showFull && <pre className={styles.codeBlock}>{data.refactoredCode}</pre>}
        </>
      )}
    </div>
  )
}

function TestResult({ data, status }) {
  const [showCode, setShowCode] = useState(false)
  if (!data || data.parseError) return <EmptyState status={status} agentName="测试 Agent" />

  return (
    <div className={styles.resultContent}>
      {data.coverage && (
        <div className={styles.coverageBlock}>
          <div className={styles.coverageBar}>
            <div className={styles.coverageLabel}>总体覆盖率</div>
            <div className={styles.coverageTrack}>
              <div className={styles.coverageFill} style={{ width: `${data.coverage.estimated || 0}%` }} />
            </div>
            <div className={styles.coverageValue}>{data.coverage.estimated || 0}%</div>
          </div>
          <div className={styles.coverageDetails}>
            <span>分支 {data.coverage.branches || 0}%</span>
            <span>函数 {data.coverage.functions || 0}%</span>
          </div>
        </div>
      )}

      <div className={styles.testFramework}>
        框架: <strong>{data.testFramework || '自动检测'}</strong>
        {data.mockStrategy && <span className={styles.mockStrategy}> · {data.mockStrategy}</span>}
      </div>

      <div className={styles.sectionLabel}>测试用例 ({data.testCases?.length || 0} 个)</div>
      <div className={styles.testCaseList}>
        {(data.testCases || []).map((tc, i) => (
          <div key={i} className={styles.testCase}>
            <div className={styles.testCaseHeader}>
              <span className={styles.testCaseName}>{tc.name}</span>
              <span className={styles.testCaseType}>{tc.type}</span>
            </div>
            <p className={styles.testCaseDesc}>{tc.description}</p>
            {tc.coverage && <p className={styles.testCaseCoverage}>覆盖路径：{tc.coverage}</p>}
          </div>
        ))}
      </div>

      {data.summary && <div className={styles.summaryText}>{data.summary}</div>}

      {data.testCode && (
        <>
          <div className={styles.sectionLabel}>
            测试代码
            <button className={styles.toggleBtn} onClick={() => setShowCode(!showCode)}>
              {showCode ? '收起' : '展开'}
            </button>
          </div>
          {showCode && <pre className={styles.codeBlock}>{data.testCode}</pre>}
        </>
      )}
    </div>
  )
}
