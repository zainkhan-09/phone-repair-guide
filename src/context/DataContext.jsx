import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const DataContext = createContext(null)

const STORAGE_KEY = 'prg_data'
const PWD_KEY = 'prg_admin_pwd'
const DEFAULT_PWD = 'nasib1234'

const normalizeState = (raw) => {
  const parts = Array.isArray(raw.parts)
    ? raw.parts
    : Array.isArray(raw)
      ? raw
      : []

  const brands = Array.isArray(raw.brands)
    ? raw.brands
    : [...new Set(parts.map(p => p.brand))].sort()

  const modelsByBrand = raw.modelsByBrand && typeof raw.modelsByBrand === 'object'
    ? raw.modelsByBrand
    : parts.reduce((acc, part) => {
      const brand = part.brand || 'Unknown'
      const models = Array.isArray(part.models) ? part.models : []
      acc[brand] = Array.from(new Set([...(acc[brand] || []), ...models])).sort()
      return acc
    }, {})

  brands.forEach((brand) => {
    if (!modelsByBrand[brand]) modelsByBrand[brand] = []
  })

  return { parts, brands, modelsByBrand }
}

const buildState = (parts) => ({
  parts,
  brands: [...new Set(parts.map(p => p.brand))].sort(),
  modelsByBrand: parts.reduce((acc, part) => {
    const brand = part.brand || 'Unknown'
    const models = Array.isArray(part.models) ? part.models : []
    acc[brand] = Array.from(new Set([...(acc[brand] || []), ...models])).sort()
    return acc
  }, {}),
})

