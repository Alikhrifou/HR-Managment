import api from './axios'

export const reportApi = {
  exportEmployeesExcel: () =>
    api.get('/api/reports/employees', {
      params: { format: 'xlsx' },
      responseType: 'blob',
    }),
  exportEmployeesPdf: () =>
    api.get('/api/reports/employees', {
      params: { format: 'pdf' },
      responseType: 'blob',
    }),
  exportLeavesExcel: (startDate: string, endDate: string) =>
    api.get('/api/reports/leaves', {
      params: { startDate, endDate },
      responseType: 'blob',
    }),
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  window.URL.revokeObjectURL(url)
}
