<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y>
			<view class="mobile-app">
				<view class="hero-card">
					<view class="hero-orbit orbit-a"></view>
					<view class="hero-orbit orbit-b"></view>
					<view class="hero-top">
						<view>
							<text class="eyebrow">AUTH CENTER</text>
							<text class="hero-title">欢迎回来，{{ profileName }}</text>
							<text class="hero-subtitle">今天也保持顺畅登录与快速协作。</text>
						</view>
						<view class="avatar-chip">{{ profileInitial }}</view>
					</view>
				</view>

				<view class="panel-section">
					<view class="section-head">
						<text class="section-title">快捷操作</text>
						<text class="section-meta">常用能力</text>
					</view>
					<view class="quick-apps-skeleton" v-if="loadingModules && !quickApps.length">
						<view class="quick-app-skeleton-item" v-for="item in skeletonCount" :key="`skeleton-${item}`">
							<view class="quick-app-skeleton-icon"></view>
							<view class="quick-app-skeleton-text"></view>
						</view>
					</view>
					<view class="quick-apps-card" v-else-if="quickApps.length">
						<view
							class="quick-app-item"
							v-for="app in quickApps"
							:key="app.key"
							@click="handleQuickApp(app)"
						>
							<view class="quick-app-icon">
								<image class="quick-app-icon-image" :src="app.iconPath" mode="aspectFit"></image>
							</view>
							<text class="quick-app-name">{{ app.name }}</text>
						</view>
					</view>
					<view class="empty-inline" v-else>
						<text class="empty-inline-text">{{ loadingModules ? '正在加载工作台组件' : '当前账号暂未分配工作台组件' }}</text>
					</view>
					<view class="section-strip">
						<text class="section-strip-label">今日状态</text>
						<text class="section-strip-value">{{ currentEmployeeName || profileStatus }} · {{ currentCompanyName || profilePhone || '未绑定手机号' }}</text>
					</view>
				</view>
			</view>
		</scroll-view>
		<!-- #ifdef H5 || APP-PLUS -->
		<app-tabbar active="home"></app-tabbar>
		<!-- #endif -->
	</view>
</template>

