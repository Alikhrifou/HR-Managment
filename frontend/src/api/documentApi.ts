import api from './axios'

export interface DocumentResponse {
  id: number
  employeeId: number
  docType: string
  fileName: string
  fileUrl: string
  uploadedByName: string | null
  uploadedAt: string
}

export const documentApi = {
  upload: (employeeId: number, file: File, docType: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('docType', docType)
    return api.post<DocumentResponse>(`/api/documents/upload/${employeeId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  getDocuments: (employeeId: number) =>
    api.get<DocumentResponse[]>(`/api/documents/employee/${employeeId}`),
  getDownloadUrl: (docId: number) =>
    api.get<{ url: string }>(`/api/documents/${docId}/download`),
  delete: (docId: number) => api.delete(`/api/documents/${docId}`),
  uploadProfilePhoto: (employeeId: number, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.put<{ photoUrl: string }>(`/api/employees/${employeeId}/profile-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
