<template>
  <view class="page">
    <view class="panel">
      <text class="headline">短信验证码登录</text>
      <text class="subhead">请输入手机号并获取验证码完成登录</text>
      <input
        class="input"
        type="number"
        v-model="form.phone"
        placeholder="请输入手机号"
        maxlength="11"
      />
      <view class="code-row">
        <input
          class="input code-input"
          type="number"
          v-model="form.code"
          placeholder="请输入验证码"
          maxlength="6"
        />
        <button
          class="code-button"
          :disabled="countdown > 0 || codeLoading"
          :loading="codeLoading"
          @click="handleSendCode"
        >
          {{ codeButtonText }}
        </button>
      </view>
      <button class="submit" type="primary" :loading="loading" @click="handleLogin">
        登录
      </button>
    </view>
  </view>
</template>

<script>
import { login, sendVerificationCode } from '../../api/auth'
import { isDebugEnabled, isLocalEnv } from '../../config/app'
import { getToken, setEmployee, setToken, setUser } from '../../utils/auth'

export default {
  data() {
    return {
      loading: false,
      codeLoading: false,
      countdown: 0,
      countdownTimer: null,
      form: {
        phone: '',
        code: ''
      }
    }
  },
  computed: {
    codeButtonText() {
      if (this.codeLoading) {
        return '发送中'
      }

      return this.countdown > 0 ? `${this.countdown}s后重发` : '获取验证码'
    }
  },
  onShow() {
    if (getToken()) {
      uni.switchTab({
        url: '/pages/index/index'
      })
    }
  },
  onUnload() {
    this.clearCountdown()
  },
  methods: {
    normalizePhone(phone) {
      return String(phone || '').replace(/\D/g, '').slice(0, 11)
    },
    isValidPhone(phone) {
      return /^1\d{10}$/.test(phone)
    },
    startCountdown() {
      this.clearCountdown()
      this.countdown = 60
      this.countdownTimer = setInterval(() => {
        if (this.countdown <= 1) {
          this.clearCountdown()
          return
        }

        this.countdown -= 1
      }, 1000)
    },
    clearCountdown() {
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer)
        this.countdownTimer = null
      }
      this.countdown = 0
    },
    async handleSendCode() {
      const phone = this.normalizePhone(this.form.phone)
      this.form.phone = phone

      if (!this.isValidPhone(phone)) {
        uni.showToast({
          title: '请输入正确的手机号',
          icon: 'none'
        })
        return
      }

      try {
        this.codeLoading = true
        if (isDebugEnabled()) {
          console.log('[login] sendSmsCode mode:', isLocalEnv() ? 'http' : 'cloud-object')
        }
        const result = isLocalEnv()
          ? await this.sendSmsCodeByHttp(phone)
          : await this.sendSmsCodeByCloud(phone)

        if (result && result.code !== undefined && Number(result.code) !== 200) {
          throw new Error(this.getResponseMessage(result, '验证码发送失败'))
        }

        uni.showToast({
          title: result.message || result.errMsg || '验证码已发送',
          icon: 'success'
        })
        this.startCountdown()
      } catch (error) {
        uni.showToast({
          title: error.message || '验证码发送失败',
          icon: 'none'
        })
      } finally {
        this.codeLoading = false
      }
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
    async handleLogin() {
      const phone = this.normalizePhone(this.form.phone)
      const code = String(this.form.code || '').replace(/\D/g, '').slice(0, 6)

      this.form.phone = phone
      this.form.code = code

      if (!this.isValidPhone(phone) || !code) {
        uni.showToast({
          title: '请填写正确手机号和验证码',
          icon: 'none'
        })
        return
      }

      try {
        this.loading = true
        const result = await login({ phone, code })

        setToken(result.token, result.tokenType)
        setUser(result.user || {
          name: result.username,
          phone
        })
        setEmployee(result.employee)

        uni.showToast({
          title: '登录成功',
          icon: 'success'
        })

        uni.switchTab({
          url: '/pages/index/index'
        })
      } catch (error) {
        uni.showToast({
          title: error.message || '登录失败',
          icon: 'none'
        })
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style>
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30rpx;
  background: radial-gradient(circle at top left, #d9f3ff 0%, #f6fbff 45%, #eef2ff 100%);
}

.panel {
  width: 640rpx;
  padding: 48rpx 38rpx;
  border-radius: 24rpx;
  background: #ffffff;
  box-shadow: 0 14rpx 36rpx rgba(22, 36, 80, 0.14);
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.headline {
  font-size: 44rpx;
  color: #1f2d4d;
  font-weight: 700;
}

.subhead {
  font-size: 26rpx;
  line-height: 1.5;
  color: #6a7591;
  margin-top: -6rpx;
}

.input {
  height: 88rpx;
  border: 2rpx solid #dbe5ff;
  border-radius: 14rpx;
  padding: 0 22rpx;
  font-size: 30rpx;
  color: #2d3855;
  background: #fdfdff;
}

.code-row {
  display: flex;
  gap: 20rpx;
}

.code-input {
  flex: 1;
}

.code-button {
  width: 220rpx;
  height: 88rpx;
  line-height: 88rpx;
  border-radius: 14rpx;
  font-size: 26rpx;
  color: #2d5bff;
  background: #edf3ff;
}

.code-button[disabled] {
  color: #92a3d8;
  background: #f2f4fb;
}

.submit {
  margin-top: 8rpx;
}
</style>
