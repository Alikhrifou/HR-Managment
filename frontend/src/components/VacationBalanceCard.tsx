interface Props {
  employeeName: string
  remainingDays: number
  accruedDays: number
  usedDays: number
  annualDays: number
}

export default function VacationBalanceCard({ employeeName, remainingDays, accruedDays, usedDays, annualDays }: Props) {
  const usedPercent = annualDays > 0 ? Math.round((usedDays / annualDays) * 100) : 0

  return (
    <div className="bg-white rounded-xl shadow p-6!">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
        Solde de congés — {employeeName}
      </h3>
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <p className="text-3xl font-bold text-blue-600">{remainingDays}</p>
          <p className="text-xs text-gray-500 mt-1">Restants</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-green-600">{accruedDays}</p>
          <p className="text-xs text-gray-500 mt-1">Acquis</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-orange-500">{usedDays}</p>
          <p className="text-xs text-gray-500 mt-1">Utilisés</p>
        </div>
      </div>
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Utilisés</span>
          <span>{usedPercent}% de {annualDays} jours</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: `${Math.min(usedPercent, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
