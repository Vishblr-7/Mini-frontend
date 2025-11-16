export const safeFilename = (name) => name.replace(/[^a-z0-9._-]/gi, '_')

export const validateFile = (f) => {
  if (!f) return 'No file selected.'
  const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain']
  if (!allowed.includes(f.type) && !f.name.match(/\.(pdf|docx|txt)$/i)) return 'Unsupported file type. Use PDF, DOCX or TXT.'
  if (f.size > 50 * 1024 * 1024) return 'File too large (limit 50MB).'
  return null
}
