<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y>
			<view class="mobile-app">
				<view class="hero-card">
					<view class="hero-top">
						<view>
							<text class="eyebrow">ATTENDANCE</text>
							<text class="hero-title">考勤中心</text>
							<text class="hero-subtitle">{{ heroSubtitle }}</text>
						</view>
						<view class="hero-badge">
							<text class="hero-badge-day">{{ currentWeekday }}</text>
							<text class="hero-badge-date">{{ currentDateShort }}</text>
						</view>
					</view>

					<view class="tab-bar">
						<view
							v-for="tab in tabs"
							:key="tab.key"
							class="tab-item"
							:class="{ active: activeTab === tab.key }"
							@click="activeTab = tab.key"
						>
							{{ tab.label }}
						</view>
					</view>
				</view>

				<view v-if="activeTab === 'checkin'" class="tab-panel">
					<view class="status-card">
						<view class="status-head">
							<view>
								<text class="status-title">今日状态</text>
								<text class="status-copy">{{ checkinSummary }}</text>
							</view>
							<text class="status-badge">{{ currentShiftLabel }}</text>
						</view>

						<view class="clock-wrap">
							<view class="clock-ring outer"></view>
							<view class="clock-ring middle"></view>
							<view class="clock-core" :class="{ disabled: !canClock || clocking }" @click="handleCheckin">
								<text class="clock-action">{{ nextActionLabel }}</text>
								<text class="clock-time">{{ currentTime }}</text>
								<text class="clock-tip">{{ clockTip }}</text>
							</view>
						</view>

						<view class="meta-grid">
							<view class="meta-item">
								<text class="meta-label">打卡地点</text>
								<text class="meta-value">{{ locationText }}</text>
							</view>
							<view class="meta-item">
								<text class="meta-label">打卡方式</text>
								<text class="meta-value">{{ attendanceMethod }}</text>
							</view>
							<view class="meta-item">
								<text class="meta-label">上班时间</text>
								<text class="meta-value">{{ todayStatus.checkin || '--:--' }}</text>
							</view>
							<view class="meta-item">
								<text class="meta-label">下班时间</text>
								<text class="meta-value">{{ todayStatus.checkout || '--:--' }}</text>
							</view>
						</view>
					</view>

					<view class="panel-card stats-card">
						<view class="section-head">
							<text class="section-title">今日看板</text>
							<text class="section-meta">实时同步</text>
						</view>
						<view class="stats-grid">
							<view class="stats-item" v-for="item in stats" :key="item.label">
								<text class="stats-value">{{ item.value }}</text>
								<text class="stats-label">{{ item.label }}</text>
							</view>
						</view>
					</view>

					<view class="panel-card timeline-card">
						<view class="section-head">
							<text class="section-title">今日打卡节点</text>
							<text class="section-meta">{{ currentDateLabel }}</text>
						</view>
						<view class="timeline-list">
							<view class="timeline-item" v-for="item in todayTimeline" :key="item.key">
								<view class="timeline-dot" :class="item.state"></view>
								<view class="timeline-body">
									<view class="timeline-row">
										<text class="timeline-name">{{ item.label }}</text>
										<text class="timeline-time">{{ item.time }}</text>
									</view>
									<text class="timeline-copy">{{ item.desc }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view v-else class="tab-panel">
					<view class="record-summary-card">
						<view class="record-summary-top">
							<view>
								<text class="record-summary-title">{{ recordSummaryMonth }}</text>
								<text class="record-summary-copy">月度考勤概览与每日打卡明细</text>
							</view>
							<view class="record-month-tools">
								<text class="record-month-nav" @click="handleSwitchMonth(-1)">上月</text>
								<picker mode="date" fields="month" :value="selectedMonth" @change="handleMonthPickerChange">
									<view class="record-summary-chip">{{ selectedMonth }}</view>
								</picker>
								<text class="record-month-nav" :class="{ disabled: !canSwitchToNextMonth }" @click="handleSwitchMonth(1)">下月</text>
							</view>
						</view>
						<view class="record-summary-grid">
							<view class="record-summary-item" v-for="item in recordSummary" :key="item.label">
								<text class="record-summary-value">{{ item.value }}</text>
								<text class="record-summary-label">{{ item.label }}</text>
							</view>
						</view>
					</view>

					<view class="record-filter-row">
						<text
							v-for="option in recordFilters"
							:key="option.key"
							class="record-filter-chip"
							:class="{ active: activeRecordFilter === option.key }"
							@click="activeRecordFilter = option.key"
						>
							{{ option.label }}
						</text>
					</view>

					<view class="record-calendar-card">
						<view class="record-calendar-head">
							<view class="record-calendar-badge"></view>
							<text class="record-calendar-title">月度情况</text>
							<text class="record-calendar-meta">{{ selectedMonth }}</text>
						</view>
						<view class="record-calendar-weekdays">
							<text class="record-calendar-weekday" v-for="weekday in calendarWeekdays" :key="weekday">{{ weekday }}</text>
						</view>
						<view class="record-calendar-grid">
							<view
								v-for="day in calendarDays"
								:key="day.key"
								class="record-calendar-cell"
								:class="{
									placeholder: !day.isCurrentMonth,
									selected: day.isSelected,
									today: day.isToday,
									hasRecord: !!day.record
								}"
								@click="handleSelectCalendarDay(day)"
							>
								<text class="record-calendar-day" :class="day.record ? day.record.statusClass : ''">{{ day.label }}</text>
								<view v-if="day.record" class="record-calendar-dot" :class="day.record.statusClass"></view>
							</view>
						</view>
					</view>

					<view class="record-detail-card">
						<view class="section-head">
							<text class="section-title">{{ selectedRecordPanelTitle }}</text>
							<text class="section-meta">{{ selectedRecord ? selectedRecord.status : '暂无记录' }}</text>
						</view>

						<view class="record-detail-summary" v-if="selectedRecord">
							<view class="record-detail-summary-main">
								<text class="record-detail-shift">{{ selectedRecord.shift }}</text>
								<text class="record-detail-address">{{ selectedRecord.address }}</text>
							</view>
							<text class="record-status" :class="selectedRecord.statusClass">{{ selectedRecord.status }}</text>
						</view>

						<view class="empty-card" v-if="loadingRecordDetail">
							<text class="empty-title">正在加载当日详情</text>
							<text class="empty-copy">稍候即可看到该日期的打卡明细。</text>
						</view>

						<view class="timeline-list" v-else-if="selectedRecordTimeline.length">
							<view class="timeline-item" v-for="item in selectedRecordTimeline" :key="item.key">
								<view class="timeline-dot" :class="item.state"></view>
								<view class="timeline-body">
									<view class="timeline-row">
										<text class="timeline-name">{{ item.label }}</text>
										<text class="timeline-time">{{ item.time }}</text>
									</view>
									<text class="timeline-copy">{{ item.desc }}</text>
								</view>
							</view>
						</view>

						<view class="empty-card" v-else>
							<text class="empty-title">当日暂无考勤记录</text>
							<text class="empty-copy">选择有标记的日期可查看打卡详情。</text>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import {
		getAttendanceRecordDetail,
		getAttendanceRecords,
		getAttendanceStatistics,
		getTodayAttendance,
		submitAttendanceClock
	} from '../../api/attendance'

	const DEVICE_ID_KEY = 'attendance_device_id'
	const TAB_LIST = [
		{ key: 'checkin', label: '考勤打卡' },
		{ key: 'records', label: '打卡记录' }
	]
	const RECORD_FILTERS = [
		{ key: 'all', label: '全部' },
		{ key: 'normal', label: '正常' },
		{ key: 'abnormal', label: '异常' }
	]

	function parseDateTime(value) {
		if (!value) return null
		return new Date(String(value).replace(' ', 'T'))
	}

	function formatTimeOnly(value) {
		const date = parseDateTime(value)
		if (!date || Number.isNaN(date.getTime())) return ''
		const hours = `${date.getHours()}`.padStart(2, '0')
		const minutes = `${date.getMinutes()}`.padStart(2, '0')
		return `${hours}:${minutes}`
	}

	function formatScheduleTime(value) {
		return formatTimeOnly(value) || '--:--'
	}

	function formatDay(dateText) {
		if (!dateText) return ''
		const parts = String(dateText).split('-')
		if (parts.length < 3) return dateText
		return `${parts[1]}/${parts[2]}`
	}

	function formatWeekday(dateText) {
		if (!dateText) return ''
		const date = new Date(`${dateText}T00:00:00`)
		const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
		return weekdays[date.getDay()] || ''
	}

	function formatDateLabel(dateText) {
		if (!dateText) return ''
		const date = new Date(`${dateText}T00:00:00`)
		if (Number.isNaN(date.getTime())) return dateText
		const month = `${date.getMonth() + 1}`.padStart(2, '0')
		const day = `${date.getDate()}`.padStart(2, '0')
		const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
		return `${date.getFullYear()}-${month}-${day} ${weekdays[date.getDay()]}`
	}

	function formatWorkHours(hours) {
		const numericValue = Number(hours || 0)
		if (!numericValue) return '--'
		const totalMinutes = Math.round(numericValue * 60)
		const hourPart = Math.floor(totalMinutes / 60)
		const minutePart = totalMinutes % 60
		return `${hourPart}小时${minutePart}分钟`
	}

	function formatWorkHoursCompact(hours) {
		const numericValue = Number(hours || 0)
		if (!numericValue) return '--'
		const totalMinutes = Math.round(numericValue * 60)
		const hourPart = Math.floor(totalMinutes / 60)
		const minutePart = totalMinutes % 60
		return `${hourPart}h ${minutePart}m`
	}

	function createUuid() {
		return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
			const random = Math.random() * 16 | 0
			const value = char === 'x' ? random : (random & 0x3 | 0x8)
			return value.toString(16)
		})
	}

	function getMonthText(date = new Date()) {
		const month = `${date.getMonth() + 1}`.padStart(2, '0')
		return `${date.getFullYear()}-${month}`
	}

	function shiftMonthText(monthText, step) {
		const [year, month] = String(monthText || '').split('-')
		const date = new Date(Number(year || 0), Number(month || 1) - 1 + Number(step || 0), 1)
		return getMonthText(date)
	}

	function getDateText(date = new Date()) {
		const month = `${date.getMonth() + 1}`.padStart(2, '0')
		const day = `${date.getDate()}`.padStart(2, '0')
		return `${date.getFullYear()}-${month}-${day}`
	}

	function getMonthDays(monthText) {
		const [year, month] = String(monthText || '').split('-')
		if (!year || !month) return 0
		return new Date(Number(year), Number(month), 0).getDate()
	}

	function getMonthWeekOffset(monthText) {
		const [year, month] = String(monthText || '').split('-')
		const firstDate = new Date(Number(year), Number(month) - 1, 1)
		const weekday = firstDate.getDay()
		return weekday === 0 ? 6 : weekday - 1
	}

	function getStatusClass(status) {
		const numericStatus = Number(status)
		if (numericStatus === 1) return 'success'
		if (numericStatus === 2 || numericStatus === 4) return 'warn'
		if (numericStatus === 3 || numericStatus === 5) return 'danger'
		return 'pending'
	}

	function buildRecordNote(item) {
		const notes = []
		const lateMinutes = Number(item.late_mins || 0)
		const earlyLeaveMinutes = Number(item.early_leave_mins || 0)
		const absenceMinutes = Number(item.absence_mins || 0)
		if (lateMinutes) notes.push(`迟到 ${lateMinutes} 分钟`)
		if (earlyLeaveMinutes) notes.push(`早退 ${earlyLeaveMinutes} 分钟`)
		if (absenceMinutes) notes.push(`缺勤 ${absenceMinutes} 分钟`)
		if (!notes.length && item.status_label) notes.push(`考勤状态：${item.status_label}`)
		return notes.join('，') || '考勤状态正常'
	}

	function normalizeRecordItem(item) {
		return {
			id: item.id,
			date: formatDay(item.date),
			fullDate: item.date,
			weekday: formatWeekday(item.date),
			checkin: formatTimeOnly(item.actual_start_time) || '--:--',
			checkout: formatTimeOnly(item.actual_end_time) || '--:--',
			status: item.status_label || '待计算',
			statusClass: getStatusClass(item.status),
			statusCode: Number(item.status || 0),
			workHours: formatWorkHoursCompact(item.actual_work_hours),
			shift: item.is_rest_day ? '休息日' : ((item.attendance_rule && item.attendance_rule.name) || '日常考勤'),
			address: (item.latest_clock_log && item.latest_clock_log.address) || '暂无地点信息',
			note: buildRecordNote(item)
		}
	}

	export default {
		data() {
			return {
				tabs: TAB_LIST,
				recordFilters: RECORD_FILTERS,
				activeTab: 'checkin',
				activeRecordFilter: 'all',
				selectedMonth: getMonthText(),
				currentTime: '',
				currentDateLabel: '',
				currentDateShort: '',
				currentWeekday: '',
				timeTimer: null,
				loadingToday: false,
				loadingRecords: false,
				loadingRecordDetail: false,
				clocking: false,
				attendanceMethod: 'APP',
				locationText: '未获取定位',
				todayOverview: null,
				monthlyStatistics: null,
				selectedRecordDate: '',
				selectedRecordDetail: null,
				todayStatus: {
					checkin: '',
					checkout: '',
					lateMinutes: 0,
					earlyLeaveMinutes: 0,
					absenceMinutes: 0,
					workHours: 0,
					statusLabel: ''
				},
				attendanceRecords: []
			}
		},
		computed: {
			scheduleInfo() {
				const schedule = this.todayOverview && this.todayOverview.schedule ? this.todayOverview.schedule : null
				return {
					start: schedule ? formatScheduleTime(schedule.std_start_time) : '--:--',
					end: schedule ? formatScheduleTime(schedule.std_end_time) : '--:--'
				}
			},
			heroSubtitle() {
				if (this.todayOverview && this.todayOverview.has_schedule === false) {
					return '今日暂无排班，当前不需要进行考勤打卡。'
				}
				if (this.todayOverview && this.todayOverview.clock_state === 'finished') {
					return `今日班次 ${this.scheduleInfo.start} - ${this.scheduleInfo.end}，你已经完成全部打卡。`
				}
				return `今日班次 ${this.scheduleInfo.start} - ${this.scheduleInfo.end}，请按时完成上下班打卡。`
			},
			canClock() {
				return !!(this.todayOverview && this.todayOverview.can_clock)
			},
			nextActionLabel() {
				if (!this.todayOverview) return '加载中'
				if (!this.canClock) return this.todayOverview.clock_state_label || '不可打卡'
				return this.todayOverview.next_punch_type_label || this.todayOverview.clock_state_label || '打卡'
			},
			currentShiftLabel() {
				if (!this.todayOverview) return '同步中'
				return this.todayOverview.clock_state_label || '待打卡'
			},
			clockTip() {
				if (this.clocking) return '正在提交打卡'
				if (!this.todayOverview) return '正在同步今日状态'
				if (!this.canClock) return this.todayOverview.clock_state_label || '当前不可打卡'
				return `轻触完成${this.nextActionLabel}`
			},
			checkinSummary() {
				if (this.loadingToday) return '正在同步今日考勤状态，请稍候。'
				if (!this.todayOverview) return '暂无今日考勤数据。'
				if (this.todayOverview.has_schedule === false) return '今日没有排班安排，系统已自动识别为无需打卡。'
				if (this.todayOverview.clock_state === 'finished') {
					return `今日已完成上下班打卡，工作时长 ${this.workDuration}`
				}
				if (this.todayStatus.checkin && !this.todayStatus.checkout) {
					return `上班已打卡于 ${this.todayStatus.checkin}，下班请在离岗前完成。`
				}
				return '你还没有完成今日上班打卡，点击下方圆盘快速打卡。'
			},
			workDuration() {
				return formatWorkHours(this.todayStatus.workHours)
			},
			stats() {
				return [
					{ label: '班次时间', value: `${this.scheduleInfo.start}-${this.scheduleInfo.end}` },
					{ label: '迟到时长', value: `${Number(this.todayStatus.lateMinutes || 0)} 分钟` },
					{ label: '工作时长', value: this.workDuration },
					{ label: '早退时长', value: `${Number(this.todayStatus.earlyLeaveMinutes || 0)} 分钟` }
				]
			},
			recordSummaryMonth() {
				const month = (this.monthlyStatistics && this.monthlyStatistics.month && this.monthlyStatistics.month.month) || this.selectedMonth
				if (!month) return '月度记录'
				const [year, currentMonth] = month.split('-')
				return `${year}年${currentMonth}月`
			},
			canSwitchToNextMonth() {
				return this.selectedMonth < getMonthText()
			},
			recordSummary() {
				const stats = this.monthlyStatistics || {}
				return [
					{ label: '出勤天数', value: `${Number(stats.total_days || 0)}` },
					{ label: '正常打卡', value: `${Number(stats.normal_days || 0)}` },
					{ label: '异常次数', value: `${Number(stats.late_days || 0) + Number(stats.early_days || 0) + Number(stats.missing_card_days || 0) + Number(stats.absence_days || 0)}` },
					{ label: '累计工时', value: `${Number(stats.total_actual_work_hours || 0)}h` }
				]
			},
			calendarWeekdays() {
				return ['一', '二', '三', '四', '五', '六', '日']
			},
			recordMap() {
				return this.filteredAttendanceRecords.reduce((map, item) => {
					map[item.fullDate] = item
					return map
				}, {})
			},
			allRecordMap() {
				return this.attendanceRecords.reduce((map, item) => {
					map[item.fullDate] = item
					return map
				}, {})
			},
			filteredAttendanceRecords() {
				if (this.activeRecordFilter === 'normal') {
					return this.attendanceRecords.filter((item) => item.statusCode === 1)
				}
				if (this.activeRecordFilter === 'abnormal') {
					return this.attendanceRecords.filter((item) => item.statusCode !== 1)
				}
				return this.attendanceRecords
			},
			calendarDays() {
				const totalDays = getMonthDays(this.selectedMonth)
				const offset = getMonthWeekOffset(this.selectedMonth)
				const days = []
				for (let index = 0; index < offset; index += 1) {
					days.push({
						key: `empty-${index}`,
						label: '',
						isCurrentMonth: false,
						isToday: false,
						isSelected: false,
						record: null
					})
				}
				for (let day = 1; day <= totalDays; day += 1) {
					const dayText = `${day}`.padStart(2, '0')
					const fullDate = `${this.selectedMonth}-${dayText}`
					days.push({
						key: fullDate,
						label: `${day}`,
						fullDate,
						isCurrentMonth: true,
						isToday: fullDate === getDateText(),
						isSelected: fullDate === this.selectedRecordDate,
						record: this.recordMap[fullDate] || null
					})
				}
				return days
			},
			selectedRecord() {
				return this.allRecordMap[this.selectedRecordDate] || null
			},
			selectedRecordPanelTitle() {
				return formatDateLabel(this.selectedRecordDate) || `${this.recordSummaryMonth}明细`
			},
			selectedRecordTimeline() {
				const detail = this.selectedRecordDetail || null
				if (detail && Array.isArray(detail.clock_logs) && detail.clock_logs.length) {
					return detail.clock_logs.map((item, index) => ({
						key: `${item.id || index}-${item.punch_type || index}`,
						label: item.punch_type_label || '打卡',
						time: formatTimeOnly(item.clocked_at) || item.clocked_at || '--:--',
						state: item.clocked_at ? 'done' : 'pending',
						desc: [item.clock_method_label, item.address, item.remark].filter(Boolean).join(' / ') || '暂无补充说明'
					}))
				}
				if (!this.selectedRecord) return []
				return [
					{
						key: 'checkin',
						label: '上班打卡',
						time: this.selectedRecord.checkin,
						state: this.selectedRecord.checkin !== '--:--' ? 'done' : 'pending',
						desc: this.selectedRecord.note || '暂无上班打卡记录'
					},
					{
						key: 'checkout',
						label: '下班打卡',
						time: this.selectedRecord.checkout,
						state: this.selectedRecord.checkout !== '--:--' ? 'done' : 'pending',
						desc: `工作时长 ${this.selectedRecord.workHours}`
					}
				]
			},
			todayTimeline() {
				return [
					{
						key: 'on-duty',
						label: '上班打卡',
						time: this.todayStatus.checkin || '--:--',
						state: this.todayStatus.checkin ? 'done' : 'pending',
						desc: this.todayStatus.checkin ? '已进入办公考勤范围，记录成功。' : `应在 ${this.scheduleInfo.start} 前完成打卡。`
					},
					{
						key: 'off-duty',
						label: '下班打卡',
						time: this.todayStatus.checkout || '--:--',
						state: this.todayStatus.checkout ? 'done' : (this.canClock ? 'active' : 'pending'),
						desc: this.todayStatus.checkout ? '已完成离岗打卡。' : `预计 ${this.scheduleInfo.end} 后可完成下班打卡。`
					}
				]
			}
		},
		onLoad() {
			uni.setNavigationBarTitle({
				title: '考勤打卡'
			})
			this.syncClock()
			this.timeTimer = setInterval(() => {
				this.syncClock()
			}, 1000)
			this.fetchAttendancePageData()
		},
		onPullDownRefresh() {
			this.fetchAttendancePageData().finally(() => {
				uni.stopPullDownRefresh()
			})
		},
		onUnload() {
			if (this.timeTimer) {
				clearInterval(this.timeTimer)
				this.timeTimer = null
			}
		},
		methods: {
			syncClock() {
				const now = new Date()
				const weekdayList = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
				const month = `${now.getMonth() + 1}`.padStart(2, '0')
				const day = `${now.getDate()}`.padStart(2, '0')
				const hours = `${now.getHours()}`.padStart(2, '0')
				const minutes = `${now.getMinutes()}`.padStart(2, '0')
				const seconds = `${now.getSeconds()}`.padStart(2, '0')
				this.currentTime = `${hours}:${minutes}:${seconds}`
				this.currentWeekday = weekdayList[now.getDay()]
				this.currentDateShort = `${month}.${day}`
				this.currentDateLabel = `${now.getFullYear()}-${month}-${day} ${this.currentWeekday}`
			},
			async fetchAttendancePageData() {
				this.loadingToday = true
				this.loadingRecords = true
				try {
					const [todayResult, recordResult, statisticsResult] = await Promise.all([
						getTodayAttendance(),
						getAttendanceRecords({ month: this.selectedMonth, per_page: 100 }),
						getAttendanceStatistics({ month: this.selectedMonth })
					])
					this.applyTodayOverview(todayResult)
					this.applyAttendanceRecords(recordResult)
					this.monthlyStatistics = statisticsResult || null
					this.mergeTodayRecordFromSchedule(todayResult && todayResult.schedule, todayResult && todayResult.latest_clock_log, todayResult)
				} catch (error) {
					uni.showToast({
						title: error.message || '考勤数据加载失败',
						icon: 'none'
					})
				} finally {
					this.loadingToday = false
					this.loadingRecords = false
				}
			},
			async fetchAttendanceRecordSection() {
				try {
					this.loadingRecords = true
					this.selectedRecordDetail = null
					const [recordResult, statisticsResult] = await Promise.all([
						getAttendanceRecords({ month: this.selectedMonth, per_page: 100 }),
						getAttendanceStatistics({ month: this.selectedMonth })
					])
					this.applyAttendanceRecords(recordResult)
					this.monthlyStatistics = statisticsResult || null
				} catch (error) {
					uni.showToast({
						title: error.message || '考勤记录加载失败',
						icon: 'none'
					})
				} finally {
					this.loadingRecords = false
				}
			},
			handleMonthPickerChange(event) {
				const value = event && event.detail ? event.detail.value : ''
				if (!value || value === this.selectedMonth) return
				this.selectedMonth = value
				this.fetchAttendanceRecordSection()
			},
			handleSwitchMonth(step) {
				if (Number(step) > 0 && !this.canSwitchToNextMonth) return
				const nextMonth = shiftMonthText(this.selectedMonth, step)
				if (!nextMonth || nextMonth === this.selectedMonth) return
				this.selectedMonth = nextMonth
				this.fetchAttendanceRecordSection()
			},
			applyTodayOverview(result) {
				this.todayOverview = result || null
				const schedule = result && result.schedule ? result.schedule : null
				const latestLog = result && result.latest_clock_log ? result.latest_clock_log : null
				this.todayStatus = {
					checkin: schedule && schedule.actual_start_time ? formatTimeOnly(schedule.actual_start_time) : '',
					checkout: schedule && schedule.actual_end_time ? formatTimeOnly(schedule.actual_end_time) : '',
					lateMinutes: schedule ? Number(schedule.late_mins || 0) : 0,
					earlyLeaveMinutes: schedule ? Number(schedule.early_leave_mins || 0) : 0,
					absenceMinutes: schedule ? Number(schedule.absence_mins || 0) : 0,
					workHours: schedule ? Number(schedule.actual_work_hours || 0) : 0,
					statusLabel: schedule ? (schedule.status_label || '') : ''
				}
				if (latestLog && latestLog.address) {
					this.locationText = latestLog.address
				}
			},
			applyAttendanceRecords(result) {
				const list = result && result.list && Array.isArray(result.list.data) ? result.list.data : []
				this.attendanceRecords = list.map((item) => normalizeRecordItem(item))
				this.syncSelectedRecordDate()
			},
			syncSelectedRecordDate() {
				const hasCurrentSelection = this.selectedRecordDate && String(this.selectedRecordDate).startsWith(this.selectedMonth)
				const firstRecordDate = this.attendanceRecords.length ? this.attendanceRecords[0].fullDate : ''
				const nextDate = hasCurrentSelection
					? this.selectedRecordDate
					: (this.selectedMonth === getMonthText() ? getDateText() : (firstRecordDate || `${this.selectedMonth}-01`))
				this.selectedRecordDate = nextDate
				if (this.allRecordMap[nextDate]) {
					this.fetchSelectedRecordDetail(nextDate, true)
				} else {
					this.selectedRecordDetail = null
				}
			},
			mergeTodayRecordFromSchedule(schedule, latestLog, result) {
				if (!result || !result.date) return
				const fullDate = result.date
				if (!String(fullDate).startsWith(this.selectedMonth)) return
				const mergedRecord = {
					id: schedule ? schedule.id : fullDate,
					date: formatDay(fullDate),
					fullDate,
					weekday: formatWeekday(fullDate),
					checkin: schedule && schedule.actual_start_time ? formatTimeOnly(schedule.actual_start_time) : '--:--',
					checkout: schedule && schedule.actual_end_time ? formatTimeOnly(schedule.actual_end_time) : '--:--',
					status: (schedule && schedule.status_label) || result.clock_state_label || '待打卡',
					statusClass: getStatusClass(schedule ? schedule.status : 0),
					statusCode: Number(schedule && schedule.status || 0),
					workHours: formatWorkHoursCompact(schedule && schedule.actual_work_hours),
					shift: schedule && schedule.is_rest_day ? '休息日' : '日常考勤',
					address: (latestLog && latestLog.address) || this.locationText || '暂无地点信息',
					note: buildRecordNote(schedule || {})
				}
				const others = this.attendanceRecords.filter((item) => item.fullDate !== fullDate)
				this.attendanceRecords = [mergedRecord, ...others].sort((a, b) => String(b.fullDate).localeCompare(String(a.fullDate)))
				if (this.selectedRecordDate === fullDate) {
					this.fetchSelectedRecordDetail(fullDate, true)
				}
			},
			handleSelectCalendarDay(day) {
				if (!day || !day.isCurrentMonth || !day.fullDate) return
				this.selectedRecordDate = day.fullDate
				if (day.record) {
					this.fetchSelectedRecordDetail(day.fullDate, true)
				} else {
					this.selectedRecordDetail = null
				}
			},
			async fetchSelectedRecordDetail(dateText, silent) {
				if (!this.allRecordMap[dateText]) {
					this.selectedRecordDetail = null
					return
				}
				try {
					this.loadingRecordDetail = true
					this.selectedRecordDetail = await getAttendanceRecordDetail(dateText)
				} catch (error) {
					this.selectedRecordDetail = null
					if (!silent) {
						uni.showToast({
							title: error.message || '详情加载失败',
							icon: 'none'
						})
					}
				} finally {
					this.loadingRecordDetail = false
				}
			},
			getOrCreateDeviceId() {
				let deviceId = uni.getStorageSync(DEVICE_ID_KEY)
				if (!deviceId) {
					deviceId = `uni-${createUuid()}`
					uni.setStorageSync(DEVICE_ID_KEY, deviceId)
				}
				return deviceId
			},
			async resolveLocation() {
				return new Promise((resolve) => {
					uni.getLocation({
						type: 'gcj02',
						success: (res) => {
							resolve({
								lng: res.longitude,
								lat: res.latitude,
								accuracy: Number(res.accuracy || 0)
							})
						},
						fail: () => resolve(null)
					})
				})
			},
			async buildClockPayload() {
				const systemInfo = uni.getSystemInfoSync ? uni.getSystemInfoSync() : {}
				const location = await this.resolveLocation()
				const address = this.locationText && this.locationText !== '未获取定位' ? this.locationText : ''
				return {
					clock_method: 1,
					timezone: 'Asia/Shanghai',
					device_id: this.getOrCreateDeviceId(),
					device_name: [systemInfo.brand, systemInfo.model].filter(Boolean).join(' ') || systemInfo.model || 'uni-app device',
					lng: location ? location.lng : undefined,
					lat: location ? location.lat : undefined,
					address,
					location_accuracy: location ? location.accuracy : undefined,
					remark: this.nextActionLabel,
					idempotency_key: createUuid()
				}
			},
			async handleCheckin() {
				if (this.clocking) return
				if (!this.todayOverview) {
					uni.showToast({ title: '今日状态同步中', icon: 'none' })
					return
				}
				if (!this.canClock) {
					uni.showToast({ title: this.todayOverview.clock_state_label || '当前不可打卡', icon: 'none' })
					return
				}

				try {
					this.clocking = true
					const payload = await this.buildClockPayload()
					const result = await submitAttendanceClock(payload)
					this.applyClockResult(result)
					uni.showToast({
						title: `${result.punch_type_label || this.nextActionLabel}成功`,
						icon: 'success'
					})
					await this.fetchAttendancePageData()
				} catch (error) {
					uni.showToast({
						title: error.message || '打卡失败',
						icon: 'none'
					})
				} finally {
					this.clocking = false
				}
			},
			applyClockResult(result) {
				if (!result) return
				const schedule = result.schedule || null
				this.todayStatus = {
					checkin: schedule && schedule.actual_start_time ? formatTimeOnly(schedule.actual_start_time) : this.todayStatus.checkin,
					checkout: schedule && schedule.actual_end_time ? formatTimeOnly(schedule.actual_end_time) : this.todayStatus.checkout,
					lateMinutes: schedule ? Number(schedule.late_mins || 0) : this.todayStatus.lateMinutes,
					earlyLeaveMinutes: schedule ? Number(schedule.early_leave_mins || 0) : this.todayStatus.earlyLeaveMinutes,
					absenceMinutes: schedule ? Number(schedule.absence_mins || 0) : this.todayStatus.absenceMinutes,
					workHours: schedule ? Number(schedule.actual_work_hours || 0) : this.todayStatus.workHours,
					statusLabel: schedule ? (schedule.status_label || '') : this.todayStatus.statusLabel
				}
			},
			async handleOpenRecordDetail(record) {
				if (!record || !record.fullDate) return
				this.selectedRecordDate = record.fullDate
				await this.fetchSelectedRecordDetail(record.fullDate, false)
			}
		}
	}
