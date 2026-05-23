<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y>
			<view class="mobile-app">
				<view class="profile-card">
					<view class="profile-glow"></view>
					<view class="profile-badge">{{ profileInitial }}</view>
					<text class="profile-name">{{ profileName }}</text>
					<text class="profile-detail">{{ profileEmail || profilePhone || '暂无联系方式' }}</text>
					<view class="profile-tags">
						<text class="profile-tag">{{ profileStatus }}</text>
						<text class="profile-tag">{{ profileGender }}</text>
					</view>
				</view>

				<view class="employee-card">
					<view class="employee-head">
						<view>
							<text class="employee-title">当前企业身份</text>
							<text class="employee-subtitle">可按企业切换当前 employee</text>
						</view>
						<button class="switch-button" size="mini" :disabled="switchingEmployee" @click="handleSwitchEmployee">切换企业</button>
					</view>
					<view class="employee-grid">
						<view class="employee-cell">
							<text class="employee-label">企业</text>
							<text class="employee-value">{{ currentCompanyName || '未选择' }}</text>
						</view>
						<view class="employee-cell">
							<text class="employee-label">员工身份</text>
							<text class="employee-value">{{ currentEmployeeName || '未选择' }}</text>
						</view>
					</view>
				</view>

				<view class="profile-list">
					<view class="profile-item">
						<text class="profile-item-label">昵称</text>
						<text class="profile-item-value">{{ profileNickname || '未设置' }}</text>
					</view>
					<view class="profile-item">
						<text class="profile-item-label">邮箱</text>
						<text class="profile-item-value">{{ profileEmail || '未设置' }}</text>
					</view>
					<view class="profile-item">
						<text class="profile-item-label">最近登录</text>
						<text class="profile-item-value">{{ profileLastLogin || '暂无记录' }}</text>
					</view>
				</view>

				<button class="logout-button" type="warn" @click="handleLogout">退出登录</button>
			</view>
		</scroll-view>
		<!-- #ifdef H5 || APP-PLUS -->
		<app-tabbar active="profile"></app-tabbar>
		<!-- #endif -->
	</view>
</template>

	<script>
		import AppTabbar from '../../components/app-tabbar.vue'
		import { getCurrentUserProfile, logout, refreshToken } from '../../api/auth'
		import { clearAuth, getEmployee, getToken, getUser, getUsername, setEmployee, setToken, setUser } from '../../utils/auth'

	export default {
		components: {
			AppTabbar
		},
		data() {
			return {
				user: null,
				employee: null,
				username: '',
				switchingEmployee: false
			}
		},
		computed: {
			profileName() {
				const user = this.user || {}
				return user.name || user.nickname || this.username || '新用户'
			},
			profileNickname() {
				return (this.user && this.user.nickname) || ''
			},
			profilePhone() {
				return (this.user && this.user.phone) || ''
			},
			profileEmail() {
				return (this.user && this.user.email) || ''
			},
			profileStatus() {
				const status = this.user && this.user.status
				return status === 'active' ? '正常' : (status || '未知')
			},
			profileGender() {
				const gender = Number(this.user && this.user.gender)
				if (gender === 1) return '男'
				if (gender === 2) return '女'
				return '未设置'
			},
			profileLastLogin() {
				return (this.user && this.user.last_login_at) || ''
			},
			profileInitial() {
				return (this.profileName || 'U').slice(0, 1).toUpperCase()
			},
			employees() {
				return (this.user && Array.isArray(this.user.employees) ? this.user.employees : []).filter(Boolean)
			},
			currentEmployeeName() {
				const employee = this.employee || {}
				return employee.real_name || employee.name || employee.employee_name || employee.position_name || employee.title || ''
			},
			currentCompanyName() {
				const employee = this.employee || {}
				if (employee.company && employee.company.name) return employee.company.name
				return employee.company_name || employee.enterprise_name || employee.organization_name || ''
			}
		},
		onShow() {
			// #ifdef APP-PLUS
			uni.hideTabBar()
			// #endif

			if (!getToken()) {
				uni.reLaunch({
					url: '/pages/login/login'
				})
				return
			}

			const user = getUser()
			this.user = user || null
			this.employee = this.buildCurrentEmployee(getEmployee())
			this.username = (user && (user.name || user.nickname || user.phone || user.email)) || getUsername()
		},
		methods: {
			getEmployeeOptionLabel(employee, index) {
				const companyName = (employee.company && employee.company.name) || employee.company_name || employee.enterprise_name || employee.organization_name || `企业${index + 1}`
				const employeeName = employee.real_name || employee.name || employee.employee_name || employee.position_name || employee.title || `身份${index + 1}`
				return `${companyName} / ${employeeName}`
			},
			buildCurrentEmployee(nextEmployee) {
				if (nextEmployee) return nextEmployee

				const matched = this.employees.find((item) => item && (item.is_current || item.current || item.selected))
				return matched || this.employees[0] || null
			},
			async applyCurrentProfile() {
				const result = await getCurrentUserProfile()
				if (result.token) {
					setToken(result.token, result.tokenType)
				}

				const nextUser = result.user || getUser() || null
				const nextEmployee = this.buildCurrentEmployee(result.employee)
				this.user = nextUser
				this.employee = nextEmployee
				this.username = (nextUser && (nextUser.name || nextUser.nickname || nextUser.phone || nextUser.email)) || getUsername()
				setUser(nextUser)
				setEmployee(nextEmployee)
			},
			async switchEmployee(nextEmployee) {
				const employeeId = Number(nextEmployee && (nextEmployee.id || nextEmployee.employee_id))
				if (!employeeId) {
					throw new Error('当前员工身份缺少 employee_id')
				}

				const currentId = Number(this.employee && (this.employee.id || this.employee.employee_id))
				if (currentId && currentId === employeeId) {
					return
				}

				const refreshed = await refreshToken({ employee_id: employeeId })
				setToken(refreshed.token, refreshed.tokenType)
				await this.applyCurrentProfile()
			},
			handleSwitchEmployee() {
				if (!this.employees.length) {
					uni.showToast({
						title: '暂无可切换的企业身份',
						icon: 'none'
					})
					return
				}

				uni.showActionSheet({
					itemList: this.employees.map((item, index) => this.getEmployeeOptionLabel(item, index)),
					success: async ({ tapIndex }) => {
						const nextEmployee = this.employees[tapIndex]
						if (!nextEmployee || this.switchingEmployee) return

						try {
							this.switchingEmployee = true
							await this.switchEmployee(nextEmployee)
							uni.showToast({
								title: '企业身份已切换',
								icon: 'success'
							})
							setTimeout(() => {
								uni.switchTab({
									url: '/pages/index/index'
								})
							}, 300)
						} catch (error) {
							uni.showToast({
								title: error.message || '企业切换失败',
								icon: 'none'
							})
						} finally {
							this.switchingEmployee = false
						}
					}
				})
			},
			async handleLogout() {
				try {
					await logout()
					clearAuth()
					uni.showToast({
						title: '已退出登录',
						icon: 'none'
					})
					uni.reLaunch({
						url: '/pages/login/login'
					})
				} catch (error) {
					uni.showToast({
						title: error.message || '退出登录失败',
						icon: 'none'
					})
				}
			}
		}
	}
