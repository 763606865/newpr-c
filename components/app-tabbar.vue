<template>
	<view class="tabbar-wrap">
		<view class="tabbar-glow"></view>
		<view class="tabbar">
			<view
				v-for="item in items"
				:key="item.key"
				class="tab-item"
				:class="{ active: active === item.key }"
				@click="switchTab(item)"
			>
				<view class="tab-icon" :class="item.icon"></view>
				<text class="tab-label">{{ item.label }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: {
			active: {
				type: String,
				default: 'home'
			}
		},
		data() {
			return {
				items: [
					{ key: 'home', label: '首页', icon: 'icon-home', url: '/pages/index/index' },
					{ key: 'contacts', label: '通讯录', icon: 'icon-contacts', url: '/pages/contacts/contacts' },
					{ key: 'profile', label: '我的', icon: 'icon-profile', url: '/pages/profile/profile' }
				]
			}
		},
		methods: {
			switchTab(item) {
				if (item.key === this.active) return
				uni.switchTab({
					url: item.url
				})
			}
		}
	}
</script>

<style>
	.tabbar-wrap {
		position: fixed;
		left: 24rpx;
		right: 24rpx;
		bottom: 24rpx;
		z-index: 20;
	}

	.tabbar-glow {
		position: absolute;
		left: 50%;
		top: -12rpx;
		transform: translateX(-50%);
		width: 220rpx;
		height: 40rpx;
		border-radius: 999rpx;
		background: radial-gradient(circle, rgba(255, 184, 108, 0.35) 0%, rgba(255, 184, 108, 0) 72%);
		pointer-events: none;
	}

	.tabbar {
		height: 118rpx;
		padding: 12rpx;
		display: flex;
		align-items: stretch;
		border-radius: 34rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(247, 250, 255, 0.94) 100%);
		border: 2rpx solid rgba(237, 243, 255, 0.95);
		box-shadow: 0 26rpx 56rpx rgba(27, 47, 88, 0.16);
		backdrop-filter: blur(10rpx);
	}

	.tab-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 8rpx;
		border-radius: 24rpx;
		transition: transform 0.18s ease, background 0.18s ease;
	}

	.tab-item.active {
		background: linear-gradient(180deg, #edf5ff 0%, #fff7ee 100%);
		transform: translateY(-4rpx);
	}

	.tab-label {
		font-size: 22rpx;
		color: #7e8ba3;
	}

	.tab-item.active .tab-label {
		color: #203353;
		font-weight: 600;
		letter-spacing: 1rpx;
	}

	.tab-icon {
		position: relative;
		width: 42rpx;
		height: 42rpx;
		transform: scale(0.96);
		transition: transform 0.18s ease;
	}

	.tab-item.active .tab-icon {
		transform: scale(1.04);
	}

	.icon-home::before,
	.icon-home::after,
	.icon-contacts::before,
	.icon-contacts::after,
	.icon-profile::before,
	.icon-profile::after {
		content: '';
		position: absolute;
		box-sizing: border-box;
	}

	.icon-home::before {
		left: 9rpx;
		top: 14rpx;
		width: 24rpx;
		height: 18rpx;
		border: 4rpx solid #6f7d98;
		border-top: none;
		border-radius: 0 0 8rpx 8rpx;
	}

	.icon-home::after {
		left: 7rpx;
		top: 6rpx;
		width: 28rpx;
		height: 28rpx;
		border-left: 4rpx solid #6f7d98;
		border-top: 4rpx solid #6f7d98;
		transform: rotate(45deg);
		border-radius: 6rpx 0 0 0;
	}

	.icon-contacts::before {
		left: 4rpx;
		top: 8rpx;
		width: 14rpx;
		height: 14rpx;
		border: 4rpx solid #6f7d98;
		border-radius: 50%;
	}

	.icon-contacts::after {
		right: 2rpx;
		top: 10rpx;
		width: 18rpx;
		height: 24rpx;
		border: 4rpx solid #6f7d98;
		border-radius: 16rpx 16rpx 12rpx 12rpx;
		border-top-width: 8rpx;
	}

	.icon-profile::before {
		left: 11rpx;
		top: 6rpx;
		width: 20rpx;
		height: 20rpx;
		border: 4rpx solid #6f7d98;
		border-radius: 50%;
	}

	.icon-profile::after {
		left: 5rpx;
		bottom: 2rpx;
		width: 32rpx;
		height: 18rpx;
		border: 4rpx solid #6f7d98;
		border-top-left-radius: 18rpx;
		border-top-right-radius: 18rpx;
		border-bottom: none;
	}

	.tab-item.active .icon-home::before,
	.tab-item.active .icon-home::after,
	.tab-item.active .icon-contacts::before,
	.tab-item.active .icon-contacts::after,
	.tab-item.active .icon-profile::before,
	.tab-item.active .icon-profile::after {
		border-color: #1f4f8f;
	}
</style>
