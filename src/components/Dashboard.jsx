import { useState, useMemo } from 'react'
import { useData } from '../context/DataContext'
import PartCard from './PartCard'

export default function Dashboard() {
  const { parts, allBrands, allTypes } = useData()
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [diffFilter, setDiffFilter] = useState('All')

  const filtered = useMemo(() => {
    let list = parts
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.partType.toLowerCase().includes(q) ||
        p.models.some(m => m.toLowerCase().includes(q))
      )
    }
    if (brandFilter !== 'All') list = list.filter(p => p.brand === brandFilter)
    if (typeFilter  !== 'All') list = list.filter(p => p.partType === typeFilter)
    if (diffFilter  !== 'All') list = list.filter(p => p.difficulty === diffFilter)
    return list
  }, [parts, search, brandFilter, typeFilter, diffFilter])

  const stats = useMemo(() => ({
    total: parts.length,
    brands: allBrands.length,
    easy: parts.filter(p => p.difficulty === 'Easy').length,
    types: [...new Set(parts.map(p => p.partType))].length,
  }), [parts, allBrands])

  return (
    <div>
      <div className="dashboard-header">
        <h1 className="dashboard-title">Parts <span>Catalog</span></h1>
        <p className="dashboard-subtitle">
          Mobile repair reference — tap any part for full details
        </p>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-dot blue" />
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Parts</div>
        </div>
        <div className="stat-card">
          <div className="stat-dot purple" />
          <div className="stat-value">{stats.brands}</div>
          <div className="stat-label">Brands</div>
        </div>
        <div className="stat-card">
          <div className="stat-dot yellow" />
          <div className="stat-value">{stats.types}</div>
          <div className="stat-label">Part Types</div>
        </div>
        <div className="stat-card">
          <div className="stat-dot green" />
          <div className="stat-value">{stats.easy}</div>
          <div className="stat-label">Easy Repairs</div>
        </div>
      </div>

      <div className="search-bar">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          placeholder="Search by brand, model, or part type…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => setSearch('')}>✕</button>
        )}
      </div>

      <div className="filter-row">
        {['All', ...allBrands].map(b => (
          <button
            key={b}
            className={`filter-chip ${brandFilter === b ? 'active' : ''}`}
            onClick={() => setBrandFilter(b)}
          >{b}</button>
        ))}
      </div>

      <div className="filter-row">
        {['All', ...allTypes].map(t => (
          <button
            key={t}
            className={`filter-chip ${typeFilter === t ? 'active' : ''}`}
            onClick={() => setTypeFilter(t)}
          >{t}</button>
        ))}
        <div style={{ width: 1, background: 'var(--border)', margin: '0 4px' }} />
        {['All', 'Easy', 'Medium', 'Hard'].map(d => (
          <button
            key={d}
            className={`filter-chip ${diffFilter === d ? 'active' : ''}`}
            onClick={() => setDiffFilter(d)}
          >{d}</button>
        ))}
      </div>

      <div className="page-count" style={{ marginBottom: 14 }}>
        {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        {filtered.length !== parts.length ? ` (of ${parts.length})` : ''}
      </div>

      <div className="parts-grid">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <h3>No parts found</h3>
            <p style={{ fontSize: 13 }}>Try different search terms or clear filters</p>
          </div>
        ) : (
          filtered.map((part, i) => (
            <PartCard key={part.id} part={part} delay={i * 40} />
          ))
        )}
      </div>
    </div>
  )
}
