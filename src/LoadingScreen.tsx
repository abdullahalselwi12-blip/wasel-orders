import { useEffect, useState } from 'react'
import './LoadingScreen.css'

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const start = Date.now()
    const duration = 3000

    const interval = window.setInterval(() => {
      const value = Math.min(100, ((Date.now() - start) / duration) * 100)
      setProgress(value)
    }, 30)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <div className="loading-screen" dir="rtl">
      <div className="loading-content">
        <div className="loading-logo">
          <span>و</span>
          <span>صّ</span>
          <span>ل</span>
        </div>

        <div className="loading-line"></div>

        <h1>وصّل</h1>
        <p>طلباتك... في طريقها إليك</p>

        <div className="loading-track">
          <div
            className="loading-progress"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="loading-footer">
          <span>جاري تجهيز لوحة الطلبات</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="loading-bottom">WASEL · ORDERS MANAGEMENT</div>
    </div>
  )
}
