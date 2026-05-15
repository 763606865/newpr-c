import { request } from '../utils/request'
import { clearModulesCache, getModulesCache, setModulesCache } from '../utils/modules-cache'

const MODULES_PATH = '/api/modules'

function normalizeCompanies(data) {
  if (data && data.data && Array.isArray(data.data.companies)) return data.data.companies
  if (data && Array.isArray(data.companies)) return data.companies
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
    const payload = {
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
