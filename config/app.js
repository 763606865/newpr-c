export const APP_ENVS = {
  LOCAL: 'local',
  TEST: 'test',
  PRODUCTION: 'production'
}

function normalizeAppEnv(envName) {
  const normalized = String(envName || '').trim().toLowerCase()

  if (normalized === APP_ENVS.LOCAL) {
    return APP_ENVS.LOCAL
  }

  if (normalized === APP_ENVS.TEST || normalized === 'development' || normalized === 'dev') {
    return APP_ENVS.TEST
  }

  if (normalized === APP_ENVS.PRODUCTION || normalized === 'prod') {
    return APP_ENVS.PRODUCTION
  }

  return APP_ENVS.LOCAL
}

function parseBoolean(value, fallbackValue) {
  if (value === true || value === 'true') return true
  if (value === false || value === 'false') return false
  return fallbackValue
}

function removeTrailingSlash(url) {
  return String(url || '').replace(/\/$/, '')
}

const DEFAULT_API_BASE_URL = 'http://newpr-backend.liujunlintest.fun'

export const APP_ENV = normalizeAppEnv(process.env.VUE_APP_ENV)

export const API_HOSTS = {
  [APP_ENV]: removeTrailingSlash(process.env.VUE_APP_API_BASE || DEFAULT_API_BASE_URL)
}

export function getAppEnv() {
  return APP_ENV
}

export function isLocalEnv() {
  return APP_ENV === APP_ENVS.LOCAL
}

export function isTestEnv() {
  return APP_ENV === APP_ENVS.TEST
}

export function isProductionEnv() {
  return APP_ENV === APP_ENVS.PRODUCTION
}

export function isDebugEnabled() {
  return parseBoolean(process.env.VUE_APP_DEBUG, APP_ENV !== APP_ENVS.PRODUCTION)
}

export function getApiBaseUrl() {
  return removeTrailingSlash(process.env.VUE_APP_API_BASE || DEFAULT_API_BASE_URL)
}
