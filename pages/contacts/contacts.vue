<template>
	<view class="page-shell">
		<view class="ambient ambient-left"></view>
		<view class="ambient ambient-right"></view>

		<scroll-view class="page-scroll" scroll-y :scroll-into-view="anchorTarget" scroll-with-animation>
			<view class="mobile-app">
				<view class="hero-card">
					<view class="hero-orbit orbit-a"></view>
					<view class="hero-orbit orbit-b"></view>
					<text class="eyebrow">CONTACTS</text>
					<text class="hero-title">通讯录</text>
					<text class="hero-subtitle">{{ currentCompanyName ? `当前企业：${currentCompanyName}` : '统一查看当前登录用户的认证联系信息与常用通道。' }}</text>
				</view>

				<view class="panel-section">
					<view class="section-head">
						<text class="section-title">企业通讯录</text>
						<text class="section-meta">{{ communicateCountText }}</text>
					</view>
					<view class="section-strip">
						<text class="section-strip-label">当前身份</text>
						<text class="section-strip-value">{{ currentEmployeeName || '未选择员工身份' }}</text>
					</view>
					<view class="view-switch">
						<text
							class="view-chip"
							:class="{ active: viewMode === 'tree' }"
							@click="switchViewMode('tree')"
						>树状部门</text>
						<text
							class="view-chip"
							:class="{ active: viewMode === 'flat' }"
							@click="switchViewMode('flat')"
						>平铺员工</text>
					</view>
					<input
						class="search-input"
						type="text"
						v-model="keyword"
						placeholder="搜索部门、姓名、手机号或岗位"
					/>
					<view class="letter-index" v-if="viewMode === 'flat' && flatIndexLetters.length">
						<text
							v-for="letter in flatIndexLetters"
							:key="letter"
							class="letter-index-item"
							:class="{ active: letter === activeLetter }"
							@click="jumpToLetter(letter)"
						>{{ letter }}</text>
					</view>

					<view class="company-card" v-for="company in filteredCompanies" :key="company.id">
						<view class="company-head">
							<view>
								<text class="company-name">{{ company.name }}</text>
								<text class="company-meta">{{ company.departments.length }} 个部门 · {{ company.employeeCount }} 位成员</text>
							</view>
							<text class="company-badge" v-if="company.name === currentCompanyName">当前企业</text>
						</view>

						<template v-if="viewMode === 'tree'">
							<view class="department-card" v-for="department in company.departments" :key="`${company.id}-${department.id}`">
							<view class="department-head" @click="toggleDepartment(company.id, department.id)">
								<view>
									<text class="department-name">{{ department.name }}</text>
									<text class="department-meta">{{ department.employees.length }} 位员工</text>
								</view>
								<text class="department-toggle">{{ isDepartmentExpanded(company.id, department.id) ? '收起' : '展开' }}</text>
							</view>

							<view class="employee-list" v-if="isDepartmentExpanded(company.id, department.id)">
								<view class="employee-item" v-for="employee in department.employees" :key="employee.id" @click="openEmployeeDetail(employee)">
									<view class="employee-avatar">{{ employee.initial }}</view>
									<view class="employee-body">
										<text class="employee-name">{{ employee.realName }}</text>
										<text class="employee-role">{{ employee.positionName || '未设置岗位' }}</text>
										<text class="employee-meta">工号：{{ employee.employeeNo || '暂无' }}</text>
									</view>
									<view class="employee-actions">
										<text class="employee-action" @click.stop="handleContact('phone', employee.mobile)">{{ employee.mobile || '暂无电话' }}</text>
										<text class="employee-action muted" @click.stop="handleContact('email', employee.email)">{{ employee.email || '暂无邮箱' }}</text>
									</view>
								</view>

								<view class="empty-inline" v-if="!department.employees.length">
									<text class="empty-inline-text">该部门暂无员工</text>
								</view>
							</view>
						</view>
						</template>

						<template v-else>
							<view class="flat-list">
								<view
									class="flat-group"
									v-for="group in company.flatGroups"
									:key="`${company.id}-${group.letter}`"
									:id="buildFlatAnchorId(company.id, group.letter)"
								>
									<view class="flat-group-head">{{ group.letter }}</view>
									<view class="employee-item" v-for="employee in group.employees" :key="`${company.id}-${employee.id}`" @click="openEmployeeDetail(employee)">
										<view class="employee-avatar">{{ employee.initial }}</view>
										<view class="employee-body">
											<text class="employee-name">{{ employee.realName }}</text>
											<text class="employee-role">{{ employee.positionName || '未设置岗位' }}</text>
											<text class="employee-meta">{{ employee.departmentName || '未关联部门' }} · 工号：{{ employee.employeeNo || '暂无' }}</text>
										</view>
										<view class="employee-actions">
											<text class="employee-action" @click.stop="handleContact('phone', employee.mobile)">{{ employee.mobile || '暂无电话' }}</text>
											<text class="employee-action muted" @click.stop="handleContact('email', employee.email)">{{ employee.email || '暂无邮箱' }}</text>
										</view>
									</view>
								</view>
								<view class="empty-inline" v-if="!company.flatGroups.length">
									<text class="empty-inline-text">该企业暂无员工</text>
								</view>
							</view>
						</template>
					</view>

					<view class="empty-card" v-if="!loading && !filteredCompanies.length">
						<text class="empty-title">暂无通讯录数据</text>
						<text class="empty-copy">{{ keyword ? '没有匹配到搜索结果。' : '当前企业下还没有可展示的联系人。' }}</text>
					</view>
					<view class="empty-card" v-if="loading">
						<text class="empty-title">正在加载通讯录</text>
						<text class="empty-copy">请稍候，正在同步最新联系人信息。</text>
					</view>
				</view>
			</view>
		</scroll-view>
		<!-- #ifdef H5 -->
		<app-tabbar active="contacts"></app-tabbar>
		<!-- #endif -->
	</view>