export function DataProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) return normalizeState(JSON.parse(stored))
    } catch {}
    return { parts: [], brands: [], modelsByBrand: {} }
  })
  const [isAdmin, setIsAdmin] = useState(false)
  const [remotePassword, setRemotePassword] = useState(DEFAULT_PWD)
  const [toasts, setToasts] = useState([])

  const saveRemoteData = async (nextState) => {
    try {
      await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextState),
      })
    } catch {}
  }

  const saveRemotePassword = async (password) => {
    try {
      await fetch('/api/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
    } catch {}
  }

  const setStateAndLocal = (nextState) => {
    setState(nextState)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState)) } catch {}
  }

  const persist = (nextState) => {
    setStateAndLocal(nextState)
    saveRemoteData(nextState)
  }

  useEffect(() => {
    try {
      if (!localStorage.getItem(PWD_KEY)) localStorage.setItem(PWD_KEY, DEFAULT_PWD)
    } catch {}
  }, [])

  useEffect(() => {
    const loadRemote = async () => {
      try {
        const pwdRes = await fetch('/api/password')
        if (pwdRes.ok) {
          const json = await pwdRes.json()
          if (typeof json.password === 'string') setRemotePassword(json.password)
        }
      } catch {}

      try {
        const dataRes = await fetch('/api/data')
        if (dataRes.ok) {
          const data = await dataRes.json()
          setStateAndLocal(normalizeState(data))
        }
      } catch {
        if (!localStorage.getItem(STORAGE_KEY)) {
          try {
            const fallback = await fetch('/defaultData.json')
            const data = await fallback.json()
            if (Array.isArray(data) && data.length > 0) {
              persist(buildState(data))
            }
          } catch {}
        }
      }
    }
    loadRemote()
  }, [])

  useEffect(() => {
    const handleStorage = (event) => {
      if (!event.key) return
      try {
        if (event.key === STORAGE_KEY && event.newValue) {
          setState(normalizeState(JSON.parse(event.newValue)))
        }
      } catch {}
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {}
  }, [state])

  const addToast = useCallback((msg, type = 'success') => {
    const id = Date.now()
    setToasts(t => [...t, { id, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200)
  }, [])

  const login = (pw) => {
    try {
      const stored = localStorage.getItem(PWD_KEY) || remotePassword || DEFAULT_PWD
      if (pw === stored) { setIsAdmin(true); return true }
    } catch {}
    return false
  }
  const logout = () => setIsAdmin(false)

  const ensureBrandAndModels = (nextState, brand, models = []) => {
    const brandName = (brand || '').trim()
    const nextBrands = brandName
      ? Array.from(new Set([...(nextState.brands || []), brandName])).sort()
      : [...(nextState.brands || [])].sort()
    const nextModelsByBrand = { ...(nextState.modelsByBrand || {}) }
    if (brandName && !nextModelsByBrand[brandName]) nextModelsByBrand[brandName] = []
    models.forEach((model) => {
      const name = (model || '').trim()
      if (!name) return
      const list = nextModelsByBrand[brandName] || []
      nextModelsByBrand[brandName] = Array.from(new Set([...list, name])).sort()
    })
    return { ...nextState, brands: nextBrands, modelsByBrand: nextModelsByBrand }
  }

  const addBrand = (brand) => {
    const name = (brand || '').trim()
    if (!name) return false
    if (state.brands.includes(name)) return false
    persist({ ...state, brands: [...state.brands, name].sort(), modelsByBrand: { ...state.modelsByBrand, [name]: [] } })
    addToast('Brand added')
    return true
  }

  const deleteBrand = (brand) => {
    const name = (brand || '').trim()
    if (!name || !state.brands.includes(name)) return false
    const used = state.parts.some(part => part.brand === name)
    if (used) {
      addToast('Cannot delete brand while parts still reference it', 'error')
      return false
    }
    const nextBrands = state.brands.filter(b => b !== name)
    const nextModelsByBrand = { ...state.modelsByBrand }
    delete nextModelsByBrand[name]
    persist({ ...state, brands: nextBrands, modelsByBrand: nextModelsByBrand })
    addToast('Brand deleted')
    return true
  }

  const addModel = (brand, model) => {
    const brandName = (brand || '').trim()
    const modelName = (model || '').trim()
    if (!brandName || !modelName) return false
    const brands = Array.from(new Set([...state.brands, brandName])).sort()
    const modelsByBrand = { ...state.modelsByBrand }
    modelsByBrand[brandName] = Array.from(new Set([...(modelsByBrand[brandName] || []), modelName])).sort()
    persist({ ...state, brands, modelsByBrand })
    addToast('Model added')
    return true
  }

  const deleteModel = (brand, model) => {
    const brandName = (brand || '').trim()
    const modelName = (model || '').trim()
    if (!brandName || !modelName) return false
    const models = state.modelsByBrand[brandName] || []
    if (!models.includes(modelName)) return false
    const nextModelsByBrand = { ...state.modelsByBrand }
    nextModelsByBrand[brandName] = models.filter(m => m !== modelName)
    const nextParts = state.parts.map(part => {
      if (part.brand === brandName && Array.isArray(part.models) && part.models.includes(modelName)) {
        return { ...part, models: part.models.filter(m => m !== modelName) }
      }
      return part
    })
    persist({ ...state, modelsByBrand: nextModelsByBrand, parts: nextParts })
    addToast('Model deleted')
    return true
  }

  const addPart = (part) => {
    const newPart = { ...part, id: String(Date.now()), createdAt: Date.now() }
    let next = { ...state, parts: [newPart, ...state.parts] }
    next = ensureBrandAndModels(next, part.brand, part.models)
    persist(next)
    addToast('Part added successfully')
    return newPart
  }

  const updatePart = (id, data) => {
    const next = { ...state, parts: state.parts.map(x => x.id === id ? { ...x, ...data } : x) }
    persist(ensureBrandAndModels(next, data.brand || '', data.models || []))
    addToast('Part updated')
  }

  const deletePart = (id) => {
    persist({ ...state, parts: state.parts.filter(x => x.id !== id) })
    addToast('Part deleted', 'error')
  }

  const getCompatible = (model) =>
    state.parts.filter(p => p.models.some(m => m.toLowerCase().includes(model.toLowerCase())))

  const exportData = () => JSON.stringify(state, null, 2)

  const importData = (raw) => {
    try {
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw
      const next = normalizeState(data)
      persist(next)
      addToast('Data imported')
      return true
    } catch (err) {
      addToast('Import failed', 'error')
      return false
    }
  }

  const changePassword = (newPw) => {
    const password = String(newPw || '')
    try { localStorage.setItem(PWD_KEY, password) } catch {}
    setRemotePassword(password)
    saveRemotePassword(password)
    addToast('Password changed')
  }

  const allModels = Object.values(state.modelsByBrand || {}).flat().sort()
  const allBrands = state.brands
  const allTypes = [...new Set(state.parts.map(p => p.partType))].sort()

  return (
    <DataContext.Provider value={{
      parts: state.parts,
      addPart, updatePart, deletePart,
      isAdmin, login, logout, changePassword,
      getCompatible, allModels, allBrands, allTypes,
      exportData, importData,
      addBrand, deleteBrand, addModel, deleteModel,
      modelsByBrand: state.modelsByBrand,
      toasts,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => useContext(DataContext)
