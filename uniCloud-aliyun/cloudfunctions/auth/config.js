const APP_ENVS = {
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

const DEFAULT_BACKEND_BASE_URL = 'http://newpr-backend.liujunlintest.fun'

const CURRENT_ENV = normalizeAppEnv(process.env.VUE_APP_ENV)

module.exports = {
	APP_ENVS,
	CURRENT_ENV,
	BACKEND_BASE_URL: process.env.BACKEND_BASE_URL || process.env.VUE_APP_API_BASE || DEFAULT_BACKEND_BASE_URL,
	SERVICE_TOKEN: process.env.SERVICE_TOKEN || '',
	REQUEST_TIMEOUT: 10000,
	DEBUG: parseBoolean(process.env.DEBUG || process.env.VUE_APP_DEBUG, CURRENT_ENV !== APP_ENVS.PRODUCTION)
}
