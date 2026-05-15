<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y>
			<view class="mobile-app">
				<view class="hero-card">
					<view class="hero-icon">
						<image class="hero-icon-image" :src="pageMeta.iconPath" mode="aspectFit"></image>
					</view>
					<text class="eyebrow">WORKBENCH</text>
					<text class="hero-title">{{ pageMeta.name }}</text>
					<text class="hero-subtitle">{{ pageMeta.description }}</text>
				</view>

				<view class="info-card">
					<text class="info-title">页面骨架已就绪</text>
					<text class="info-copy">这里可以继续接入接口、权限校验、列表数据和业务表单。当前先保留统一的业务落位页，便于首页与更多应用完成真实路由跳转。</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { getWorkbenchMetaByKey } from '../config/workbench'

	export default {
		props: {
			pageKey: {
				type: String,
				default: ''
			}
		},
		computed: {
			pageMeta() {
				return getWorkbenchMetaByKey(this.pageKey) || {
					name: '应用页面',
					description: '当前应用页面正在建设中。',
					iconPath: '/static/workbench/more.svg'
				}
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

	.hero-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 96rpx;
		height: 96rpx;
		border-radius: 28rpx;
		background: rgba(255, 255, 255, 0.16);
	}

	.hero-icon-image {
		width: 52rpx;
		height: 52rpx;
	}

	.eyebrow {
		display: block;
		margin-top: 24rpx;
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

	.info-card {
		padding: 28rpx;
		border-radius: 28rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 249, 255, 0.92) 100%);
		border: 2rpx solid rgba(232, 238, 249, 0.88);
		box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08);
	}

	.info-title {
		display: block;
		font-size: 30rpx;
		font-weight: 700;
		color: #223250;
	}

	.info-copy {
		display: block;
		margin-top: 16rpx;
		font-size: 24rpx;
		line-height: 1.7;
		color: #76829b;
	}
</style>
