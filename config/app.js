export const APP_ENV = 'local'
export const APP_DEBUG = true

export const API_HOSTS = {
  local: 'http://local.newpr-api.com',
  production: 'https://your-test-api-host.com'
}

export function isLocalEnv() {
  return APP_ENV === 'local'
}

export function isDebugEnabled() {
  return APP_DEBUG === true
}

export function getApiBaseUrl() {
  return API_HOSTS[APP_ENV] || API_HOSTS.production
}
