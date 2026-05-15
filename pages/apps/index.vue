<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y>
			<view class="mobile-app">
				<view class="hero-card">
					<text class="eyebrow">WORK APPS</text>
					<text class="hero-title">更多应用</text>
					<text class="hero-subtitle">{{ companyName ? `当前企业：${companyName}` : '统一查看当前企业下可访问的工作台组件。' }}</text>
				</view>

				<view class="apps-skeleton" v-if="loading && !appList.length">
					<view class="app-row skeleton-row" v-for="item in skeletonCount" :key="`app-skeleton-${item}`">
						<view class="app-row-icon skeleton-icon"></view>
						<view class="app-row-body">
							<view class="skeleton-line skeleton-title"></view>
							<view class="skeleton-line skeleton-copy"></view>
						</view>
						<view class="skeleton-arrow"></view>
					</view>
				</view>
				<view class="apps-panel" v-else-if="appList.length">
					<view
						class="app-row"
						v-for="app in appList"
						:key="app.key"
						@click="openApp(app)"
					>
						<view class="app-row-icon">
							<image class="app-row-icon-image" :src="app.iconPath" mode="aspectFit"></image>
						</view>
						<view class="app-row-body">
							<text class="app-row-title">{{ app.name }}</text>
							<text class="app-row-copy">{{ app.description }}</text>
						</view>
						<text class="app-row-arrow">进入</text>
					</view>
				</view>
				<view class="empty-card" v-else>
					<text class="empty-title">{{ loading ? '正在加载应用权限' : '暂无可访问应用' }}</text>
					<text class="empty-copy">{{ loading ? '请稍候，正在同步当前企业的组件权限。' : '当前账号还没有被分配工作台组件，请联系管理员配置后端菜单权限。' }}</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { getModules } from '../../api/modules'
	import { buildWorkbenchNavigation, getCompanyWorkbenchApps, getCurrentModulesCompany } from '../../config/workbench'
	import { getEmployee } from '../../utils/auth'
	import { hasModulesCache } from '../../utils/modules-cache'

	export default {
		data() {
			return {
				loading: false,
				companyName: '',
				skeletonCount: 4,
				appList: []
			}
		},
		onShow() {
			this.fetchAppList(true)
		},
		methods: {
			async fetchAppList(forceRefresh = false) {
				try {
					this.loading = !hasModulesCache() || forceRefresh
					const employee = getEmployee()
					const { companies } = await getModules({}, { forceRefresh })
					const currentCompany = getCurrentModulesCompany(companies, employee)
					this.companyName = currentCompany && currentCompany.name ? currentCompany.name : ''
					this.appList = getCompanyWorkbenchApps(companies, employee)
				} catch (error) {
					this.companyName = ''
					this.appList = []
					uni.showToast({
						title: error.message || '组件权限加载失败',
						icon: 'none'
					})
				} finally {
					this.loading = false
				}
			},
			openApp(app) {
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

	.hero-card {
		padding: 36rpx;
		border-radius: 36rpx;
		background: linear-gradient(145deg, #183153 0%, #2f5f97 52%, #ffb86c 140%);
		box-shadow: 0 24rpx 60rpx rgba(35, 56, 103, 0.2);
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
		color: #ffffff;
	}

	.hero-subtitle {
		display: block;
		margin-top: 16rpx;
		font-size: 26rpx;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.82);
	}

	.apps-panel {
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}

	.apps-skeleton {
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}

	.app-row {
		display: flex;
		align-items: center;
		gap: 18rpx;
		padding: 24rpx;
		border-radius: 28rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 249, 255, 0.92) 100%);
		border: 2rpx solid rgba(232, 238, 249, 0.88);
		box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08);
	}

	.skeleton-row {
		pointer-events: none;
	}

	.app-row-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 88rpx;
		height: 88rpx;
		border-radius: 24rpx;
		background: linear-gradient(145deg, #24406a 0%, #4f7ec8 100%);
		flex-shrink: 0;
	}

	.app-row-icon-image {
		width: 46rpx;
		height: 46rpx;
	}

	.skeleton-icon,
	.skeleton-line,
	.skeleton-arrow {
		position: relative;
		overflow: hidden;
		background: rgba(221, 229, 242, 0.72);
	}

	.skeleton-icon::after,
	.skeleton-line::after,
	.skeleton-arrow::after {
		content: '';
		position: absolute;
		inset: 0;
		transform: translateX(-100%);
		background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.72) 50%, rgba(255, 255, 255, 0) 100%);
		animation: shimmer 1.4s ease-in-out infinite;
	}

	.skeleton-title {
		width: 180rpx;
		height: 24rpx;
		border-radius: 999rpx;
	}

	.skeleton-copy {
		width: 300rpx;
		height: 20rpx;
		border-radius: 999rpx;
	}

	.skeleton-arrow {
		width: 48rpx;
		height: 20rpx;
		border-radius: 999rpx;
		flex-shrink: 0;
	}

	.app-row-body {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 8rpx;
	}

	.app-row-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #223250;
	}

	.app-row-copy {
		font-size: 24rpx;
		line-height: 1.5;
		color: #76829b;
	}

	.app-row-arrow {
		font-size: 24rpx;
		color: #1f4f8f;
	}

	.empty-card {
		padding: 34rpx 28rpx;
		border-radius: 28rpx;
		background: rgba(255, 255, 255, 0.88);
		border: 2rpx dashed rgba(214, 223, 241, 0.9);
	}

	.empty-title {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		color: #223250;
	}

	.empty-copy {
		display: block;
		margin-top: 10rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: #7b89a1;
	}

	@keyframes shimmer {
		100% {
			transform: translateX(100%);
		}
	}
</style>