</script>

<style>
	.page-shell { position: relative; min-height: 100vh; background: linear-gradient(180deg, #f7efe6 0%, #f3f6fb 40%, #eef3ff 100%); overflow: hidden; }
	.ambient { position: absolute; border-radius: 999rpx; filter: blur(8rpx); opacity: 0.7; }
	.ambient-left { width: 360rpx; height: 360rpx; top: -120rpx; left: -120rpx; background: rgba(255, 184, 108, 0.32); }
	.ambient-right { width: 420rpx; height: 420rpx; top: 180rpx; right: -160rpx; background: rgba(105, 164, 255, 0.18); }
	.page-scroll { height: 100vh; }
	.mobile-app { position: relative; z-index: 1; padding: 32rpx 24rpx 64rpx; display: flex; flex-direction: column; gap: 24rpx; }
	/* #ifdef H5 || APP-PLUS */
	.mobile-app { padding-bottom: calc(190rpx + env(safe-area-inset-bottom)); }
	/* #endif */
	.profile-card, .profile-list { border-radius: 28rpx; background: rgba(255, 255, 255, 0.9); box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08); }
	.profile-card { position: relative; overflow: hidden; padding: 36rpx 28rpx; display: flex; flex-direction: column; align-items: center; gap: 14rpx; background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%); border: 2rpx solid rgba(235, 240, 249, 0.9); }
	.profile-glow { position: absolute; top: -46rpx; right: -12rpx; width: 240rpx; height: 120rpx; border-radius: 50%; background: radial-gradient(circle, rgba(255,184,108,0.22) 0%, rgba(255,184,108,0) 72%); }
	.profile-badge { display: flex; align-items: center; justify-content: center; width: 112rpx; height: 112rpx; border-radius: 50%; background: linear-gradient(145deg, #ffb86c 0%, #e16d5d 100%); color: #fff; font-size: 40rpx; font-weight: 700; }
	.profile-name { font-size: 38rpx; font-weight: 700; color: #21314c; }
	.profile-detail, .profile-item-label { font-size: 24rpx; color: #73819a; }
	.profile-tags { display: flex; gap: 12rpx; flex-wrap: wrap; justify-content: center; }
	.profile-tag { padding: 10rpx 18rpx; border-radius: 999rpx; font-size: 22rpx; color: #314969; background: #edf4ff; }
	.employee-card { padding: 28rpx 24rpx; border-radius: 28rpx; background: linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(248,251,255,0.92) 100%); border: 2rpx solid rgba(235,240,249,0.9); box-shadow: 0 18rpx 44rpx rgba(37,58,97,0.08); }
	.employee-head { display: flex; justify-content: space-between; align-items: center; gap: 16rpx; }
	.employee-title { display: block; font-size: 30rpx; font-weight: 700; color: #203353; }
	.employee-subtitle { display: block; margin-top: 8rpx; font-size: 22rpx; color: #7d8ba2; }
	.switch-button { margin: 0; color: #1f4f8f; background: #edf5ff; border-radius: 999rpx; }
	.employee-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18rpx; margin-top: 22rpx; }
	.employee-cell { padding: 20rpx; border-radius: 20rpx; background: rgba(240,246,255,0.82); }
	.employee-label { display: block; font-size: 22rpx; color: #7c8ca4; }
	.employee-value { display: block; margin-top: 10rpx; font-size: 26rpx; line-height: 1.5; font-weight: 600; color: #233450; word-break: break-all; }
	.profile-list { padding: 10rpx 24rpx; border: 2rpx solid rgba(235, 240, 249, 0.9); }
	.profile-item { display: flex; justify-content: space-between; align-items: center; gap: 20rpx; padding: 24rpx 0; border-bottom: 2rpx solid #eef2f8; }
	.profile-item:last-child { border-bottom: 0; }
	.profile-item-value { max-width: 380rpx; text-align: right; word-break: break-all; font-size: 24rpx; color: #243551; }
	.logout-button { margin-top: 8rpx; border-radius: 18rpx; font-size: 28rpx; }
</style>