</script>

<style>
	.page-shell {
		position: relative;
		min-height: 100vh;
		background: linear-gradient(180deg, #f6efe5 0%, #f4f6fb 42%, #eef4ff 100%);
		overflow: hidden;
	}

	.ambient {
		position: absolute;
		border-radius: 999rpx;
		filter: blur(10rpx);
		opacity: 0.7;
	}

	.ambient-left {
		width: 360rpx;
		height: 360rpx;
		top: -120rpx;
		left: -120rpx;
		background: rgba(255, 179, 110, 0.34);
	}

	.ambient-right {
		width: 440rpx;
		height: 440rpx;
		top: 220rpx;
		right: -180rpx;
		background: rgba(87, 150, 255, 0.16);
	}

	.page-scroll {
		height: 100vh;
	}

	.mobile-app {
		position: relative;
		z-index: 1;
		padding: 28rpx 24rpx 60rpx;
		display: flex;
		flex-direction: column;
		gap: 22rpx;
	}

	.hero-card {
		padding: 34rpx 30rpx 28rpx;
		border-radius: 34rpx;
		background: linear-gradient(145deg, #173055 0%, #2d6199 58%, #ffb669 145%);
		box-shadow: 0 24rpx 64rpx rgba(29, 54, 102, 0.2);
	}

	.hero-top {
		display: flex;
		justify-content: space-between;
		gap: 20rpx;
	}

	.eyebrow {
		display: block;
		font-size: 20rpx;
		letter-spacing: 6rpx;
		color: rgba(255, 245, 229, 0.8);
	}

	.hero-title {
		display: block;
		margin-top: 18rpx;
		font-size: 50rpx;
		line-height: 1.16;
		font-weight: 700;
		color: #ffffff;
	}

	.hero-subtitle {
		display: block;
		margin-top: 14rpx;
		font-size: 25rpx;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.82);
	}

	.hero-badge {
		min-width: 150rpx;
		height: 150rpx;
		padding: 16rpx;
		border-radius: 28rpx;
		background: rgba(255, 255, 255, 0.14);
		border: 2rpx solid rgba(255, 255, 255, 0.16);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		backdrop-filter: blur(6rpx);
		flex-shrink: 0;
	}

	.hero-badge-day {
		font-size: 24rpx;
		color: rgba(255, 255, 255, 0.78);
	}

	.hero-badge-date {
		margin-top: 10rpx;
		font-size: 34rpx;
		font-weight: 700;
		color: #ffffff;
	}

	.tab-bar {
		margin-top: 28rpx;
		padding: 8rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.12);
		display: flex;
		gap: 10rpx;
	}

	.tab-item {
		flex: 1;
		height: 74rpx;
		border-radius: 999rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 27rpx;
		font-weight: 600;
		color: rgba(255, 255, 255, 0.72);
	}

	.tab-item.active {
		background: #ffffff;
		color: #1d4678;
		box-shadow: 0 12rpx 28rpx rgba(18, 33, 71, 0.14);
	}

	.status-card,
	.panel-card {
		border-radius: 30rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 249, 255, 0.92) 100%);
		border: 2rpx solid rgba(231, 238, 249, 0.92);
		box-shadow: 0 18rpx 48rpx rgba(37, 58, 97, 0.08);
	}

	.status-card {
		padding: 30rpx 26rpx 34rpx;
	}

	.status-head,
	.section-head {
		display: flex;
		justify-content: space-between;
		gap: 18rpx;
		align-items: flex-start;
	}

	.status-title,
	.section-title {
		display: block;
		font-size: 32rpx;
		font-weight: 700;
		color: #223250;
	}

	.status-copy {
		display: block;
		margin-top: 10rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: #73829c;
	}

	.status-badge,
	.section-meta,
	.record-status {
		padding: 10rpx 18rpx;
		border-radius: 999rpx;
		font-size: 22rpx;
		font-weight: 600;
		white-space: nowrap;
	}

	.status-badge,
	.section-meta {
		color: #1f4f8f;
		background: #edf5ff;
	}

	.clock-wrap {
		position: relative;
		width: 420rpx;
		height: 420rpx;
		margin: 26rpx auto 18rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.clock-ring {
		position: absolute;
		border-radius: 50%;
	}

	.clock-ring.outer {
		width: 420rpx;
		height: 420rpx;
		background: radial-gradient(circle, rgba(58, 117, 214, 0.1) 0%, rgba(58, 117, 214, 0) 70%);
	}

	.clock-ring.middle {
		width: 336rpx;
		height: 336rpx;
		border: 18rpx solid rgba(59, 114, 208, 0.1);
	}

	.clock-core {
		position: relative;
		z-index: 1;
		width: 270rpx;
		height: 270rpx;
		border-radius: 50%;
		background: linear-gradient(180deg, #346fd2 0%, #224f9d 100%);
		box-shadow: 0 24rpx 60rpx rgba(34, 79, 157, 0.28);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		color: #ffffff;
	}

	.clock-core.disabled {
		opacity: 0.7;
	}

	.clock-action {
		font-size: 34rpx;
		font-weight: 700;
	}

	.clock-time {
		margin-top: 14rpx;
		font-size: 42rpx;
		font-weight: 700;
		letter-spacing: 2rpx;
	}

	.clock-tip {
		margin-top: 12rpx;
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.82);
	}

	.meta-grid,
	.stats-grid {
		display: grid;
		gap: 16rpx;
	}

	.meta-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.meta-item,
	.stats-item {
		padding: 22rpx 20rpx;
		border-radius: 22rpx;
		background: rgba(241, 246, 255, 0.86);
	}

	.meta-label,
	.stats-label {
		display: block;
		font-size: 22rpx;
		color: #7b89a1;
	}

	.meta-value,
	.stats-value {
		display: block;
		margin-top: 10rpx;
		font-size: 28rpx;
		font-weight: 700;
		line-height: 1.45;
		color: #21314c;
		word-break: break-all;
	}

	.stats-card,
	.timeline-card {
		padding: 28rpx 24rpx;
	}

	.stats-grid {
		margin-top: 18rpx;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.stats-item {
		background: linear-gradient(180deg, rgba(242, 247, 255, 0.96) 0%, rgba(234, 243, 255, 0.92) 100%);
	}

	.stats-value {
		font-size: 32rpx;
	}

	.timeline-list,
	.record-list {
		margin-top: 18rpx;
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}

	.timeline-item {
		display: flex;
		gap: 16rpx;
		padding: 20rpx;
		border-radius: 22rpx;
		background: rgba(245, 248, 255, 0.92);
	}

	.timeline-dot {
		width: 18rpx;
		height: 18rpx;
		border-radius: 50%;
		margin-top: 10rpx;
		flex-shrink: 0;
	}

	.timeline-dot.done {
		background: #3f89ff;
		box-shadow: 0 0 0 10rpx rgba(63, 137, 255, 0.12);
	}

	.timeline-dot.active {
		background: #ffb35a;
		box-shadow: 0 0 0 10rpx rgba(255, 179, 90, 0.14);
	}

	.timeline-dot.pending {
		background: #d4dceb;
	}

	.timeline-body {
		flex: 1;
		min-width: 0;
	}

	.timeline-row {
		display: flex;
		justify-content: space-between;
		gap: 16rpx;
		align-items: center;
	}

	.timeline-name {
		font-size: 28rpx;
		font-weight: 700;
		color: #223250;
	}

	.timeline-time {
		font-size: 24rpx;
		color: #647695;
	}

	.timeline-copy {
		display: block;
		margin-top: 10rpx;
		font-size: 23rpx;
		line-height: 1.6;
		color: #7d8ba3;
	}

	.record-summary-card {
		padding: 30rpx 24rpx;
		border-radius: 30rpx;
		background: linear-gradient(160deg, #15345e 0%, #2a5f99 62%, #ffb66a 150%);
		box-shadow: 0 22rpx 60rpx rgba(27, 53, 103, 0.2);
	}

	.record-summary-top {
		display: flex;
		justify-content: space-between;
		gap: 18rpx;
		align-items: flex-start;
	}

	.record-summary-title {
		display: block;
		font-size: 34rpx;
		font-weight: 700;
		color: #ffffff;
	}

	.record-summary-copy {
		display: block;
		margin-top: 12rpx;
		font-size: 24rpx;
		line-height: 1.6;
		color: rgba(255, 255, 255, 0.78);
	}

	.record-month-tools {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 12rpx;
		flex-wrap: wrap;
	}

	.record-month-nav {
		padding: 10rpx 18rpx;
		border-radius: 999rpx;
		font-size: 22rpx;
		font-weight: 600;
		color: #ffffff;
		background: rgba(255, 255, 255, 0.12);
		border: 2rpx solid rgba(255, 255, 255, 0.18);
	}

	.record-month-nav.disabled {
		opacity: 0.45;
	}

	.record-summary-chip {
		display: inline-flex;
		align-items: center;
		padding: 10rpx 18rpx;
		border-radius: 999rpx;
		font-size: 22rpx;
		font-weight: 600;
		color: #fff6e8;
		background: rgba(255, 255, 255, 0.16);
		white-space: nowrap;
	}

	.record-summary-grid {
		margin-top: 24rpx;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14rpx;
	}

	.record-summary-item {
		padding: 22rpx 18rpx;
		border-radius: 22rpx;
		background: rgba(255, 255, 255, 0.12);
		backdrop-filter: blur(6rpx);
	}

	.record-summary-value {
		display: block;
		font-size: 34rpx;
		font-weight: 700;
		color: #ffffff;
	}

	.record-summary-label {
		display: block;
		margin-top: 10rpx;
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.72);
	}

	.record-filter-row {
		display: flex;
		gap: 12rpx;
		flex-wrap: wrap;
	}

	.record-filter-chip {
		padding: 12rpx 24rpx;
		border-radius: 999rpx;
		font-size: 24rpx;
		color: #6f7f98;
		background: rgba(255, 255, 255, 0.88);
		border: 2rpx solid rgba(227, 234, 246, 0.92);
	}

	.record-filter-chip.active {
		color: #1f4f8f;
		background: #edf5ff;
		border-color: rgba(187, 224, 255, 0.9);
	}

	.record-calendar-card,
	.record-detail-card {
		padding: 26rpx 24rpx;
		border-radius: 28rpx;
		background: rgba(255, 255, 255, 0.94);
		border: 2rpx solid rgba(232, 238, 249, 0.9);
		box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08);
	}

	.record-calendar-head {
		display: flex;
		align-items: center;
		gap: 10rpx;
	}

	.record-calendar-badge {
		width: 12rpx;
		height: 12rpx;
		border-radius: 50%;
		background: #f0b234;
		box-shadow: 0 0 0 8rpx rgba(240, 178, 52, 0.14);
		flex-shrink: 0;
	}

	.record-calendar-title {
		font-size: 28rpx;
		font-weight: 700;
		color: #223250;
	}

	.record-calendar-meta {
		margin-left: auto;
		font-size: 24rpx;
		color: #7c8ba2;
	}

	.record-calendar-weekdays,
	.record-calendar-grid {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 10rpx;
	}

	.record-calendar-weekdays {
		margin-top: 26rpx;
	}

	.record-calendar-weekday {
		text-align: center;
		font-size: 22rpx;
		color: #98a4b8;
	}

	.record-calendar-grid {
		margin-top: 18rpx;
	}

	.record-calendar-cell {
		height: 88rpx;
		border-radius: 22rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8rpx;
		background: transparent;
	}

	.record-calendar-cell.placeholder {
		pointer-events: none;
	}

	.record-calendar-cell.today {
		background: rgba(236, 244, 255, 0.88);
	}

	.record-calendar-cell.selected {
		background: #f4f6fb;
		box-shadow: inset 0 0 0 2rpx rgba(212, 221, 237, 0.95);
	}

	.record-calendar-cell.hasRecord.selected {
		background: linear-gradient(180deg, #eff5ff 0%, #f7faff 100%);
		box-shadow: inset 0 0 0 2rpx rgba(184, 214, 250, 0.96);
	}

	.record-calendar-day {
		font-size: 28rpx;
		font-weight: 600;
		color: #223250;
		line-height: 1;
	}

	.record-calendar-day.success {
		color: #1f7a45;
	}

	.record-calendar-dot.success {
		background: #37b66b;
	}

	.record-calendar-day.warn {
		color: #b66c16;
	}

	.record-calendar-dot.warn {
		background: #ffb84c;
	}

	.record-calendar-day.danger {
		color: #b14444;
	}

	.record-calendar-dot.danger {
		background: #ef7070;
	}

	.record-calendar-day.pending {
		color: #6d7e98;
	}

	.record-calendar-dot.pending {
		background: #c8d4e7;
	}

	.record-calendar-dot {
		width: 10rpx;
		height: 10rpx;
		border-radius: 50%;
	}

	.record-detail-summary {
		margin-top: 18rpx;
		padding: 22rpx;
		border-radius: 24rpx;
		background: linear-gradient(180deg, rgba(244, 248, 255, 0.92) 0%, rgba(250, 252, 255, 0.96) 100%);
		display: flex;
		justify-content: space-between;
		gap: 16rpx;
		align-items: flex-start;
	}

	.record-detail-summary-main {
		flex: 1;
		min-width: 0;
	}

	.record-detail-shift {
		display: block;
		font-size: 28rpx;
		font-weight: 700;
		color: #223250;
	}

	.record-detail-address {
		display: block;
		margin-top: 10rpx;
		font-size: 22rpx;
		line-height: 1.6;
		color: #7d8ca4;
	}

	.record-sheet {
		padding: 22rpx;
		border-radius: 28rpx;
		background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 249, 255, 0.92) 100%);
		border: 2rpx solid rgba(232, 238, 249, 0.88);
		box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08);
	}

	.record-sheet-top {
		display: flex;
		gap: 18rpx;
		align-items: stretch;
	}

	.record-day-badge {
		width: 126rpx;
		padding: 20rpx 14rpx;
		border-radius: 22rpx;
		background: linear-gradient(180deg, #f4f8ff 0%, #edf4ff 100%);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.record-day-date {
		font-size: 34rpx;
		font-weight: 700;
		color: #223250;
	}

	.record-day-week {
		margin-top: 10rpx;
		font-size: 22rpx;
		color: #6c7f9c;
	}

	.record-sheet-main {
		flex: 1;
		min-width: 0;
	}

	.record-sheet-head {
		display: flex;
		justify-content: space-between;
		gap: 16rpx;
		align-items: flex-start;
	}

	.record-shift {
		display: block;
		font-size: 30rpx;
		font-weight: 700;
		color: #21314c;
	}

	.record-address {
		display: block;
		margin-top: 10rpx;
		font-size: 22rpx;
		line-height: 1.6;
		color: #7d8ca4;
	}

	.record-status {
		padding: 10rpx 18rpx;
		border-radius: 999rpx;
		font-size: 22rpx;
		font-weight: 700;
		white-space: nowrap;
	}

	.record-time-row {
		margin-top: 18rpx;
		padding: 18rpx 0;
		display: flex;
		align-items: center;
		gap: 14rpx;
	}

	.record-time-card {
		flex: 1;
		min-width: 0;
	}

	.record-time-label {
		display: block;
		font-size: 22rpx;
		color: #7d8ba3;
	}

	.record-time-value {
		display: block;
		margin-top: 10rpx;
		font-size: 38rpx;
		font-weight: 700;
		color: #223250;
	}

	.record-time-divider {
		width: 2rpx;
		height: 66rpx;
		background: rgba(224, 232, 244, 0.95);
		flex-shrink: 0;
	}

	.record-sheet-foot {
		padding-top: 18rpx;
		border-top: 2rpx dashed rgba(225, 233, 245, 0.92);
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.record-work-hours {
		font-size: 24rpx;
		font-weight: 700;
		color: #2b4f7c;
	}

	.record-note {
		font-size: 23rpx;
		line-height: 1.6;
		color: #7d8ca4;
	}

	.record-status.success {
		color: #1f7a45;
		background: rgba(59, 183, 103, 0.12);
	}

	.record-status.warn {
		color: #b66c16;
		background: rgba(255, 184, 76, 0.16);
	}

	.record-status.danger {
		color: #b14444;
		background: rgba(240, 96, 96, 0.14);
	}

	.record-status.pending {
		color: #7a879f;
		background: rgba(214, 222, 236, 0.55);
	}

	.empty-card {
		padding: 34rpx 28rpx;
		border-radius: 28rpx;
		background: rgba(255,255,255,0.88);
		border: 2rpx dashed rgba(214,223,241,0.9);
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

	@media screen and (max-width: 360px) {
		.hero-top {
			flex-direction: column;
		}

		.hero-badge {
			width: 100%;
			height: auto;
			min-width: 0;
			padding: 20rpx;
		}

		.clock-wrap {
			width: 360rpx;
			height: 360rpx;
		}

		.clock-ring.outer {
			width: 360rpx;
			height: 360rpx;
		}

		.clock-ring.middle {
			width: 292rpx;
			height: 292rpx;
		}

		.clock-core {
			width: 236rpx;
			height: 236rpx;
		}

		.record-sheet-top,
		.record-summary-top,
		.record-sheet-head,
		.record-detail-summary {
			flex-direction: column;
		}

		.record-month-tools {
			justify-content: flex-start;
		}

		.record-day-badge {
			width: 100%;
			flex-direction: row;
			justify-content: space-between;
		}
	}
</style>
