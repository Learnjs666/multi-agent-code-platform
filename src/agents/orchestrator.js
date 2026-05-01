// Multi-agent orchestration pipeline
import { callAgent } from './agentDefinitions.js'

export class AgentOrchestrator {
  constructor(onProgress) {
    this.onProgress = onProgress // callback(agentId, status, result)
  }

  async runPipeline(code) {
    const results = {}

    // Phase 1: Orchestrator analyzes and plans
    this.onProgress('orchestrator', 'running', null)
    try {
      const orchestratorResult = await callAgent('orchestrator', code)
      results.orchestrator = orchestratorResult
      this.onProgress('orchestrator', 'done', orchestratorResult)
    } catch (err) {
      this.onProgress('orchestrator', 'error', { error: err.message })
      results.orchestrator = { error: err.message }
    }

    // Phase 2: Run specialized agents in parallel
    const specialistAgents = ['scanner', 'refactor', 'security', 'test']
    
    await Promise.all(
      specialistAgents.map(async (agentId) => {
        this.onProgress(agentId, 'running', null)
        try {
          const orchestratorContext = results.orchestrator 
            ? `编排Agent分析结果: ${JSON.stringify(results.orchestrator).substring(0, 500)}`
            : ''
          const result = await callAgent(agentId, code, orchestratorContext)
          results[agentId] = result
          this.onProgress(agentId, 'done', result)
        } catch (err) {
          this.onProgress(agentId, 'error', { error: err.message })
          results[agentId] = { error: err.message }
        }
      })
    )

    return results
  }
}

// Calculate overall platform statistics from results
export function computeStats(results) {
  const stats = {
    overallScore: 0,
    issuesFound: 0,
    vulnerabilities: 0,
    testCoverage: 0,
    debtMinutes: 0,
    changesCount: 0
  }

  if (results.orchestrator && !results.orchestrator.error) {
    stats.overallScore = results.orchestrator.score || 0
  }

  if (results.scanner && !results.scanner.error) {
    stats.issuesFound = results.scanner.technicalDebt?.length || 0
    stats.debtMinutes = results.scanner.metrics?.technicalDebtMinutes || 0
  }

  if (results.security && !results.security.error) {
    stats.vulnerabilities = results.security.vulnerabilities?.length || 0
    stats.securityScore = results.security.securityScore || 0
  }

  if (results.test && !results.test.error) {
    stats.testCoverage = results.test.coverage?.estimated || 0
  }

  if (results.refactor && !results.refactor.error) {
    stats.changesCount = results.refactor.changes?.length || 0
  }

  return stats
}
