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
				<image class="tab-icon" :src="active === item.key ? item.activeIcon : item.icon" mode="aspectFit"></image>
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
					{ key: 'home', label: '首页', icon: '/static/tabbar/home.png', activeIcon: '/static/tabbar/home-active.png', url: '/pages/index/index' },
					{ key: 'contacts', label: '通讯录', icon: '/static/tabbar/contacts.png', activeIcon: '/static/tabbar/contacts-active.png', url: '/pages/contacts/contacts' },
					{ key: 'profile', label: '我的', icon: '/static/tabbar/profile.png', activeIcon: '/static/tabbar/profile-active.png', url: '/pages/profile/profile' }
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
		left: 20rpx;
		right: 20rpx;
		bottom: 34rpx;
		padding-bottom: calc(env(safe-area-inset-bottom) + 8rpx);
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
		min-height: 132rpx;
		padding: 14rpx;
		display: flex;
		align-items: stretch;
		border-radius: 38rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(247, 250, 255, 0.94) 100%);
		border: 2rpx solid rgba(237, 243, 255, 0.95);
		box-shadow: 0 30rpx 64rpx rgba(27, 47, 88, 0.18);
		backdrop-filter: blur(10rpx);
	}

	.tab-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 10rpx;
		padding: 10rpx 0;
		border-radius: 28rpx;
		transition: transform 0.18s ease, background 0.18s ease;
	}

	.tab-item.active {
		background: linear-gradient(180deg, #edf5ff 0%, #fff7ee 100%);
		transform: translateY(-6rpx);
	}

	.tab-label {
		font-size: 24rpx;
		color: #7e8ba3;
	}

	.tab-item.active .tab-label {
		color: #203353;
		font-weight: 600;
		letter-spacing: 1rpx;
	}

	.tab-icon {
		width: 48rpx;
		height: 48rpx;
		transform: scale(0.96);
		transition: transform 0.18s ease;
	}

	.tab-item.active .tab-icon {
		transform: scale(1.04);
	}
</style>
