import { request } from '../utils/request'
import { clearModulesCache, getModulesCache, setModulesCache } from '../utils/modules-cache'

const MODULES_PATH = '/api/modules'

function deduplicateFeatureList(list) {
  const source = Array.isArray(list) ? list : []
  const usedKeys = {}

  return source.filter((item) => {
    const key = String(item && (item.code || item.name || item.id || '')).trim()
    if (!key || usedKeys[key]) return false
    usedKeys[key] = true
    return true
  })
}

function normalizeCurrentCompany(data) {
  if (data && data.data && data.data.id) {
    return {
      ...data.data,
      menus: Array.isArray(data.data.menus) ? data.data.menus : [],
      features: deduplicateFeatureList(data.data.features)
    }
  }

  if (data && data.id) {
    return {
      ...data,
      menus: Array.isArray(data.menus) ? data.menus : [],
      features: deduplicateFeatureList(data.features)
    }
  }

  if (data && data.data && Array.isArray(data.data.companies)) return data.data.companies[0] || null
  if (data && Array.isArray(data.companies)) return data.companies[0] || null
  return null
}

function normalizeCompanies(data) {
  const currentCompany = normalizeCurrentCompany(data)
  if (currentCompany) return [currentCompany]
  return []
}

export function getModules(params = {}, options = {}) {
  const { forceRefresh = false } = options
  const cachedModules = !forceRefresh ? getModulesCache() : null
  if (cachedModules) {
    return Promise.resolve({
      ...cachedModules,
      fromCache: true
    })
  }

  if (forceRefresh) {
    clearModulesCache()
  }

  return request({
    url: MODULES_PATH,
    method: 'GET',
    data: params,
    withAuth: true
  }).then((data) => {
    const currentCompany = normalizeCurrentCompany(data)
    const payload = {
      company: currentCompany,
      companies: normalizeCompanies(data),
      raw: data
    }

    const cachedPayload = setModulesCache(payload)
    return {
      ...(cachedPayload || payload),
      fromCache: false
    }
  })
}
