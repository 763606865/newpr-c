<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y>
			<view class="mobile-app">
				<view class="hero-card">
					<text class="eyebrow">WORKBENCH</text>
					<text class="hero-title">{{ title }}</text>
					<text class="hero-subtitle">当前应用还没有接入专属页面，先使用通用占位页承接后端动态菜单跳转。</text>
				</view>

				<view class="info-card">
					<text class="info-title">动态应用已接通</text>
					<text class="info-copy">应用标识：{{ appKey || 'unknown' }}</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				title: '应用页面',
				appKey: ''
			}
		},
		onLoad(options) {
			this.title = decodeURIComponent(options.title || '应用页面')
			this.appKey = decodeURIComponent(options.key || '')
			uni.setNavigationBarTitle({
				title: this.title
			})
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
