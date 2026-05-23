import { request } from '../utils/request'

const LOGIN_PATH = '/api/auth/phone-login'
const SEND_CODE_PATH = '/api/auth/send-verification-code'
const PROFILE_PATH = '/api/auth/me'
const REFRESH_TOKEN_PATH = '/api/auth/refresh-token'
const LOGOUT_PATH = '/api/auth/logout'

function extractToken(responseData) {
  if (!responseData) return ''
  if (responseData.access_token) return responseData.access_token
  if (responseData.token) return responseData.token
  if (responseData.data && responseData.data.access_token) return responseData.data.access_token
  if (responseData.data && responseData.data.token) return responseData.data.token
  return ''
}

function extractTokenType(responseData) {
  if (!responseData) return 'Bearer'
  if (responseData.token_type) return responseData.token_type
  if (responseData.data && responseData.data.token_type) return responseData.data.token_type
  return 'Bearer'
}

function extractUser(responseData) {
  if (!responseData) return null
  if (responseData.user) return responseData.user
  if (responseData.data && responseData.data.user) return responseData.data.user
  return null
}

function extractEmployee(responseData) {
  if (!responseData) return null
  if (responseData.employee) return responseData.employee
  if (responseData.current_employee) return responseData.current_employee
  if (responseData.data && responseData.data.employee) return responseData.data.employee
  if (responseData.data && responseData.data.current_employee) return responseData.data.current_employee

  const user = extractUser(responseData)
  if (user && user.current_employee) return user.current_employee
  if (user && user.employee) return user.employee
  if (user && Array.isArray(user.employees) && user.employees.length) {
    return user.employees.find((item) => item && (item.is_current || item.current || item.selected)) || user.employees[0]
  }

  return null
}

function extractDisplayName(responseData, fallbackAccount) {
  const user = extractUser(responseData)
  if (user) {
    return user.name || user.nickname || user.phone || user.email || fallbackAccount
  }

  if (!responseData) return fallbackAccount
  if (responseData.username) return responseData.username
  if (responseData.phone) return responseData.phone
  if (responseData.account) return responseData.account
  if (responseData.data && responseData.data.username) return responseData.data.username
  if (responseData.data && responseData.data.phone) return responseData.data.phone
  if (responseData.data && responseData.data.account) return responseData.data.account
  return fallbackAccount
}

function normalizeAuthResult(responseData, fallbackAccount) {
  const token = extractToken(responseData)
  return {
    token,
    tokenType: extractTokenType(responseData),
    user: extractUser(responseData),
    employee: extractEmployee(responseData),
    username: extractDisplayName(responseData, fallbackAccount)
  }
}

export function sendVerificationCode(payload) {
  const phone = (payload.phone || '').trim()

  if (!phone) {
    return Promise.reject(new Error('手机号不能为空'))
  }

  return request({
    url: SEND_CODE_PATH,
    method: 'POST',
    data: {
      type: 'phone',
      account: phone,
      scene: 'login'
    }
  })
}

export function login(payload) {
  const phone = (payload.phone || '').trim()
  const code = (payload.code || '').trim()

  if (!phone || !code) {
    return Promise.reject(new Error('手机号或验证码不能为空'))
  }

  return request({
      url: LOGIN_PATH,
      method: 'POST',
      data: {
        phone,
        code
      }
    })
    .then((data) => {
      const result = normalizeAuthResult(data, phone)
      if (!result.token) {
        throw new Error('登录响应中缺少 token 字段')
      }

      return result
    })
}

export function getCurrentUserProfile() {
  return request({
      url: PROFILE_PATH,
      method: 'GET',
      withAuth: true
    })
    .then((data) => {
      const result = normalizeAuthResult(data, '')
      return {
        ...result,
        user: result.user || data.data || null
      }
    })
}

export function refreshToken(payload) {
  const employeeId = Number(payload && payload.employee_id)

  if (!employeeId) {
    return Promise.reject(new Error('缺少 employee_id'))
  }

  return request({
    url: REFRESH_TOKEN_PATH,
    method: 'POST',
    data: {
      employee_id: employeeId
    },
    withAuth: true
  }).then((data) => {
    const result = normalizeAuthResult(data, '')
    if (!result.token) {
      throw new Error('刷新 token 响应中缺少 token 字段')
    }

    return result
  })
}

export function logout() {
  return request({
    url: LOGOUT_PATH,
    method: 'POST',
    withAuth: true,
    redirectOn401: false
  })
}
