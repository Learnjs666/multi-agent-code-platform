import React, { useState } from 'react'
import styles from './CodeInput.module.css'

const SAMPLE_CODE = `// 示例：存在技术债务的JavaScript代码
function processUserData(data) {
  var result = [];
  for (var i = 0; i < data.length; i++) {
    if (data[i].age > 18) {
      if (data[i].country == 'CN') {
        if (data[i].verified == true) {
          // TODO: 需要优化这里
          var user = {};
          user.name = data[i].name;
          user.age = data[i].age;
          user.email = data[i].email;
          user.country = data[i].country;
          result.push(user);
        }
      }
    }
  }
  return result;
}

function getUserById(id) {
  // 硬编码数据库连接
  var db = mysql.connect("admin:password123@localhost/prod_db");
  var query = "SELECT * FROM users WHERE id = " + id;
  var rows = db.execute(query);
  if (rows.length > 0) {
    return rows[0];
  }
  return null;
}

function calculateTotal(items) {
  var total = 0;
  for (var i = 0; i < items.length; i++) {
    total = total + items[i].price * items[i].qty;
  }
  var tax = total * 0.08;
  var final = total + tax;
  return final;
}

// 重复代码
function validateEmail(email) {
  if (email == null) return false;
  if (email == '') return false;
  if (email.indexOf('@') == -1) return false;
  return true;
}

function validateUsername(username) {
  if (username == null) return false;
  if (username == '') return false;
  if (username.length < 3) return false;
  return true;
}`

export default function CodeInput({ onAnalyze, isRunning }) {
  const [code, setCode] = useState('')
  const [lineCount, setLineCount] = useState(0)

  const handleChange = (e) => {
    setCode(e.target.value)
    setLineCount(e.target.value.split('\n').length)
  }

  const loadSample = () => {
    setCode(SAMPLE_CODE)
    setLineCount(SAMPLE_CODE.split('\n').length)
  }

  const handleAnalyze = () => {
    if (code.trim()) onAnalyze(code)
  }

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitle}>
          <span className={styles.titleDot} />
          代码输入
        </div>
        <div className={styles.actions}>
          <span className={styles.lineCount}>{lineCount} 行</span>
          <button className={styles.sampleBtn} onClick={loadSample} disabled={isRunning}>
            加载示例
          </button>
          <button
            className={styles.clearBtn}
            onClick={() => { setCode(''); setLineCount(0) }}
            disabled={isRunning || !code}
          >
            清空
          </button>
        </div>
      </div>

      <div className={styles.editorWrapper}>
        <div className={styles.lineNumbers}>
          {Array.from({ length: Math.max(lineCount, 1) }, (_, i) => (
            <div key={i} className={styles.lineNum}>{i + 1}</div>
          ))}
        </div>
        <textarea
          className={styles.editor}
          value={code}
          onChange={handleChange}
          placeholder="// 粘贴你的代码到这里..."
          spellCheck={false}
          disabled={isRunning}
        />
      </div>

      <div className={styles.footer}>
        <div className={styles.hint}>
          支持所有主流语言 · 多Agent并行分析 · 自动生成PR描述
        </div>
        <button
          className={styles.analyzeBtn}
          onClick={handleAnalyze}
          disabled={isRunning || !code.trim()}
        >
          {isRunning ? (
            <>
              <span className={styles.spinner} />
              分析中...
            </>
          ) : (
            <>
              <span>▶</span>
              启动 Agent 分析
            </>
          )}
        </button>
      </div>
    </div>
  )
}
