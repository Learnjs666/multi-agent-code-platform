import React from 'react'
import { AGENTS } from '../agents/agentDefinitions.js'
import styles from './AgentPipeline.module.css'

const STATUS_ICONS = {
  idle: '○',
  running: '◉',
  done: '●',
  error: '✕'
}

export default function AgentPipeline({ agentStatuses, results }) {
  const agents = ['orchestrator', 'scanner', 'refactor', 'security', 'test']

  return (
    <div className={styles.pipeline}>
      <div className={styles.header}>
        <span className={styles.title}>AGENT PIPELINE</span>
        <span className={styles.subtitle}>多智能体协同流水线</span>
      </div>

      <div className={styles.flow}>
        {agents.map((agentId, idx) => {
          const agent = AGENTS[agentId]
          const status = agentStatuses[agentId] || 'idle'
          const isOrchestrator = agentId === 'orchestrator'

          return (
            <React.Fragment key={agentId}>
              <div className={styles.agentNode} data-status={status}>
                <div className={styles.nodeTop}>
                  <span className={styles.nodeIcon}>{agent.icon}</span>
                  <span className={styles.statusIndicator} data-status={status}>
                    {status === 'running' ? <span className={styles.spinnerDot} /> : STATUS_ICONS[status]}
                  </span>
                </div>
                <div className={styles.nodeName}>{agent.name}</div>
                <div className={styles.nodeRole}>{agent.role}</div>
                {status === 'done' && results[agentId] && !results[agentId].error && (
                  <div className={styles.nodeResult}>
                    {agentId === 'scanner' && results.scanner.technicalDebt && (
                      <span>{results.scanner.technicalDebt.length} 问题</span>
                    )}
                    {agentId === 'security' && results.security.vulnerabilities && (
                      <span>{results.security.vulnerabilities.length} 漏洞</span>
                    )}
                    {agentId === 'test' && results.test.testCases && (
                      <span>{results.test.testCases.length} 测试</span>
                    )}
                    {agentId === 'refactor' && results.refactor.changes && (
                      <span>{results.refactor.changes.length} 改进</span>
                    )}
                    {agentId === 'orchestrator' && results.orchestrator.score != null && (
                      <span>评分 {results.orchestrator.score}</span>
                    )}
                  </div>
                )}
                {status === 'error' && (
                  <div className={styles.nodeError}>失败</div>
                )}
              </div>

              {idx < agents.length - 1 && (
                <div className={styles.connector} data-active={status === 'done' || status === 'running'}>
                  {isOrchestrator ? (
                    <div className={styles.splitConnector}>
                      <div className={styles.connectorLine} />
                      <span className={styles.connectorLabel}>并行</span>
                    </div>
                  ) : (
                    <div className={styles.connectorLine} />
                  )}
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>

      {/* Token flow visualization */}
      <div className={styles.tokenFlow}>
        <div className={styles.tokenLabel}>实时数据流</div>
        <div className={styles.tokenBar}>
          {agents.map((agentId) => {
            const status = agentStatuses[agentId] || 'idle'
            return (
              <div
                key={agentId}
                className={styles.tokenSegment}
                data-status={status}
                style={{ '--color': AGENTS[agentId].color }}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
