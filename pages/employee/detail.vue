<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y>
			<view class="mobile-app">
				<view class="hero-card">
					<view class="hero-glow"></view>
					<view class="employee-badge">{{ employeeInitial }}</view>
					<text class="employee-name">{{ employeeInfo.realName || '员工详情' }}</text>
					<text class="employee-subtitle">{{ employeeInfo.positionName || '未设置岗位' }}</text>
					<view class="hero-tags">
						<text class="hero-tag">{{ employeeInfo.companyName || '未关联企业' }}</text>
						<text class="hero-tag">{{ employeeInfo.departmentName || '未关联部门' }}</text>
					</view>
				</view>

				<view class="detail-card">
					<view class="detail-item">
						<text class="detail-label">工号</text>
						<text class="detail-value">{{ employeeInfo.employeeNo || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">企业</text>
						<text class="detail-value">{{ employeeInfo.companyName || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">部门</text>
						<text class="detail-value">{{ employeeInfo.departmentName || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">岗位</text>
						<text class="detail-value">{{ employeeInfo.positionName || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">直属上级</text>
						<text class="detail-value">{{ employeeInfo.leaderName || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">办公电话</text>
						<text class="detail-action" @click="handleContact('phone', employeeInfo.officePhone)">{{ employeeInfo.officePhone || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">入职日期</text>
						<text class="detail-value">{{ employeeInfo.hiredAt || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">手机</text>
						<text class="detail-action" @click="handleContact('phone', employeeInfo.mobile)">{{ employeeInfo.mobile || '暂无' }}</text>
					</view>
					<view class="detail-item">
						<text class="detail-label">邮箱</text>
						<text class="detail-action" @click="handleContact('email', employeeInfo.email)">{{ employeeInfo.email || '暂无' }}</text>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				employeeInfo: {}
			}
		},
		computed: {
			employeeInitial() {
				return String(this.employeeInfo.realName || 'E').slice(0, 1).toUpperCase()
			}
		},
		onLoad(options) {
			try {
				const payload = options && options.payload ? JSON.parse(decodeURIComponent(options.payload)) : {}
				this.employeeInfo = payload || {}
			} catch (error) {
				this.employeeInfo = {}
			}
		},
		methods: {
			handleContact(type, value) {
				if (!value) {
					uni.showToast({
						title: type === 'phone' ? '暂无电话' : '暂无邮箱',
						icon: 'none'
					})
					return
				}

				if (type === 'phone') {
					uni.showActionSheet({
						itemList: ['拨打电话', '复制号码'],
						success: ({ tapIndex }) => {
							if (tapIndex === 0) {
								uni.makePhoneCall({ phoneNumber: value })
								return
							}
							uni.setClipboardData({ data: value })
						}
					})
					return
				}

				uni.setClipboardData({ data: value })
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
	.hero-card { position: relative; overflow: hidden; padding: 38rpx 28rpx; border-radius: 34rpx; background: linear-gradient(145deg, #183153 0%, #2f5f97 52%, #ffb86c 140%); box-shadow: 0 24rpx 60rpx rgba(35, 56, 103, 0.2); display: flex; flex-direction: column; align-items: center; gap: 14rpx; }
	.hero-glow { position: absolute; top: -50rpx; right: -16rpx; width: 240rpx; height: 120rpx; border-radius: 50%; background: radial-gradient(circle, rgba(255,184,108,0.26) 0%, rgba(255,184,108,0) 72%); }
	.employee-badge { display: flex; align-items: center; justify-content: center; width: 112rpx; height: 112rpx; border-radius: 50%; background: rgba(255,255,255,0.16); color: #fff; font-size: 42rpx; font-weight: 700; }
	.employee-name { font-size: 40rpx; font-weight: 700; color: #fff; }
	.employee-subtitle { font-size: 26rpx; color: rgba(255,255,255,0.82); }
	.hero-tags { display: flex; flex-wrap: wrap; gap: 12rpx; justify-content: center; }
	.hero-tag { padding: 10rpx 18rpx; border-radius: 999rpx; font-size: 22rpx; color: #fff; background: rgba(255,255,255,0.14); }
	.detail-card { border-radius: 28rpx; background: rgba(255,255,255,0.94); border: 2rpx solid rgba(232,238,249,0.9); box-shadow: 0 18rpx 44rpx rgba(37,58,97,0.08); padding: 10rpx 24rpx; }
	.detail-item { display: flex; justify-content: space-between; align-items: center; gap: 20rpx; padding: 24rpx 0; border-bottom: 2rpx solid #eef2f8; }
	.detail-item:last-child { border-bottom: 0; }
	.detail-label { font-size: 24rpx; color: #75839d; }
	.detail-value { max-width: 420rpx; text-align: right; font-size: 24rpx; font-weight: 600; color: #243551; word-break: break-all; }
	.detail-action { max-width: 420rpx; text-align: right; font-size: 24rpx; font-weight: 600; color: #1f4f8f; word-break: break-all; }
</style>
