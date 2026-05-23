const MODULES_CACHE_KEY = 'modules_cache'
const MODULES_CACHE_TTL = 5 * 60 * 1000

function normalizeCachePayload(payload) {
  if (!payload) return null

  const company = payload.company || (Array.isArray(payload.companies) ? payload.companies[0] : null)
  const companies = Array.isArray(payload.companies)
    ? payload.companies
    : (company ? [company] : [])

  if (!company && !companies.length) return null

  return {
    company: company || null,
    companies,
    raw: payload.raw || null,
    cachedAt: Number(payload.cachedAt || Date.now())
  }
}

export function getModulesCache() {
  const cache = normalizeCachePayload(uni.getStorageSync(MODULES_CACHE_KEY))
  if (!cache) return null

  if (Date.now() - cache.cachedAt > MODULES_CACHE_TTL) {
    clearModulesCache()
    return null
  }

  return cache
}

export function setModulesCache(payload) {
  const cache = normalizeCachePayload({
    ...payload,
    cachedAt: Date.now()
  })
  if (!cache) return null

  uni.setStorageSync(MODULES_CACHE_KEY, cache)
  return cache
}

export function clearModulesCache() {
  uni.removeStorageSync(MODULES_CACHE_KEY)
}

export function hasModulesCache() {
  return !!getModulesCache()
}
