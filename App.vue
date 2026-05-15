<script>
	import { getCurrentUserProfile } from './api/auth'
	import { getToken, getUser, setEmployee, setToken, setUser } from './utils/auth'

	let isCheckingSession = false

	function getRouteState() {
		const pages = getCurrentPages()
		const currentPage = pages.length ? pages[pages.length - 1] : null
		const currentRoute = currentPage ? `/${currentPage.route}` : ''
		const isLoginPage = currentRoute === '/pages/login/login'
		return {
			currentRoute,
			isLoginPage
		}
	}

	function checkLoginRoute() {
		const { isLoginPage } = getRouteState()
		const hasToken = !!getToken()

		if (!hasToken && !isLoginPage) {
			uni.reLaunch({
				url: '/pages/login/login'
			})
		}

		if (hasToken && isLoginPage) {
			uni.switchTab({
				url: '/pages/index/index'
			})
		}
	}

	async function ensureSession() {
		if (isCheckingSession) {
			return
		}

		const token = getToken()
		const { isLoginPage } = getRouteState()

		if (!token) {
			checkLoginRoute()
			return
		}

		isCheckingSession = true

		try {
			const result = await getCurrentUserProfile()
			if (result.token) {
				setToken(result.token, result.tokenType)
			}
			if (result.user || getUser()) {
				setUser(result.user || getUser())
			}
			setEmployee(result.employee)

			if (isLoginPage) {
				uni.switchTab({
					url: '/pages/index/index'
				})
			}
		} catch (error) {
			if (error && error.isAuthExpired) {
				return
			}

			checkLoginRoute()
		} finally {
			isCheckingSession = false
		}
	}

	export default {
		onLaunch: function() {
			console.log('App Launch')
			ensureSession()
		},
		onShow: function() {
			console.log('App Show')
			ensureSession()
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/*每个页面公共css */
	.uni-app--showtabbar uni-page-body {
		height: calc(100% - var(--window-bottom));
	}
</style>
