import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  CATEGORIES,
  type Category,
  type Entry,
  currentMonthKey,
  formatDateLabel,
  formatTRY,
  loadEntries,
  monthKey,
  saveEntries,
  todayISO,
} from './lib/storage'

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export default function App() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [category, setCategory] = useState<Category>('nakit')
  const [date, setDate] = useState(todayISO())
  const [filter, setFilter] = useState<'bugun' | 'ay' | 'tumu'>('bugun')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setEntries(loadEntries())
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    saveEntries(entries)
  }, [entries, ready])

  const today = todayISO()
  const month = currentMonthKey()

  const todayTotal = useMemo(
    () => entries.filter((e) => e.date === today).reduce((s, e) => s + e.amount, 0),
    [entries, today],
  )

  const monthTotal = useMemo(
    () =>
      entries
        .filter((e) => monthKey(e.date) === month)
        .reduce((s, e) => s + e.amount, 0),
    [entries, month],
  )

  const visible = useMemo(() => {
    const list =
      filter === 'bugun'
        ? entries.filter((e) => e.date === today)
        : filter === 'ay'
          ? entries.filter((e) => monthKey(e.date) === month)
          : entries
    return [...list].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date)
      return b.createdAt - a.createdAt
    })
  }, [entries, filter, today, month])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const value = Number(amount.replace(',', '.'))
    if (!Number.isFinite(value) || value <= 0) return

    const entry: Entry = {
      id: uid(),
      amount: Math.round(value * 100) / 100,
      note: note.trim(),
      category,
      date,
      createdAt: Date.now(),
    }
    setEntries((prev) => [entry, ...prev])
    setAmount('')
    setNote('')
    setCategory('nakit')
    setDate(todayISO())
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  return (
    <div className="app">
      <div className="glow" aria-hidden="true" />
      <header className="hero">
        <p className="brand">Kazanç Defteri</p>
        <h1 className="headline">Bugün ne kazandın?</h1>
        <p className="lede">Kaydet, topla, cebinde kalsın.</p>
      </header>

      <section className="totals" aria-label="Özet">
        <div className="total-block">
          <span className="total-label">Bugün</span>
          <strong className="total-value">{formatTRY(todayTotal)}</strong>
        </div>
        <div className="total-block">
          <span className="total-label">Bu ay</span>
          <strong className="total-value muted">{formatTRY(monthTotal)}</strong>
        </div>
      </section>

      <form className="composer" onSubmit={onSubmit}>
        <label className="field amount-field">
          <span>Tutar (₺)</span>
          <input
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            autoComplete="off"
          />
        </label>

        <label className="field">
          <span>Not</span>
          <input
            placeholder="Örn. müşteri ödemesi"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={80}
          />
        </label>

        <div className="row">
          <label className="field">
            <span>Kategori</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Tarih</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
        </div>

        <button type="submit" className="cta">
          Kaydet
        </button>
      </form>

      <section className="ledger">
        <div className="ledger-head">
          <h2>Kayıtlar</h2>
          <div className="filters" role="tablist" aria-label="Filtre">
            {(
              [
                ['bugun', 'Bugün'],
                ['ay', 'Ay'],
                ['tumu', 'Tümü'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filter === id}
                className={filter === id ? 'chip active' : 'chip'}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="empty">Henüz kayıt yok. İlk kazancını ekle.</p>
        ) : (
          <ul className="entry-list">
            {visible.map((entry) => {
              const cat = CATEGORIES.find((c) => c.id === entry.category)
              return (
                <li key={entry.id} className="entry">
                  <div className="entry-main">
                    <strong className="entry-amount">
                      {formatTRY(entry.amount)}
                    </strong>
                    <span className="entry-meta">
                      {cat?.label}
                      {entry.note ? ` · ${entry.note}` : ''}
                    </span>
                    <span className="entry-date">
                      {formatDateLabel(entry.date)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => removeEntry(entry.id)}
                    aria-label="Kaydı sil"
                  >
                    Sil
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <footer className="foot">
        <p>Veriler bu cihazda saklanır. Ana ekrana ekleyerek uygulama gibi kullan.</p>
      </footer>
    </div>
  )
}