</template>

<script>
	import AppTabbar from '../../components/app-tabbar.vue'
	import { getCommunicates } from '../../api/communicates'
	import { getEmployee, getEmployeeUpdatedAt, getToken } from '../../utils/auth'

	export default {
		components: {
			AppTabbar
		},
		data() {
			return {
				companies: [],
				employee: null,
				loading: false,
				keyword: '',
				expandedKeys: [],
				viewMode: 'tree',
				lastEmployeeUpdatedAt: 0,
				anchorTarget: '',
				activeLetter: ''
			}
		},
		computed: {
			currentCompanyName() {
				const employee = this.employee || {}
				if (employee.company && employee.company.name) return employee.company.name
				return employee.company_name || employee.enterprise_name || employee.organization_name || ''
			},
			currentEmployeeName() {
				const employee = this.employee || {}
				return employee.real_name || employee.name || employee.employee_name || employee.position_name || employee.title || ''
			},
			communicateCountText() {
				if (this.loading) return '加载中'
				const total = this.filteredCompanies.reduce((sum, company) => sum + company.employeeCount, 0)
				return `${total} 位联系人`
			},
			filteredCompanies() {
				const keyword = String(this.keyword || '').trim().toLowerCase()
				const companies = this.sortedCompanies
				if (!keyword) return companies

				return companies
					.map((company) => {
						const matchedDepartments = company.departments
							.map((department) => {
								const matchedEmployees = department.employees.filter((employee) => {
									const searchText = [employee.realName, employee.mobile, employee.email, employee.positionName, employee.employeeNo].join(' ').toLowerCase()
									return searchText.includes(keyword)
								})

								const departmentMatched = String(department.name || '').toLowerCase().includes(keyword)
								if (!departmentMatched && !matchedEmployees.length) return null

								return {
									...department,
									employees: departmentMatched ? department.employees : matchedEmployees
								}
							})
							.filter(Boolean)

						const companyMatched = String(company.name || '').toLowerCase().includes(keyword)
						if (!companyMatched && !matchedDepartments.length) return null

						const departments = companyMatched ? company.departments : matchedDepartments
						return {
							...company,
							departments,
							employeeCount: departments.reduce((sum, department) => sum + department.employees.length, 0),
							flatEmployees: this.buildFlatEmployees(departments),
							flatGroups: this.buildFlatGroups(departments)
						}
					})
					.filter(Boolean)
			},
			flatIndexLetters() {
				const letters = this.filteredCompanies
					.flatMap((company) => (company.flatGroups || []).map((group) => group.letter))
					.filter(Boolean)

				return Array.from(new Set(letters)).sort((a, b) => this.compareByPinyin(a, b))
			},
			sortedCompanies() {
				const current = []
				const others = []
				this.companies.forEach((company) => {
					if (company.name === this.currentCompanyName) {
						current.push(company)
						return
					}
					others.push(company)
				})
				return [...current, ...others]
			}
		},
		watch: {
			flatIndexLetters() {
				if (this.viewMode !== 'flat') return
				if (this.flatIndexLetters.includes(this.activeLetter)) return
				this.anchorTarget = ''
				this.activeLetter = this.flatIndexLetters[0] || ''
			}
		},
		onShow() {
			if (!getToken()) {
				uni.reLaunch({
					url: '/pages/login/login'
				})
				return
			}

			this.employee = getEmployee()
			this.lastEmployeeUpdatedAt = getEmployeeUpdatedAt()
			this.fetchCommunicates()
		},
		onPullDownRefresh() {
			this.employee = getEmployee()
			this.lastEmployeeUpdatedAt = getEmployeeUpdatedAt()
			this.fetchCommunicates().finally(() => {
				uni.stopPullDownRefresh()
			})
		},
		methods: {
			switchViewMode(mode) {
				this.viewMode = mode
				if (mode !== 'flat') {
					this.anchorTarget = ''
					this.activeLetter = ''
					return
				}

				this.syncActiveLetter()
			},
			buildDepartmentKey(companyId, departmentId) {
				return `${companyId}-${departmentId}`
			},
			buildFlatAnchorId(companyId, letter) {
				return `flat-group-${companyId}-${letter}`
			},
			compareByPinyin(a, b) {
				return String(a || '').localeCompare(String(b || ''), 'zh-Hans-CN-u-co-pinyin')
			},
			getPinyinInitial(text) {
				const value = String(text || '').trim()
				if (!value) return '#'
				const first = value.charAt(0)
				if (/[A-Za-z]/.test(first)) return first.toUpperCase()
				if (/[0-9]/.test(first)) return '#'

				const map = [
					['A', '阿'], ['B', '八'], ['C', '嚓'], ['D', '哒'], ['E', '妸'], ['F', '发'], ['G', '旮'], ['H', '哈'],
					['J', '击'], ['K', '喀'], ['L', '垃'], ['M', '妈'], ['N', '拿'], ['O', '哦'], ['P', '啪'], ['Q', '期'],
					['R', '然'], ['S', '撒'], ['T', '塌'], ['W', '挖'], ['X', '昔'], ['Y', '压'], ['Z', '匝']
				]

				for (let i = map.length - 1; i >= 0; i -= 1) {
					if (this.compareByPinyin(first, map[i][1]) >= 0) {
						return map[i][0]
					}
				}

				return '#'
			},
			buildContactInitial(employee) {
				return String(employee.real_name || employee.name || employee.mobile_mask || 'C').slice(0, 1).toUpperCase()
			},
			buildFlatEmployees(departments) {
				return (departments || [])
					.flatMap((department) => department.employees)
					.slice()
					.sort((a, b) => this.compareByPinyin(a.realName, b.realName))
			},
			buildFlatGroups(departments) {
				const employees = this.buildFlatEmployees(departments)
				const groups = employees.reduce((result, employee) => {
					const letter = this.getPinyinInitial(employee.realName)
					const found = result.find((item) => item.letter === letter)
					if (found) {
						found.employees.push(employee)
						return result
					}
					result.push({ letter, employees: [employee] })
					return result
				}, [])

				return groups.sort((a, b) => this.compareByPinyin(a.letter, b.letter))
			},
			jumpToLetter(letter) {
				const targetCompany = this.filteredCompanies.find((company) => {
					return (company.flatGroups || []).some((group) => group.letter === letter)
				})
				if (!targetCompany) return

				this.activeLetter = letter
				this.anchorTarget = ''
				this.$nextTick(() => {
					this.anchorTarget = this.buildFlatAnchorId(targetCompany.id, letter)
				})
			},
			syncActiveLetter() {
				if (this.viewMode !== 'flat') return
				this.activeLetter = this.flatIndexLetters[0] || ''
			},
			normalizeCompanies(companies) {
				return (companies || []).map((company, companyIndex) => {
					const departments = (company.departments || []).map((department, departmentIndex) => ({
						id: department.id || departmentIndex,
						name: department.name || `部门${departmentIndex + 1}`,
						employees: (department.employees || []).map((employee, employeeIndex) => ({
							id: employee.id || employeeIndex,
							employeeNo: employee.employee_no || '',
							realName: employee.real_name || employee.name || `员工${employeeIndex + 1}`,
							avatar: employee.avatar || '',
							mobile: employee.mobile_mask || employee.mobile || '',
							email: employee.email || '',
							positionName: (employee.position && employee.position.name) || employee.position_name || '',
							leaderName: employee.leader_name || employee.supervisor_name || employee.manager_name || '',
							officePhone: employee.office_phone || employee.telephone || employee.tel || '',
							hiredAt: employee.hired_at || employee.entry_date || employee.joined_at || '',
							companyName: company.name || `企业${companyIndex + 1}`,
							departmentName: department.name || `部门${departmentIndex + 1}`,
							initial: this.buildContactInitial(employee)
						}))
					}))

					return {
						id: company.id || companyIndex,
						name: company.name || `企业${companyIndex + 1}`,
						departments,
						employeeCount: departments.reduce((sum, department) => sum + department.employees.length, 0),
						flatEmployees: this.buildFlatEmployees(departments),
						flatGroups: this.buildFlatGroups(departments)
					}
				})
			},
			isDepartmentExpanded(companyId, departmentId) {
				return this.expandedKeys.includes(this.buildDepartmentKey(companyId, departmentId))
			},
			toggleDepartment(companyId, departmentId) {
				const key = this.buildDepartmentKey(companyId, departmentId)
				if (this.expandedKeys.includes(key)) {
					this.expandedKeys = this.expandedKeys.filter((item) => item !== key)
					return
				}
				this.expandedKeys = [...this.expandedKeys, key]
			},
			openEmployeeDetail(employee) {
				const payload = encodeURIComponent(JSON.stringify(employee))
				uni.navigateTo({
					url: `/pages/employee/detail?payload=${payload}`
				})
			},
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

				uni.showActionSheet({
					itemList: ['复制邮箱'],
					success: () => {
						uni.setClipboardData({ data: value })
					}
				})
			},
			async fetchCommunicates() {
				try {
					this.loading = true
					const { companies } = await getCommunicates()
					this.companies = this.normalizeCompanies(companies)
					this.expandedKeys = this.companies.flatMap((company) => {
						if (company.name !== this.currentCompanyName) return []
						return company.departments
							.filter((department) => department.employees.length > 0)
							.map((department) => this.buildDepartmentKey(company.id, department.id))
					})
					this.syncActiveLetter()
				} catch (error) {
					this.companies = []
					this.anchorTarget = ''
					this.activeLetter = ''
					uni.showToast({
						title: error.message || '通讯录加载失败',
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
	.page-shell {
		position: relative;
		min-height: 100vh;
		background: linear-gradient(180deg, #f7efe6 0%, #f3f6fb 40%, #eef3ff 100%);
		overflow: hidden;
	}
	.ambient { position: absolute; border-radius: 999rpx; filter: blur(8rpx); opacity: 0.7; }
	.ambient-left { width: 360rpx; height: 360rpx; top: -120rpx; left: -120rpx; background: rgba(255, 184, 108, 0.32); }
	.ambient-right { width: 420rpx; height: 420rpx; top: 180rpx; right: -160rpx; background: rgba(105, 164, 255, 0.18); }
	.page-scroll { height: 100vh; }
	.mobile-app { position: relative; z-index: 1; padding: 32rpx 24rpx 64rpx; display: flex; flex-direction: column; gap: 24rpx; }
	/* #ifdef H5 */
	.mobile-app { padding-bottom: 190rpx; }
	/* #endif */
	.hero-card { position: relative; overflow: hidden; padding: 36rpx; border-radius: 36rpx; background: linear-gradient(145deg, #183153 0%, #2f5f97 52%, #ffb86c 140%); box-shadow: 0 24rpx 60rpx rgba(35, 56, 103, 0.2); }
	.hero-orbit { position: absolute; border-radius: 50%; border: 2rpx solid rgba(255,255,255,0.14); pointer-events: none; }
	.orbit-a { width: 220rpx; height: 220rpx; top: -72rpx; right: -34rpx; }
	.orbit-b { width: 124rpx; height: 124rpx; bottom: 18rpx; right: 142rpx; }
	.eyebrow { display: block; font-size: 20rpx; letter-spacing: 6rpx; color: rgba(255, 244, 225, 0.8); }
	.hero-title { display: block; margin-top: 18rpx; font-size: 50rpx; line-height: 1.2; font-weight: 700; color: #fff; }
	.hero-subtitle { display: block; margin-top: 16rpx; font-size: 26rpx; line-height: 1.6; color: rgba(255, 255, 255, 0.82); }
	.panel-section { display: flex; flex-direction: column; gap: 20rpx; }
	.section-head { display: flex; justify-content: space-between; align-items: baseline; padding: 0 8rpx; }
	.section-title { font-size: 36rpx; font-weight: 700; color: #1d2d4d; }
	.section-meta { font-size: 22rpx; color: #8793ab; }
	.section-strip { display: flex; justify-content: space-between; align-items: center; padding: 18rpx 22rpx; border-radius: 20rpx; background: linear-gradient(90deg, rgba(255, 184, 108, 0.12) 0%, rgba(105, 164, 255, 0.12) 100%); border: 2rpx solid rgba(225, 234, 251, 0.8); }
	.section-strip-label { font-size: 22rpx; color: #75839d; }
	.section-strip-value { font-size: 24rpx; font-weight: 600; color: #203353; }
	.view-switch { display: flex; gap: 12rpx; }
	.view-chip { padding: 12rpx 20rpx; border-radius: 999rpx; font-size: 24rpx; color: #73819a; background: rgba(255,255,255,0.88); border: 2rpx solid rgba(232,238,249,0.9); }
	.view-chip.active { color: #1f4f8f; background: #edf5ff; border-color: rgba(187,224,255,0.9); }
	.search-input { height: 88rpx; padding: 0 24rpx; border-radius: 20rpx; border: 2rpx solid rgba(220, 230, 247, 0.96); background: rgba(255,255,255,0.92); font-size: 28rpx; color: #233450; }
	.letter-index { display: flex; flex-wrap: wrap; gap: 12rpx; padding: 4rpx 2rpx 0; }
	.letter-index-item { min-width: 46rpx; padding: 8rpx 0; border-radius: 14rpx; background: rgba(255,255,255,0.76); border: 2rpx solid rgba(226,233,245,0.9); font-size: 22rpx; line-height: 1; color: #6d7c96; text-align: center; }
	.letter-index-item.active { color: #1f4f8f; background: #edf5ff; border-color: rgba(187,224,255,0.9); }
	.company-card { padding: 24rpx; border-radius: 28rpx; background: linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(246,249,255,0.92) 100%); border: 2rpx solid rgba(232,238,249,0.85); box-shadow: 0 18rpx 44rpx rgba(37, 58, 97, 0.08); }
	.company-head { display: flex; justify-content: space-between; gap: 16rpx; align-items: center; }
	.company-name { display: block; font-size: 30rpx; font-weight: 700; color: #21304b; }
	.company-meta { display: block; margin-top: 8rpx; font-size: 22rpx; color: #7d8ca4; }
	.company-badge { padding: 8rpx 16rpx; border-radius: 999rpx; font-size: 22rpx; color: #1f4f8f; background: #edf5ff; }
	.department-card { margin-top: 18rpx; border-radius: 22rpx; background: rgba(240,245,255,0.72); }
	.department-head { display: flex; justify-content: space-between; align-items: center; gap: 16rpx; padding: 20rpx 22rpx; }
	.department-name { display: block; font-size: 28rpx; font-weight: 600; color: #243551; }
	.department-meta { display: block; margin-top: 6rpx; font-size: 22rpx; color: #8594ab; }
	.department-toggle { font-size: 24rpx; color: #1f4f8f; }
	.flat-list { margin-top: 18rpx; display: flex; flex-direction: column; gap: 14rpx; }
	.flat-group { display: flex; flex-direction: column; gap: 12rpx; }
	.flat-group-head { padding: 0 8rpx; font-size: 24rpx; font-weight: 700; color: #5f7398; }
	.employee-list { padding: 0 18rpx 18rpx; display: flex; flex-direction: column; gap: 14rpx; }
	.employee-item { display: flex; align-items: center; gap: 16rpx; padding: 18rpx; border-radius: 18rpx; background: rgba(255,255,255,0.95); }
	.employee-avatar { display: flex; align-items: center; justify-content: center; width: 74rpx; height: 74rpx; border-radius: 50%; background: linear-gradient(145deg, #20385f 0%, #5074ae 100%); color: #fff; font-size: 28rpx; font-weight: 700; flex-shrink: 0; }
	.employee-body { flex: 1; display: flex; flex-direction: column; gap: 6rpx; min-width: 0; }
	.employee-name { font-size: 28rpx; font-weight: 600; color: #21304b; }
	.employee-role { font-size: 24rpx; color: #73819a; }
	.employee-meta { font-size: 22rpx; color: #9aa7bc; }
	.employee-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 8rpx; max-width: 220rpx; }
	.employee-action { font-size: 22rpx; color: #1f4f8f; text-align: right; word-break: break-all; }
	.employee-action.muted { color: #7d8ca4; }
	.empty-inline { padding: 18rpx; border-radius: 18rpx; background: rgba(255,255,255,0.75); }
	.empty-inline-text { font-size: 22rpx; color: #8c9ab0; }
	.empty-card { padding: 34rpx 28rpx; border-radius: 28rpx; background: rgba(255,255,255,0.88); border: 2rpx dashed rgba(214,223,241,0.9); }
	.empty-title { display: block; font-size: 28rpx; font-weight: 600; color: #223250; }
	.empty-copy { display: block; margin-top: 10rpx; font-size: 24rpx; line-height: 1.6; color: #7b89a1; }
</style>
