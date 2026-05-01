import React from 'react'
import styles from './StatsOverview.module.css'

export default function StatsOverview({ stats, isVisible }) {
  if (!isVisible) return null

  const items = [
    { label: '质量评分', value: stats.overallScore || '--', unit: '', color: 'cyan', icon: '◈' },
    { label: '发现问题', value: stats.issuesFound || 0, unit: '项', color: 'amber', icon: '⚠' },
    { label: '安全漏洞', value: stats.vulnerabilities || 0, unit: '个', color: 'red', icon: '🛡' },
    { label: '测试覆盖', value: stats.testCoverage || 0, unit: '%', color: 'purple', icon: '🧪' },
    { label: '重构改进', value: stats.changesCount || 0, unit: '项', color: 'green', icon: '⚡' },
    { label: '技术债务', value: stats.debtMinutes ? Math.round(stats.debtMinutes / 60) + 'h' : '--', unit: '', color: 'orange', icon: '⏱' },
  ]

  return (
    <div className={styles.overview}>
      {items.map((item, i) => (
        <div key={i} className={styles.stat} data-color={item.color} style={{ animationDelay: `${i * 50}ms` }}>
          <div className={styles.statIcon}>{item.icon}</div>
          <div className={styles.statBody}>
            <div className={styles.statValue}>
              {item.value}{item.unit}
            </div>
            <div className={styles.statLabel}>{item.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
