// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
const {
	BACKEND_BASE_URL,
	SERVICE_TOKEN,
	REQUEST_TIMEOUT,
	DEBUG
} = require('./config')

module.exports = {
	_before: function () { // 通用预处理器

	},
	buildResponse(code, message, data) {
		return {
			code,
			message,
			data: data || null
		}
	},
	getResponseMessage(responseData, fallbackMessage) {
		if (responseData && (responseData.message || responseData.msg)) {
			return responseData.message || responseData.msg
		}

		if (responseData && responseData.data && (responseData.data.message || responseData.data.msg)) {
			return responseData.data.message || responseData.data.msg
		}

		return fallbackMessage
	},
	isConfigReady() {
		if (!BACKEND_BASE_URL) {
			return false
		}

		if (BACKEND_BASE_URL.indexOf('your-test-api-host.com') !== -1) {
			return false
		}

		if (SERVICE_TOKEN.indexOf('replace-with-your-') !== -1) {
			return false
		}

		return true
	},
	/**
	 * 发送短信验证码
	 */
	sendSmsCode: async function (event) {
		const phone = String((event && (event.phone || event.account)) || '').replace(/\D/g, '').slice(0, 11)
		const scene = (event && event.scene) || 'login'
		const type = (event && event.type) || 'phone'

		if (type !== 'phone') {
			return this.buildResponse(422, '仅支持手机号验证码登录')
		}

		if (!/^1\d{10}$/.test(phone)) {
			return this.buildResponse(422, '手机号格式错误')
		}

		if (!this.isConfigReady()) {
			return this.buildResponse(500, '请先配置当前环境的后端地址和服务令牌')
		}

		try {
			const requestUrl = `${BACKEND_BASE_URL.replace(/\/$/, '')}/api/auth/send-verification-code`
			const requestData = {
				type,
				account: phone,
				scene
			}

			if (DEBUG) {
				console.log('[auth.sendSmsCode] request url:', requestUrl)
				console.log('[auth.sendSmsCode] request data:', requestData)
			}

			const response = await uniCloud.httpclient.request(requestUrl, {
				method: 'POST',
				dataType: 'json',
				contentType: 'json',
				timeout: REQUEST_TIMEOUT,
				data: requestData,
				headers: {
					'x-service-token': SERVICE_TOKEN
				}
			})

			const { status, data } = response

			if (DEBUG) {
				console.log('[auth.sendSmsCode] response status:', status)
				console.log('[auth.sendSmsCode] response data:', data)
			}

			if (status < 200 || status >= 300) {
				return this.buildResponse(status, this.getResponseMessage(data, `后端服务请求失败(${status})`))
			}

			if (!data) {
				return this.buildResponse(500, '后端返回数据为空')
			}

			const businessCode = data.code === undefined ? 200 : Number(data.code)
			return this.buildResponse(
				businessCode,
				this.getResponseMessage(data, businessCode === 200 ? '验证码发送成功' : '验证码发送失败'),
				data.data || null
			)
		} catch (error) {
			return this.buildResponse(500, error.message || '云对象请求后端失败')
		}
	},
	/**
	 * method1方法描述
	 * @param {string} param1 参数1描述
	 * @returns {object} 返回值描述
	 */
	/* 
	method1(param1) {
		// 参数校验，如无参数则不需要
		if (!param1) {
			return {
				errCode: 'PARAM_IS_NULL',
				errMsg: '参数不能为空'
			}
		}
		// 业务逻辑
		
		// 返回结果
		return {
			param1 //请根据实际需要返回值
		}
	}
	*/
}
