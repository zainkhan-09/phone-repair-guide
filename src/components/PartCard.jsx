import { useState } from 'react'
import { useData } from '../context/DataContext'

const DIFF_COLORS = { Easy: 'easy', Medium: 'medium', Hard: 'hard' }

function PartDetailModal({ part, onClose }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <div>
            <div className="modal-title">{part.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--font-mono)', marginTop: 3 }}>
              {part.brand} · {part.partType}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">

          <div className="detail-section">
            <div className="detail-section-title">Part Info</div>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Price</div>
                <div className="detail-item-value" style={{ color: 'var(--green)' }}>
                  {part.currency} {part.price?.toLocaleString()}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Difficulty</div>
                <div className="detail-item-value">
                  <span className={`difficulty-badge ${DIFF_COLORS[part.difficulty] || 'medium'}`}>
                    {part.difficulty}
                  </span>
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Brand</div>
                <div className="detail-item-value">{part.brand}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Part Type</div>
                <div className="detail-item-value">{part.partType}</div>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <div className="detail-section-title">Compatible Models</div>
            <div className="tags-wrap">
              {part.models?.map(m => <span key={m} className="tag model">{m}</span>)}
            </div>
          </div>

          {part.tools?.length > 0 && (
            <div className="detail-section">
              <div className="detail-section-title">Tools Required</div>
              <div className="tags-wrap">
                {part.tools.map(t => <span key={t} className="tag tool">{t}</span>)}
              </div>
            </div>
          )}

          {part.notes && (
            <div className="detail-section">
              <div className="detail-section-title">Repair Notes</div>
              <div className="notes-block">{part.notes}</div>
            </div>
          )}

          {part.warnings && (
            <div className="detail-section">
              <div className="detail-section-title">Warnings</div>
              <div className="warning-block">
                <span className="warning-icon">⚠</span>
                <span>{part.warnings}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function PartCard({ part, delay = 0 }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div
        className="part-card"
        style={{ animationDelay: `${delay}ms` }}
        onClick={() => setOpen(true)}
      >
        <div className="part-card-header">
          <div>
            <div className="part-name">{part.name}</div>
            <div className="part-brand">{part.brand}</div>
          </div>
          <span className="part-type-badge">{part.partType}</span>
        </div>

        <div className="part-models">
          {part.models?.slice(0, 3).map(m => <span key={m} className="model-tag">{m}</span>)}
          {part.models?.length > 3 && (
            <span className="model-tag" style={{ color: 'var(--text3)' }}>+{part.models.length - 3}</span>
          )}
        </div>

        {part.tools?.length > 0 && (
          <div className="part-tools-preview">
            {part.tools.slice(0, 3).map(t => <span key={t} className="tool-chip">{t}</span>)}
            {part.tools.length > 3 && (
              <span className="tool-chip" style={{ opacity: 0.6 }}>+{part.tools.length - 3}</span>
            )}
          </div>
        )}

        <div className="part-footer">
          <div className="part-price">
            <span className="currency">{part.currency}</span>
            {part.price?.toLocaleString()}
          </div>
          <span className={`difficulty-badge ${DIFF_COLORS[part.difficulty] || 'medium'}`}>
            {part.difficulty}
          </span>
        </div>
      </div>

      {open && <PartDetailModal part={part} onClose={() => setOpen(false)} />}
    </>
  )
}
