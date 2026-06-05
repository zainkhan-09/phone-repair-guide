import { useState, useRef, useEffect } from 'react'
import { useData } from '../context/DataContext'
import PartForm from './PartForm'

function ImportButton({ importFunc }) {
  const inputRef = useRef(null)
  const onPick = () => inputRef.current && inputRef.current.click()
  const onChange = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const text = await f.text()
    try { importFunc(text) } catch { alert('Import failed') }
    e.target.value = ''
  }
  return (
    <>
      <input ref={inputRef} type="file" accept="application/json" style={{ display: 'none' }} onChange={onChange} />
      <button className="btn btn-ghost btn-sm" onClick={onPick}>Import</button>
    </>
  )
}

function ChangePasswordSection({ changePassword }) {
  const [pw, setPw] = useState('')
  return (
    <div className="admin-section" style={{ marginTop: 18 }}>
      <div className="admin-section-header">
        <h3 className="admin-section-title">Security</h3>
      </div>
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input className="form-input" placeholder="New admin password" value={pw} onChange={e => setPw(e.target.value)} />
          <button className="btn btn-primary btn-sm" onClick={() => { changePassword(pw); setPw('') }}>Change</button>
        </div>
        <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text3)' }}>
          Choose a strong admin password to keep the panel secure.
        </div>
      </div>
    </div>
  )
}

