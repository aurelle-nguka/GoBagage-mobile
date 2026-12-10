export const CAD_TO_XAF_RATE = 450 // 1 CAD ≈ 450 FCFA
export const USD_TO_XAF_RATE = 600 // 1 USD ≈ 600 FCFA
export const EUR_TO_XAF_RATE = 655.957 // 1 EUR = 655.957 FCFA

export const formatCAD = (amount: number = 0): string => {
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency: 'CAD',
  }).format(safeAmount)
}

export const formatXAF = (amount: number = 0): string => {
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0
  return `${Math.round(safeAmount).toLocaleString('fr-FR')} FCFA`
}

export const formatCurrency = (
  amount: number = 0,
  currency = 'CAD',
): string => {
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0
  if (currency === 'XAF') {
    return formatXAF(safeAmount)
  }
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency,
  }).format(safeAmount)
}

export const convertCadToXaf = (amountCad: number = 0): number => {
  const safe = typeof amountCad === 'number' && !isNaN(amountCad) ? amountCad : 0
  return Math.round(safe * CAD_TO_XAF_RATE)
}

export const convertXafToCad = (amountXaf: number = 0): number => {
  const safe = typeof amountXaf === 'number' && !isNaN(amountXaf) ? amountXaf : 0
  return Math.round((safe / CAD_TO_XAF_RATE) * 100) / 100
}

export const calculateCommission = (
  amount: number = 0,
  rate = 0.12,
): {
  subtotal: number
  commission: number
  total: number
  totalXaf: number
} => {
  const safeAmount = typeof amount === 'number' && !isNaN(amount) ? amount : 0
  const subtotal = safeAmount
  const commission = Math.round(safeAmount * rate * 100) / 100
  const total = Math.round(safeAmount * (1 + rate) * 100) / 100
  const totalXaf = convertCadToXaf(total)

  return {
    subtotal,
    commission,
    total,
    totalXaf,
  }
}
