const MODULES_CACHE_KEY = 'modules_cache'
const MODULES_CACHE_TTL = 5 * 60 * 1000

function normalizeCachePayload(payload) {
  if (!payload || !Array.isArray(payload.companies)) return null

  return {
    companies: payload.companies,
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
