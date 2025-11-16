// Optional Express mock server to mimic backend endpoints. Run with: node mock-server.js
const express = require('express')
const multer = require('multer')
const app = express()
const upload = multer()
const port = process.env.PORT || 4000

const jobs = {}
let idCounter = 1

app.post('/api/upload', upload.single('file'), (req, res) => {
  const id = `job-${idCounter++}`
  jobs[id] = { status: 'queued', progress: 0 }
  setTimeout(() => { jobs[id].status = 'processing'; jobs[id].progress = 10 }, 500)
  let p = 10
  const tick = setInterval(() => {
    p += Math.floor(Math.random() * 25) + 10
    jobs[id].progress = Math.min(95, p)
    if (jobs[id].progress >= 95) {
      clearInterval(tick)
      jobs[id].status = 'done'
      jobs[id].progress = 100
      jobs[id].result = {
        success: true,
        summary: { case_name: 'Demo v State', court: 'Demo Court' },
        sources: [{ id: 's1', page: 1, text: 'Demo snippet' }]
      }
    }
  }, 800)
  res.json({ jobId: id })
})

app.get('/api/status/:id', (req, res) => {
  const j = jobs[req.params.id]
  if (!j) return res.status(404).json({ status: 'error', message: 'Not found' })
  res.json({ status: j.status, progress: j.progress })
})

app.get('/api/result/:id', (req, res) => {
  const j = jobs[req.params.id]
  if (!j) return res.status(404).json({ success: false, message: 'Not found' })
  if (j.status !== 'done') return res.json({ success: false, message: 'Not ready' })
  res.json(j.result)
})




app.listen(port, () => console.log(`Mock server listening on http://localhost:${port}`))
