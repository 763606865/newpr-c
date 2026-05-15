import { getApiBaseUrl } from '../config/app'
import { clearAuth, getAuthHeader } from './auth'

function getResponseMessage(responseData, fallbackMessage) {
  if (responseData && (responseData.message || responseData.msg)) {
    return responseData.message || responseData.msg
  }

  if (responseData && responseData.data && (responseData.data.message || responseData.data.msg)) {
    return responseData.data.message || responseData.data.msg
  }

  return fallbackMessage
}

function buildRequestError(statusCode, responseData, fallbackMessage) {
  const error = new Error(getResponseMessage(responseData, fallbackMessage))
  error.statusCode = statusCode
  error.businessCode = responseData && responseData.code !== undefined ? Number(responseData.code) : statusCode
  error.responseData = responseData || null
  return error
}

function getCurrentRoute() {
  const pages = getCurrentPages()
  const currentPage = pages.length ? pages[pages.length - 1] : null
  return currentPage ? `/${currentPage.route}` : ''
}

function handleUnauthorized() {
  clearAuth()

  const currentRoute = getCurrentRoute()
  const isLoginPage = currentRoute === '/pages/login/login'
  if (isLoginPage) return

  uni.showToast({
    title: '登录已过期，请重新登录',
    icon: 'none'
  })

  uni.reLaunch({
    url: '/pages/login/login'
  })
}

export function request(options) {
  const {
    url,
    method = 'GET',
    data,
    header = {},
    withAuth = false,
    redirectOn401 = true
  } = options

  const requestUrl = /^https?:\/\//.test(url) ? url : `${getApiBaseUrl()}${url}`
  const requestHeader = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(withAuth ? getAuthHeader() : {}),
    ...header
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url: requestUrl,
      method,
      data,
      header: requestHeader,
      success: (res) => {
        const { statusCode, data: responseData } = res

        if (statusCode < 200 || statusCode >= 300) {
          const error = buildRequestError(statusCode, responseData, `请求失败(${statusCode})`)
          if (redirectOn401 && Number(error.businessCode || error.statusCode) === 401) {
            error.isAuthExpired = true
            handleUnauthorized()
          }
          reject(error)
          return
        }

        const businessCode = responseData && responseData.code
        if (businessCode !== undefined && Number(businessCode) !== 200) {
          const error = buildRequestError(statusCode, responseData, '请求失败')
          if (redirectOn401 && Number(error.businessCode) === 401) {
            error.isAuthExpired = true
            handleUnauthorized()
          }
          reject(error)
          return
        }

        resolve(responseData || {})
      },
      fail: (error) => {
        reject(new Error(error.errMsg || '网络连接失败'))
      }
    })
  })
}

export { getResponseMessage }
