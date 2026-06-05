import { useState } from 'react'
import { useData } from '../context/DataContext'
import PartCard from './PartCard'

export default function CompatibilityPage() {
  const { allModels, getCompatible } = useData()
  const [selected, setSelected] = useState('')
  const [search, setSearch] = useState('')

  const results = selected ? getCompatible(selected) : []

  const filteredModels = allModels.filter(m =>
    !search || m.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h2 className="page-title">Compatibility</h2>
          <p style={{ fontSize: 13, color: 'var(--text2)', marginTop: 4 }}>
            Select a phone model to find all compatible parts
          </p>
        </div>
      </div>

      <div className="compat-layout">
        <div className="compat-sidebar">
          <div className="compat-sidebar-title">📱 Phone Models</div>
          <div className="search-bar" style={{ marginBottom: 10 }}>
            <span className="search-icon" style={{ fontSize: 13 }}>🔍</span>
            <input
              className="search-input"
              style={{ paddingTop: 8, paddingBottom: 8, fontSize: 12 }}
              placeholder="Filter models…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="compat-model-list">
            {filteredModels.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--text3)', padding: '8px 4px' }}>No models found</div>
            ) : (
              filteredModels.map(model => (
                <button
                  key={model}
                  className={`compat-model-btn ${selected === model ? 'active' : ''}`}
                  onClick={() => setSelected(model)}
                >
                  {model}
                </button>
              ))
            )}
          </div>
        </div>

        <div>
          {!selected ? (
            <div className="compat-no-select">
              <div style={{ fontSize: 48, marginBottom: 12 }}>👈</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, color: 'var(--text2)', marginBottom: 6 }}>
                Select a model
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text3)' }}>
                Pick a phone model from the left to see all compatible parts
              </p>
            </div>
          ) : (
            <div>
              <div className="compat-results-title">{selected}</div>
              <div className="compat-results-sub">
                {results.length} compatible part{results.length !== 1 ? 's' : ''} found
              </div>

              {results.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text3)' }}>
                  <div style={{ fontSize: 36, marginBottom: 8 }}>🔧</div>
                  <div style={{ fontSize: 14 }}>No parts found for this model yet.</div>
                  <div style={{ fontSize: 12, marginTop: 4 }}>Ask the admin to add parts for this model.</div>
                </div>
              ) : (
                <div className="parts-grid">
                  {results.map((part, i) => (
                    <PartCard key={part.id} part={part} delay={i * 50} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
