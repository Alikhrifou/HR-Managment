import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'
import { employeeApi, type EmployeeResponse } from '../api/employeeApi'
import { vacationApi, type VacationBalance } from '../api/vacationApi'
import { documentApi, type DocumentResponse } from '../api/documentApi'
import VacationBalanceCard from '../components/VacationBalanceCard'
import StatusBadge from '../components/StatusBadge'
import { KeyRound } from 'lucide-react'

export default function EmployeeProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { employeeId: myEmployeeId, role } = useAppSelector((s) => s.auth)
  const profileId = id ? Number(id) : myEmployeeId
  const navigate = useNavigate()

  const [employee, setEmployee] = useState<EmployeeResponse | null>(null)
  const [balance, setBalance] = useState<VacationBalance | null>(null)
  const [documents, setDocuments] = useState<DocumentResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingDoc, setUploadingDoc] = useState(false)
  const [docType, setDocType] = useState('CONTRACT')

  useEffect(() => {
    if (!profileId) return
    Promise.all([
      employeeApi.getById(profileId),
      vacationApi.getBalance(profileId),
      documentApi.getDocuments(profileId),
    ])
      .then(([empRes, balRes, docsRes]) => {
        setEmployee(empRes.data as unknown as EmployeeResponse)
        setBalance(balRes.data)
        setDocuments(docsRes.data)
      })
      .finally(() => setLoading(false))
  }, [profileId])

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !profileId) return
    setUploadingPhoto(true)
    try {
      const res = await documentApi.uploadProfilePhoto(profileId, file)
      // Use the returned presigned URL immediately; the stored DB path is not a valid URL
      setEmployee((prev) => prev ? { ...prev, profilePhotoUrl: res.data.photoUrl } as any : prev)
    } finally {
      setUploadingPhoto(false)
      // Reset input so same file can be re-selected
      e.target.value = ''
    }
  }

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !profileId) return
    setUploadingDoc(true)
    try {
      await documentApi.upload(profileId, file, docType)
      const docsRes = await documentApi.getDocuments(profileId)
      setDocuments(docsRes.data)
    } finally {
      setUploadingDoc(false)
    }
  }

  const handleDocDelete = async (docId: number) => {
    if (!confirm('Delete this document?')) return
    await documentApi.delete(docId)
    setDocuments((d) => d.filter((x) => x.id !== docId))
  }

  const handleDownload = async (docId: number, _fileName: string) => {
    const res = await documentApi.getDownloadUrl(docId)
    window.open(res.data.url, '_blank')
  }

  if (loading) return <div className="text-center py-10 text-gray-500">Loading profile...</div>
  if (!employee) return <div className="text-center py-10 text-red-500">Employee not found</div>

  const canEdit = role === 'DRH' || profileId === myEmployeeId
  const isOwnProfile = profileId === myEmployeeId

  return (
    <div className="space-y-6! p-3!">
      <div className="flex items-start justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Profil de l'employé</h1>
        {isOwnProfile && (
          <button
            onClick={() => navigate('/change-password')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer shadow-sm"
          >
            <KeyRound size={15} />
            Change Password
          </button>
        )}
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-xl shadow p-6 flex gap-6 items-start">
        <div className="relative p-2!">
          <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
            {(employee as any).profilePhotoUrl ? (
              <img src={(employee as any).profilePhotoUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl text-gray-400 font-bold">
                {employee.firstName?.[0]}{employee.lastName?.[0]}
              </span>
            )}
          </div>
          {canEdit && (
            <label className="absolute -bottom-1 -right-1 bg-blue-600 text-white rounded-full w-7 h-7 flex items-center justify-center cursor-pointer hover:bg-blue-700 text-xs">
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              {uploadingPhoto ? '...' : '✎'}
            </label>
          )}
        </div>
        <div className="flex-1 grid grid-cols-2 gap-3! p-2!">
          <ProfileField label="Prénom" value={employee.firstName} />
          <ProfileField label="Nom" value={employee.lastName} />
          <ProfileField label="Email" value={employee.email} />
          <ProfileField label="Téléphone" value={employee.phone} />
          <ProfileField label="Département" value={employee.departmentName} />
          <ProfileField label="Type de contrat" value={(employee as any).contractType} />
          <ProfileField label="Date de début" value={(employee as any).startDate} />
          <ProfileField label="Statut d'emploi">
            <StatusBadge status={employee.employmentStatus ?? 'ACTIVE'} />
          </ProfileField>
        </div>
      </div>

      {/* Vacation balance */}
      {balance && (
        <VacationBalanceCard
          employeeName={`${employee.firstName} ${employee.lastName}`}
          remainingDays={balance.remainingDays}
          accruedDays={balance.accruedDays}
          usedDays={balance.usedDays}
          annualDays={balance.annualDays}
        />
      )}

      {/* Documents */}
      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex items-center justify-between mb-4 p-3! m-2!">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Documents</h2>
          {canEdit && (
            <div className="flex items-center gap-2">
              <select value={docType} onChange={(e) => setDocType(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm">
                <option value="CONTRACT">Contrat</option>
                <option value="ID">Document d'identité</option>
                <option value="DIPLOMA">Diplôme</option>
                <option value="OTHER">Autre</option>
              </select>
              <label className="bg-blue-600 text-white px-3! py-1.5! rounded-lg text-xs font-medium cursor-pointer hover:bg-blue-700">
                <input type="file" onChange={handleDocUpload} className="hidden" />
                {uploadingDoc ? 'Téléchargement...' : '+ Télécharger'}
              </label>
            </div>
          )}
        </div>
        {documents.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Aucun document téléchargé</p>
        ) : (
          <ul className="divide-y">
            {documents.map((doc) => (
              <li key={doc.id} className="flex items-center justify-between py-3">
                <div>
                  <span className="text-sm font-medium text-gray-800">{doc.fileName}</span>
                  <span className="ml-2 text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{doc.docType}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleDownload(doc.id, doc.fileName)}
                    className="text-blue-600 hover:underline text-xs px-3! py-2!  border rounded-md cursor-pointer">Télécharger</button>
                  {canEdit && (
                    <button onClick={() => handleDocDelete(doc.id)}
                      className="text-red-500 hover:underline text-xs px-3! py-2! border rounded-md cursor-pointer">Supprimer</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function ProfileField({ label, value, children }: { label: string; value?: string | null; children?: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
      {children ?? <p className="text-sm font-medium text-gray-800 mt-0.5">{value ?? '—'}</p>}
    </div>
  )
}