export default function AdminPanel() {
  const { parts, allBrands, modelsByBrand, isAdmin, login, logout, addPart, updatePart, deletePart, addBrand, deleteBrand, addModel, deleteModel, exportData, importData, changePassword } = useData()
  const [password, setPassword] = useState('')
  const [pwError, setPwError] = useState(false)
  const [view, setView] = useState('list') // 'list' | 'add' | 'edit'
  const [editingPart, setEditingPart] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [search, setSearch] = useState('')
  const [newBrand, setNewBrand] = useState('')
  const [newBrandMessage, setNewBrandMessage] = useState('')
  const [brandForModel, setBrandForModel] = useState(allBrands[0] || '')
  const [newModel, setNewModel] = useState('')
  const [newModelMessage, setNewModelMessage] = useState('')

  useEffect(() => {
    if (!brandForModel && allBrands.length) setBrandForModel(allBrands[0])
  }, [allBrands, brandForModel])

  const handleLogin = () => {
    if (login(password)) {
      setPassword('')
      setPwError(false)
    } else {
      setPwError(true)
      setTimeout(() => setPwError(false), 1800)
    }
  }

  const handleSave = (data) => {
    if (editingPart) {
      updatePart(editingPart.id, data)
    } else {
      addPart(data)
    }
    setView('list')
    setEditingPart(null)
  }

  const startEdit = (part) => {
    setEditingPart(part)
    setView('edit')
  }

  const confirmDel = (part) => setConfirmDelete(part)
  const doDel = () => {
    if (confirmDelete) { deletePart(confirmDelete.id); setConfirmDelete(null) }
  }

  const filtered = parts.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  )

  if (!isAdmin) {
    return (
      <div className="admin-locked">
        <div className="lock-icon">🔐</div>
        <h2>Admin Panel</h2>
        <p>Enter the admin password to manage parts</p>
        <div className="password-input-row">
          <input
            className={`password-input ${pwError ? 'error' : ''}`}
            type="password"
            placeholder="Enter password…"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            autoFocus
          />
          <button className="btn btn-warning" onClick={handleLogin}>Unlock</button>
        </div>
        {pwError && (
          <p style={{ color: 'var(--red)', fontSize: 13, marginTop: 10 }}>Incorrect password</p>
        )}
        <p style={{ marginTop: 20, fontSize: 12, color: 'var(--text3)' }}>
          Enter your admin password to continue.
        </p>
      </div>
    )
  }

  if (view === 'add' || view === 'edit') {
    return (
      <div className="admin-layout">
        <div className="page-title-row">
          <button className="btn btn-ghost btn-sm" onClick={() => { setView('list'); setEditingPart(null) }}>
            ← Back
          </button>
          <h2 className="page-title">{view === 'edit' ? 'Edit Part' : 'Add New Part'}</h2>
        </div>
        <div className="form-card">
          <PartForm
            initialData={editingPart}
            onSave={handleSave}
            onCancel={() => { setView('list'); setEditingPart(null) }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="admin-layout">
      <div className="admin-toprow">
        <div className="admin-welcome">Admin <span>Panel</span></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => {
            const blob = new Blob([exportData()], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `prg-backup-${Date.now()}.json`
            a.click()
            URL.revokeObjectURL(url)
          }}>Export</button>
          <ImportButton importFunc={importData} />
          <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
        </div>
      </div>

      <div className="admin-section" style={{ gap: 12, display: 'grid' }}>
        <div className="admin-section-header" style={{ marginBottom: 8 }}>
          <h3 className="admin-section-title">Brand & Model Management</h3>
        </div>
        <div className="admin-card" style={{ padding: 14, borderRadius: 16, background: 'var(--surface)' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 240px' }}>
              <label className="form-label">Add New Brand</label>
              <input
                className="form-input"
                placeholder="New brand name"
                value={newBrand}
                onChange={e => setNewBrand(e.target.value)}
              />
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                const created = addBrand(newBrand)
                if (created) {
                  setNewBrand('')
                  setNewBrandMessage('Brand created successfully')
                } else {
                  setNewBrandMessage('Brand already exists or is invalid')
                }
                setTimeout(() => setNewBrandMessage(''), 2600)
              }}
            >Add Brand</button>
          </div>
          {newBrandMessage && <div style={{ marginTop: 10, color: 'var(--text3)', fontSize: 13 }}>{newBrandMessage}</div>}
        </div>

        <div className="admin-card" style={{ padding: 14, borderRadius: 16, background: 'var(--surface)' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 200px' }}>
              <label className="form-label">Select Brand</label>
              <select className="form-select" value={brandForModel} onChange={e => setBrandForModel(e.target.value)}>
                <option value="">Select brand</option>
                {allBrands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div style={{ flex: '1 1 240px' }}>
              <label className="form-label">Add Model</label>
              <input
                className="form-input"
                placeholder="New model name"
                value={newModel}
                onChange={e => setNewModel(e.target.value)}
                disabled={!brandForModel}
              />
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => {
                const created = addModel(brandForModel, newModel)
                if (created) {
                  setNewModel('')
                  setNewModelMessage('Model added successfully')
                } else {
                  setNewModelMessage('Model is invalid or already exists')
                }
                setTimeout(() => setNewModelMessage(''), 2600)
              }}
              disabled={!brandForModel}
            >Add Model</button>
          </div>
          {newModelMessage && <div style={{ marginTop: 10, color: 'var(--text3)', fontSize: 13 }}>{newModelMessage}</div>}
        </div>

        <div className="admin-card" style={{ padding: 14, borderRadius: 16, background: 'var(--surface)' }}>
          <div style={{ display: 'grid', gap: 10 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div className="form-label">Brands</div>
                  <div style={{ fontSize: 13, color: 'var(--text3)' }}>Delete a brand only if no parts are linked to it.</div>
                </div>
              </div>
            </div>
            <div style={{ display: 'grid', gap: 6 }}>
              {allBrands.length === 0 ? (
                <div style={{ color: 'var(--text3)', fontSize: 14 }}>No brands yet.</div>
              ) : allBrands.map((brand) => (
                <div key={brand} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, background: 'var(--bg3)' }}>
                  <div style={{ fontSize: 14 }}>{brand}</div>
                  <button className="btn btn-ghost btn-sm danger" onClick={() => deleteBrand(brand)}>Delete</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="admin-card" style={{ padding: 14, borderRadius: 16, background: 'var(--surface)' }}>
          <div style={{ display: 'grid', gap: 10 }}>
            <div>
              <div className="form-label">Models for selected brand</div>
            </div>
            {brandForModel ? (
              <div style={{ display: 'grid', gap: 6 }}>
                {(modelsByBrand[brandForModel] || []).length === 0 ? (
                  <div style={{ color: 'var(--text3)', fontSize: 14 }}>No models for {brandForModel}.</div>
                ) : (modelsByBrand[brandForModel] || []).map((model) => (
                  <div key={model} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, background: 'var(--bg3)' }}>
                    <div style={{ fontSize: 14 }}>{model}</div>
                    <button className="btn btn-ghost btn-sm danger" onClick={() => deleteModel(brandForModel, model)}>Delete</button>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: 'var(--text3)', fontSize: 14 }}>Select a brand to see its models.</div>
            )}
          </div>
        </div>
      </div>

      <div className="admin-section">
        <div className="admin-section-header">
          <h3 className="admin-section-title">Parts ({parts.length})</h3>
          <button className="btn btn-primary btn-sm" onClick={() => setView('add')}>
            + Add Part
          </button>
        </div>

        <div className="search-bar" style={{ marginBottom: 16 }}>
          <span className="search-icon" style={{ fontSize: 14 }}>🔍</span>
          <input
            className="search-input"
            placeholder="Search parts…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingTop: 10, paddingBottom: 10 }}
          />
          {search && <button className="search-clear" onClick={() => setSearch('')}>✕</button>}
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text3)', fontSize: 14 }}>
            No parts found
          </div>
        ) : (
          <div className="parts-list-admin">
            {filtered.map(part => (
              <div key={part.id} className="admin-part-row">
                <div className="admin-part-info">
                  <div className="admin-part-name">{part.name}</div>
                  <div className="admin-part-meta">
                    {part.brand} · {part.partType} · {part.currency} {part.price?.toLocaleString()} · {part.difficulty}
                  </div>
                </div>
                <div className="admin-part-actions">
                  <button className="btn-icon" onClick={() => startEdit(part)} title="Edit">✏️</button>
                  <button className="btn-icon danger" onClick={() => confirmDel(part)} title="Delete">🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ChangePasswordSection changePassword={changePassword} />

      {/* Confirm delete dialog */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setConfirmDelete(null)}>
          <div className="confirm-box">
            <h3>Delete Part?</h3>
            <p>
              Are you sure you want to delete <strong style={{ color: 'var(--text)' }}>{confirmDelete.name}</strong>?
              This cannot be undone.
            </p>
            <div className="confirm-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={doDel}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
