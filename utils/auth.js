import { clearModulesCache } from './modules-cache'

const TOKEN_KEY = 'token'
const TOKEN_TYPE_KEY = 'token_type'
const USER_KEY = 'user'
const EMPLOYEE_KEY = 'employee'
const EMPLOYEE_UPDATED_AT_KEY = 'employee_updated_at'
const USERNAME_KEY = 'username'

function normalizeTokenType(tokenType) {
  return String(tokenType || 'Bearer').trim()
}

export function getToken() {
  return uni.getStorageSync(TOKEN_KEY)
}

export function setToken(token, tokenType = 'Bearer') {
  uni.setStorageSync(TOKEN_KEY, token)
  uni.setStorageSync(TOKEN_TYPE_KEY, normalizeTokenType(tokenType))
}

export function removeToken() {
  uni.removeStorageSync(TOKEN_KEY)
  uni.removeStorageSync(TOKEN_TYPE_KEY)
}

export function getTokenType() {
  return uni.getStorageSync(TOKEN_TYPE_KEY) || 'Bearer'
}

export function setTokenType(tokenType) {
  uni.setStorageSync(TOKEN_TYPE_KEY, normalizeTokenType(tokenType))
}

export function getUsername() {
  const cachedUsername = uni.getStorageSync(USERNAME_KEY)
  if (cachedUsername) return cachedUsername

  const user = getUser()
  if (!user) return ''

  return user.name || user.nickname || user.phone || user.email || ''
}

export function setUsername(username) {
  uni.setStorageSync(USERNAME_KEY, username)
}

export function getUser() {
  return uni.getStorageSync(USER_KEY) || null
}

export function setUser(user) {
  uni.setStorageSync(USER_KEY, user || null)
  if (user) {
    setUsername(user.name || user.nickname || user.phone || user.email || '')
  }
}

export function getEmployee() {
  return uni.getStorageSync(EMPLOYEE_KEY) || null
}

export function setEmployee(employee) {
  uni.setStorageSync(EMPLOYEE_KEY, employee || null)
  uni.setStorageSync(EMPLOYEE_UPDATED_AT_KEY, Date.now())
}

export function clearEmployee() {
  uni.removeStorageSync(EMPLOYEE_KEY)
  uni.removeStorageSync(EMPLOYEE_UPDATED_AT_KEY)
}

export function getEmployeeUpdatedAt() {
  return Number(uni.getStorageSync(EMPLOYEE_UPDATED_AT_KEY) || 0)
}

export function getAuthHeader(token = getToken(), tokenType = getTokenType()) {
  if (!token) return {}

  const normalizedType = normalizeTokenType(tokenType)
  const normalizedKey = normalizedType.toLowerCase()

  if (normalizedKey === 'x-access-token') {
    return {
      'X-Access-Token': token
    }
  }

  if (normalizedKey === 'x-token') {
    return {
      'X-Token': token
    }
  }

  if (normalizedKey === 'authorization') {
    return {
      Authorization: token
    }
  }

  const authorizationTypes = {
    bearer: 'Bearer',
    basic: 'Basic',
    digest: 'Digest',
    token: 'Token',
    jwt: 'JWT'
  }

  if (authorizationTypes[normalizedKey]) {
    return {
      Authorization: `${authorizationTypes[normalizedKey]} ${token}`
    }
  }

  return {
    Authorization: `${normalizedType} ${token}`
  }
}

export function clearAuth() {
  removeToken()
  uni.removeStorageSync(USER_KEY)
  clearEmployee()
  uni.removeStorageSync(USERNAME_KEY)
  clearModulesCache()
}
