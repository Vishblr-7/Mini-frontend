// Simple client API that calls the backend. In demo mode this file provides a mock
// implementation to simulate the async summarisation workflow.

const useMock = true;

// In-memory jobs store (for mock mode)
const jobs = {};
let idCounter = 1;

async function uploadFile(formData) {
  if (useMock) {
    const id = `job-${idCounter++}`;
    jobs[id] = { status: 'queued', progress: 0, result: null };

    // simulate processing
    setTimeout(() => {
      jobs[id].status = 'processing';
      jobs[id].progress = 10;
    }, 800);
    let p = 10;
    const tick = setInterval(() => {
      p += Math.floor(Math.random() * 25) + 10;
      jobs[id].progress = Math.min(95, p);
      if (jobs[id].progress >= 95) {
        clearInterval(tick);
        jobs[id].status = 'done';
        jobs[id].progress = 100;
        jobs[id].result = {
          success: true,
          summary: {
            case_name: 'Demo v. State',
            court: 'Supreme Court',
            date: '2025-10-01',
            parties: ['Demo', 'State'],
            facts: 'Short demo facts',
            issues: ['Whether demo is valid'],
            statutes_cited: ['Demo Act 2020'],
            precedents_cited: [],
            ratio: 'Demo ratio',
            holding: 'In favour of demo',
            key_quotes: [],
            practical_takeaway: 'This is a demo',
          },
          sources: [
            { id: 's1', page: 1, text: 'This is a snippet from page 1', highlights: ['snippet'] },
            { id: 's2', page: 2, text: 'Important holding on page 2', highlights: ['holding'] },
          ],
        };
      }
    }, 800);

    return { jobId: id };
  }

  // Real backend path
  const resp = await fetch('/api/upload', { method: 'POST', body: formData });
  return resp.json();
}

async function getStatus(jobId) {
  if (useMock) {
    const j = jobs[jobId];
    if (!j) return { status: 'error', message: 'Job not found' };
    return { status: j.status, progress: j.progress };
  }
  const resp = await fetch(`/api/status/${jobId}`);
  return resp.json();
}

async function getResult(jobId) {
  if (useMock) {
    const j = jobs[jobId];
    if (!j) return { success: false, message: 'Job not found' };
    if (j.status !== 'done') return { success: false, message: 'Not ready' };
    return j.result;
  }
  const resp = await fetch(`/api/result/${jobId}`);
  return resp.json();
}

export { uploadFile, getStatus, getResult };