<script>
	import AppTabbar from '../../components/app-tabbar.vue'
	import { sendVerificationCode } from '../../api/auth'
	import { getModules } from '../../api/modules'
	import { getEmployee, getEmployeeUpdatedAt, getToken, getUser, getUsername } from '../../utils/auth'
	import { hasModulesCache } from '../../utils/modules-cache'
	import { isDebugEnabled, isLocalEnv } from '../../config/app'
	import { buildWorkbenchNavigation, getCompanyWorkbenchApps, getHomeWorkbenchApps } from '../../config/workbench'

	export default {
		components: {
			AppTabbar
		},
		data() {
			return {
				loadingModules: false,
				skeletonCount: 8,
				quickApps: [],
				username: '',
				user: null,
				employee: null,
				lastEmployeeUpdatedAt: 0,
				cloudTimeText: '',
				cloudPhone: ''
			}
		},
		computed: {
			profileName() {
				const user = this.user || {}
				return user.name || user.nickname || this.username || '新用户'
			},
			profilePhone() {
				const user = this.user || {}
				return user.phone || ''
			},
			profileStatus() {
				const user = this.user || {}
				return user.status === 'active' ? '正常' : (user.status || '未知')
			},
			currentCompanyName() {
				const employee = this.employee || {}
				if (employee.company && employee.company.name) return employee.company.name
				return employee.company_name || employee.enterprise_name || employee.organization_name || ''
			},
			currentEmployeeName() {
				const employee = this.employee || {}
				return employee.real_name || employee.name || employee.employee_name || employee.position_name || employee.title || ''
			},
			currentPositionName() {
				const employee = this.employee || {}
				if (employee.position && employee.position.name) return employee.position.name
				return employee.position_name || employee.title || ''
			},
			profileInitial() {
				return (this.profileName || 'U').slice(0, 1).toUpperCase()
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

			this.syncProfileFromStorage()
			this.fetchModules(true)
		},
		onPullDownRefresh() {
			this.syncProfileFromStorage()
			this.fetchModules(true).finally(() => {
				uni.stopPullDownRefresh()
			})
		},
		methods: {
			syncProfileFromStorage() {
				const user = getUser()
				this.user = user || null
				this.employee = getEmployee()
				this.lastEmployeeUpdatedAt = getEmployeeUpdatedAt()
				this.username = (user && (user.name || user.nickname || user.phone || user.email)) || getUsername()
			},
			async fetchModules(forceRefresh = false) {
				try {
					this.loadingModules = !hasModulesCache() || forceRefresh
					const { companies } = await getModules({}, { forceRefresh })
					this.quickApps = getHomeWorkbenchApps(getCompanyWorkbenchApps(companies, this.employee))
				} catch (error) {
					this.quickApps = []
					uni.showToast({
						title: error.message || '组件权限加载失败',
						icon: 'none'
					})
				} finally {
					this.loadingModules = false
				}
			},
			normalizePhone(phone) {
				return String(phone || '').replace(/\D/g, '').slice(0, 11)
			},
			isValidPhone(phone) {
				return /^1\d{10}$/.test(phone)
			},
			sendSmsCodeByCloud(phone) {
				const auth = uniCloud.importObject('auth')
				return auth.sendSmsCode({
					type: 'phone',
					account: phone,
					scene: 'login'
				})
			},
			sendSmsCodeByHttp(phone) {
				return sendVerificationCode({ phone })
			},
			async callGetServerTime() {
				try {
					const result = await uniCloud.callFunction({
						name: 'getServerTime'
					})

					const timestamp = result?.result?.data?.now
					if (!timestamp) {
						throw new Error('返回数据不完整')
					}

					this.cloudTimeText = new Date(timestamp).toLocaleString()
					uni.showToast({
						title: '调用成功',
						icon: 'success'
					})
				} catch (error) {
					this.cloudTimeText = ''
					uni.showToast({
						title: '调用失败，请先部署云函数',
						icon: 'none'
					})
				}
			},
			async sendSmsCode() {
				try {
					const phone = this.normalizePhone(this.cloudPhone)
					this.cloudPhone = phone

					if (!this.isValidPhone(phone)) {
						throw new Error('请输入正确的手机号')
					}

					if (isDebugEnabled()) {
						console.log('[index] sendSmsCode mode:', isLocalEnv() ? 'http' : 'cloud-object')
					}

					const result = isLocalEnv()
						? await this.sendSmsCodeByHttp(phone)
						: await this.sendSmsCodeByCloud(phone)

					if (result && result.code !== undefined && Number(result.code) !== 200) {
						throw new Error(result.message || result.msg || '验证码发送失败')
					}

					uni.showToast({
						title: result.message || '调用成功',
						icon: 'success'
					})
				} catch (error) {
					uni.showToast({
						title: error.message || '调用失败，请检查云对象是否已部署',
						icon: 'none'
					})
				}
			},
			handleQuickApp(app) {
				uni.navigateTo({
					url: buildWorkbenchNavigation(app)
				})
			}
		}
	}
</script>

<style>
	.page-shell {
		position: relative;
		min-height: 100vh;
		background: linear-gradient(180deg, #f7efe6 0%, #f3f6fb 40%, #eef3ff 100%);
		overflow: hidden;
	}

	.ambient {
		position: absolute;
		border-radius: 999rpx;
		filter: blur(8rpx);
		opacity: 0.7;
	}

	.ambient-left {
		width: 360rpx;
		height: 360rpx;
		top: -120rpx;
		left: -120rpx;
		background: rgba(255, 184, 108, 0.32);
	}

	.ambient-right {
		width: 420rpx;
		height: 420rpx;
		top: 180rpx;
		right: -160rpx;
		background: rgba(105, 164, 255, 0.18);
	}

	.page-scroll {
		height: 100vh;
	}

	.mobile-app {
		position: relative;
		z-index: 1;
		padding: 32rpx 24rpx 64rpx;
		display: flex;
		flex-direction: column;
		gap: 24rpx;
	}

	/* #ifdef H5 || APP-PLUS */
	.mobile-app {
		padding-bottom: calc(190rpx + env(safe-area-inset-bottom));
	}
	/* #endif */

	.hero-card {
		position: relative;
		overflow: hidden;
		padding: 36rpx;
		border-radius: 36rpx;
		background: linear-gradient(145deg, #183153 0%, #2f5f97 52%, #ffb86c 140%);
		box-shadow: 0 24rpx 60rpx rgba(35, 56, 103, 0.2);
		color: #ffffff;
	}

	.hero-orbit {
		position: absolute;
		border-radius: 50%;
		border: 2rpx solid rgba(255, 255, 255, 0.14);
		pointer-events: none;
	}

	.orbit-a {
		width: 220rpx;
		height: 220rpx;
		top: -72rpx;
		right: -34rpx;
	}

	.orbit-b {
		width: 124rpx;
		height: 124rpx;
		bottom: 18rpx;
		right: 142rpx;
	}

	.hero-top {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 20rpx;
	}

	.eyebrow {
		display: block;
		font-size: 20rpx;
		letter-spacing: 6rpx;
		color: rgba(255, 244, 225, 0.8);
	}

	.hero-title {
		display: block;
		margin-top: 18rpx;
		font-size: 50rpx;
		line-height: 1.2;
		font-weight: 700;
	}

	.hero-subtitle {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.82);
	}

	.avatar-chip {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 96rpx;
		height: 96rpx;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.16);
		font-size: 38rpx;
		font-weight: 700;
	}

	.hero-grid,
	.action-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20rpx;
		margin-top: 28rpx;
	}

	.stat-card,
	.action-card {
		border-radius: 28rpx;
		box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08);
	}

	.stat-card {
		padding: 24rpx;
		background: rgba(255, 255, 255, 0.14);
		backdrop-filter: blur(8rpx);
	}

	.accent-blue {
		border: 2rpx solid rgba(187, 224, 255, 0.28);
	}

	.accent-amber {
		border: 2rpx solid rgba(255, 224, 186, 0.24);
	}

	.stat-label {
		display: block;
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.76);
	}

	.stat-value {
		display: block;
		margin-top: 12rpx;
		font-size: 30rpx;
		font-weight: 600;
		color: #ffffff;
		word-break: break-all;
	}

	.panel-section {
		display: flex;
		flex-direction: column;
		gap: 20rpx;
	}

	.section-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		padding: 0 8rpx;
	}

	.section-title {
		font-size: 36rpx;
		font-weight: 700;
		color: #1d2d4d;
	}

	.section-meta {
		font-size: 22rpx;
		color: #8793ab;
	}

	.quick-apps-card {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 18rpx 12rpx;
		padding: 24rpx 18rpx;
		border-radius: 28rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 249, 255, 0.92) 100%);
		border: 2rpx solid rgba(232, 238, 249, 0.88);
		box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08);
	}

	.quick-apps-skeleton {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 18rpx 12rpx;
		padding: 24rpx 18rpx;
		border-radius: 28rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 249, 255, 0.92) 100%);
		border: 2rpx solid rgba(232, 238, 249, 0.88);
		box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08);
	}

	.quick-app-skeleton-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12rpx;
		padding: 8rpx 0;
	}

	.quick-app-skeleton-icon,
	.quick-app-skeleton-text {
		position: relative;
		overflow: hidden;
		background: rgba(221, 229, 242, 0.72);
	}

	.quick-app-skeleton-icon::after,
	.quick-app-skeleton-text::after {
		content: '';
		position: absolute;
		inset: 0;
		transform: translateX(-100%);
		background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.72) 50%, rgba(255, 255, 255, 0) 100%);
		animation: shimmer 1.4s ease-in-out infinite;
	}

	.quick-app-skeleton-icon {
		width: 92rpx;
		height: 92rpx;
		border-radius: 28rpx;
	}

	.quick-app-skeleton-text {
		width: 76rpx;
		height: 20rpx;
		border-radius: 999rpx;
	}

	.quick-app-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12rpx;
		padding: 8rpx 0;
	}

	.quick-app-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 92rpx;
		height: 92rpx;
		border-radius: 28rpx;
		background: linear-gradient(145deg, #24406a 0%, #4f7ec8 100%);
		box-shadow: 0 14rpx 28rpx rgba(37, 58, 97, 0.12);
	}

	.quick-app-icon-image {
		width: 48rpx;
		height: 48rpx;
	}

	.quick-app-name {
		font-size: 22rpx;
		line-height: 1.4;
		color: #223250;
		text-align: center;
	}

	.empty-inline {
		padding: 22rpx 24rpx;
		border-radius: 24rpx;
		background: rgba(255, 255, 255, 0.88);
		border: 2rpx dashed rgba(214, 223, 241, 0.9);
	}

	.empty-inline-text {
		font-size: 24rpx;
		line-height: 1.6;
		color: #7b89a1;
	}

	.section-strip {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 18rpx 22rpx;
		border-radius: 20rpx;
		background: linear-gradient(90deg, rgba(255, 184, 108, 0.12) 0%, rgba(105, 164, 255, 0.12) 100%);
		border: 2rpx solid rgba(225, 234, 251, 0.8);
	}

	.section-strip-label {
		font-size: 22rpx;
		color: #75839d;
	}

	.section-strip-value {
		font-size: 24rpx;
		font-weight: 600;
		color: #203353;
	}

	.identity-card {
		padding: 22rpx;
		border-radius: 24rpx;
		background: rgba(255, 255, 255, 0.88);
		border: 2rpx solid rgba(229, 236, 249, 0.92);
		box-shadow: 0 16rpx 34rpx rgba(37, 58, 97, 0.06);
	}

	.identity-line {
		display: flex;
		justify-content: space-between;
		gap: 20rpx;
		padding: 10rpx 0;
	}

	.identity-label {
		font-size: 22rpx;
		color: #7b89a1;
	}

	.identity-value {
		max-width: 420rpx;
		text-align: right;
		font-size: 24rpx;
		font-weight: 600;
		color: #21304b;
		word-break: break-all;
	}

	.action-card {
		padding: 26rpx;
		display: flex;
		flex-direction: column;
		gap: 18rpx;
		background: linear-gradient(180deg, #ffffff 0%, #f7faff 100%);
	}

	.muted-card {
		background: linear-gradient(180deg, #fffaf2 0%, #ffffff 100%);
	}

	.action-title {
		font-size: 28rpx;
		font-weight: 600;
		color: #223250;
	}

	.action-copy {
		font-size: 24rpx;
		line-height: 1.6;
		color: #76829b;
	}

	.phone-input {
		height: 88rpx;
		border: 2rpx solid #dce7fb;
		border-radius: 18rpx;
		padding: 0 22rpx;
		font-size: 28rpx;
		color: #2d3855;
		background: #fbfdff;
	}

	.solid-button,
	.outline-button {
		margin-top: 4rpx;
		border-radius: 18rpx;
		font-size: 28rpx;
	}

	.outline-button {
		color: #1f4f8f;
		background: #edf5ff;
	}

	.cloud-result {
		font-size: 24rpx;
		line-height: 1.5;
		color: #405780;
		word-break: break-all;
	}

	@keyframes shimmer {
		100% {
			transform: translateX(100%);
		}
	}
</style>
