export type Category = 'nakit' | 'kart' | 'transfer' | 'diger'

export type Entry = {
  id: string
  amount: number
  note: string
  category: Category
  date: string // YYYY-MM-DD
  createdAt: number
}

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'nakit', label: 'Nakit' },
  { id: 'kart', label: 'Kart' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'diger', label: 'Diğer' },
]

const STORAGE_KEY = 'kazanc-defteri:v1'

export function loadEntries(): Entry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Entry[]
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

export function saveEntries(entries: Entry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function todayISO() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatTRY(amount: number) {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDateLabel(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  }).format(date)
}

export function monthKey(iso: string) {
  return iso.slice(0, 7)
}

export function currentMonthKey() {
  return todayISO().slice(0, 7)
}
