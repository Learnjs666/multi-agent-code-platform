import React from 'react'
import styles from './Header.module.css'

export default function Header({ tokenCount, isRunning }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⚙</span>
          <div className={styles.logoText}>
            <span className={styles.logoMain}>MULTI-AGENT</span>
            <span className={styles.logoSub}>CODE QUALITY PLATFORM</span>
          </div>
        </div>
        <div className={styles.badge}>v1.0 · 多智能体协同</div>
      </div>

      <div className={styles.center}>
        {isRunning && (
          <div className={styles.runningIndicator}>
            <span className={styles.spinner} />
            <span>Agents 运行中...</span>
          </div>
        )}
      </div>

      <div className={styles.right}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>TOKEN 消耗</span>
          <span className={styles.statValue}>{tokenCount.toLocaleString()}</span>
        </div>
        <div className={styles.divider} />
        <div className={styles.statusDot} data-active={isRunning} />
        <span className={styles.statusText}>{isRunning ? 'ACTIVE' : 'READY'}</span>
      </div>
    </header>
  )
}
