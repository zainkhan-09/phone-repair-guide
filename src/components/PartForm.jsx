import { useState } from 'react'

const PART_TYPES = ['Screen', 'Battery', 'Camera', 'Charging Port', 'Back Cover', 'Speaker', 'Microphone', 'Motherboard', 'Button', 'Other']
const CURRENCIES = ['PKR', 'USD', 'EUR', 'GBP', 'AED']
const COMMON_TOOLS = ['Phillips PH0', 'Phillips PH00', 'Pentalobe P2', 'Y000 Screwdriver', 'T5 Screwdriver', 'Heat Gun', 'Spudger', 'Suction Cup', 'Plastic Pry Tool', 'Tweezers', 'Hot Air Station']

const EMPTY = {
  name: '', brand: '', models: [], partType: 'Screen',
  price: '', currency: 'PKR', difficulty: 'Medium',
  tools: [], notes: '', warnings: '',
}

function TagInput({ label, hint, values, onChange, suggestions = [] }) {
  const [input, setInput] = useState('')

  const add = (val) => {
    const v = val.trim()
    if (v && !values.includes(v)) onChange([...values, v])
    setInput('')
  }

  const remove = (v) => onChange(values.filter(x => x !== v))

  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)', padding: '8px 10px', minHeight: 44,
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: values.length ? 6 : 0 }}>
          {values.map(v => (
            <span key={v} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: 'var(--bg3)', border: '1px solid var(--border2)',
              borderRadius: 5, padding: '2px 8px', fontSize: 12,
              color: 'var(--text2)', fontFamily: 'var(--font-mono)',
            }}>
              {v}
              <button onClick={() => remove(v)} style={{
                background: 'none', border: 'none', color: 'var(--text3)',
                cursor: 'pointer', fontSize: 11, lineHeight: 1, padding: 0,
              }}>✕</button>
            </span>
          ))}
        </div>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input) } }}
          placeholder={hint}
          style={{
            background: 'none', border: 'none', outline: 'none',
            color: 'var(--text)', fontSize: 13, width: '100%',
            fontFamily: 'var(--font-body)',
          }}
        />
      </div>
      {suggestions.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
          {suggestions.filter(s => !values.includes(s)).slice(0, 8).map(s => (
            <button key={s} onClick={() => add(s)} style={{
              background: 'var(--bg3)', border: '1px solid var(--border)',
              borderRadius: 4, padding: '2px 8px', fontSize: 11,
              color: 'var(--text3)', cursor: 'pointer', fontFamily: 'var(--font-mono)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.target.style.color = 'var(--text)'; e.target.style.borderColor = 'var(--border2)' }}
            onMouseLeave={e => { e.target.style.color = 'var(--text3)'; e.target.style.borderColor = 'var(--border)' }}
            >+ {s}</button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function PartForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState(initialData ? {
    name: initialData.name || '',
    brand: initialData.brand || '',
    models: initialData.models || [],
    partType: initialData.partType || 'Screen',
    price: initialData.price || '',
    currency: initialData.currency || 'PKR',
    difficulty: initialData.difficulty || 'Medium',
    tools: initialData.tools || [],
    notes: initialData.notes || '',
    warnings: initialData.warnings || '',
  } : { ...EMPTY })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => {
    if (!form.name.trim() || !form.brand.trim()) {
      alert('Name and Brand are required.')
      return
    }
    onSave({ ...form, price: Number(form.price) || 0 })
  }

  return (
    <div>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Part Name *</label>
          <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. OLED Display Assembly" />
        </div>
        <div className="form-group">
          <label className="form-label">Brand *</label>
          <input className="form-input" value={form.brand} onChange={e => set('brand', e.target.value)} placeholder="e.g. Samsung" />
        </div>
        <div className="form-group">
          <label className="form-label">Part Type</label>
          <select className="form-select" value={form.partType} onChange={e => set('partType', e.target.value)}>
            {PART_TYPES.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Difficulty</label>
          <select className="form-select" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
            {['Easy', 'Medium', 'Hard'].map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Price</label>
          <input className="form-input" type="number" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0" />
        </div>
        <div className="form-group">
          <label className="form-label">Currency</label>
          <select className="form-select" value={form.currency} onChange={e => set('currency', e.target.value)}>
            {CURRENCIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="full">
          <TagInput
            label="Compatible Models"
            hint="Type model name and press Enter…"
            values={form.models}
            onChange={v => set('models', v)}
          />
        </div>

        <div className="full">
          <TagInput
            label="Tools Required"
            hint="Type tool name and press Enter…"
            values={form.tools}
            onChange={v => set('tools', v)}
            suggestions={COMMON_TOOLS}
          />
        </div>

        <div className="form-group full">
          <label className="form-label">Repair Notes</label>
          <textarea className="form-textarea" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Step-by-step tips, calibration notes, etc." />
        </div>

        <div className="form-group full">
          <label className="form-label">Warnings</label>
          <textarea className="form-textarea" style={{ minHeight: 70 }} value={form.warnings} onChange={e => set('warnings', e.target.value)} placeholder="Safety warnings, caveats…" />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
        <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary" onClick={handleSave}>
          {initialData ? '✓ Save Changes' : '✓ Add Part'}
        </button>
      </div>
    </div>
  )
}
