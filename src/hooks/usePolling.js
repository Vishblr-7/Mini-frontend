import { useEffect, useRef, useState } from 'react'
import { getStatus, getResult } from '../services/api'

export default function usePolling(jobId, onDone, intervalMs = 1500) {
  const [status, setStatus] = useState(null)
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(null)

  const pollingRef = useRef(null)

  useEffect(() => {
    if (!jobId) return;
    let mounted = true
    pollingRef.current = setInterval(async () => {
      try {
        const s = await getStatus(jobId)
        if (!mounted) return
        setStatus(s.status)
        setMessage(s.message || '')
        if (typeof s.progress === 'number') setProgress(s.progress)
        if (s.status === 'done') {
          clearInterval(pollingRef.current)
          const res = await getResult(jobId)
          onDone && onDone(res)
        }
        if (s.status === 'error') {
          clearInterval(pollingRef.current)
          setError(s.message || 'Processing error')
        }
      } catch (e) {
        clearInterval(pollingRef.current)
        setError(e.message || 'Polling failed')
      }
    }, intervalMs)

    return () => {
      mounted = false
      clearInterval(pollingRef.current)
    }
  }, [jobId, intervalMs, onDone])

  return { status, progress, message, error }
}
