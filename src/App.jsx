import React, { useState, useRef, useCallback } from 'react'
import Header from './components/Header.jsx'
import CodeInput from './components/CodeInput.jsx'
import AgentPipeline from './components/AgentPipeline.jsx'
import ResultsPanel from './components/ResultsPanel.jsx'
import StatsOverview from './components/StatsOverview.jsx'
import { AgentOrchestrator, computeStats } from './agents/orchestrator.js'
import styles from './App.module.css'

export default function App() {
  const [isRunning, setIsRunning] = useState(false)
  const [agentStatuses, setAgentStatuses] = useState({})
  const [results, setResults] = useState({})
  const [tokenCount, setTokenCount] = useState(0)
  const [hasResults, setHasResults] = useState(false)
  const orchestratorRef = useRef(null)

  const handleProgress = useCallback((agentId, status, result) => {
    setAgentStatuses(prev => ({ ...prev, [agentId]: status }))
    if (result && status === 'done') {
      setResults(prev => ({ ...prev, [agentId]: result }))
      // Estimate tokens (rough estimate: ~4 chars per token)
      const resultStr = JSON.stringify(result)
      setTokenCount(prev => prev + Math.round(resultStr.length / 4))
    }
  }, [])

  const handleAnalyze = useCallback(async (code) => {
    setIsRunning(true)
    setHasResults(false)
    setResults({})
    setAgentStatuses({})
    setTokenCount(0)

    const orchestrator = new AgentOrchestrator(handleProgress)
    orchestratorRef.current = orchestrator

    // Estimate input tokens
    setTokenCount(Math.round(code.length / 4))

    try {
      const allResults = await orchestrator.runPipeline(code)
      setResults(allResults)
      setHasResults(true)
    } catch (err) {
      console.error('Pipeline error:', err)
    } finally {
      setIsRunning(false)
    }
  }, [handleProgress])

  const stats = computeStats(results)

  return (
    <div className={styles.app}>
      <Header tokenCount={tokenCount} isRunning={isRunning} />

      <main className={styles.main}>
        {/* Stats bar - shown when results available */}
        {hasResults && (
          <div className={styles.statsBar}>
            <StatsOverview stats={stats} isVisible={hasResults} />
          </div>
        )}

        <div className={styles.workspace}>
          {/* Left: Input + Pipeline */}
          <div className={styles.leftPanel}>
            <div className={styles.codeInputWrapper}>
              <CodeInput onAnalyze={handleAnalyze} isRunning={isRunning} />
            </div>
            <div className={styles.pipelineWrapper}>
              <AgentPipeline agentStatuses={agentStatuses} results={results} />
            </div>
          </div>

          {/* Right: Results */}
          <div className={styles.rightPanel}>
            <ResultsPanel results={results} agentStatuses={agentStatuses} />
          </div>
        </div>
      </main>

      {/* Background grid effect */}
      <div className={styles.bgGrid} aria-hidden="true" />
    </div>
  )
}
