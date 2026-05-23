const WORKBENCH_META_LIST = [
  {
    key: 'attendance',
    name: '打卡',
    description: '查看考勤状态与上下班打卡记录。',
    pagePath: '/pages/workbench/attendance',
    iconPath: '/static/workbench/attendance.svg',
    aliases: ['attendance', 'clock_in', 'clockin', 'checkin', 'daka', 'kaoqin', '打卡', '考勤']
  },
  {
    key: 'approval',
    name: 'OA审批',
    description: '发起和跟进请假、用章、采购等审批。',
    pagePath: '/pages/workbench/approval',
    iconPath: '/static/workbench/approval.svg',
    aliases: ['approval', 'oa_approval', 'oa-approval', 'approve', 'workflow', 'oa审批', '审批']
  },
  {
    key: 'expense',
    name: '报销',
    description: '处理费用填报、票据提交与报销进度。',
    pagePath: '/pages/workbench/expense',
    iconPath: '/static/workbench/expense.svg',
    aliases: ['expense', 'reimburse', 'reimbursement', 'expense_claim', 'expense-claim', 'fee', 'baoxiao', '报销']
  },
  {
    key: 'project',
    name: '项目',
    description: '进入项目协作、任务进度和成员看板。',
    pagePath: '/pages/workbench/project',
    iconPath: '/static/workbench/project.svg',
    aliases: ['project', 'projects', 'project_manage', 'project_management', 'project-manage', 'xiangmu', '项目']
  },
  {
    key: 'travel',
    name: '出差',
    description: '统一管理出差申请、行程和住宿信息。',
    pagePath: '/pages/workbench/travel',
    iconPath: '/static/workbench/travel.svg',
    aliases: ['travel', 'trip', 'business_trip', 'business-trip', 'travel_apply', 'travel-apply', 'businesstravel', 'chuchai', '出差']
  },
  {
    key: 'salary',
    name: '智能工资条',
    description: '按月查看个人工资条和发放说明。',
    pagePath: '/pages/workbench/salary',
    iconPath: '/static/workbench/salary.svg',
    aliases: ['salary', 'payroll', 'wage', 'salary_slip', 'salary-slip', 'payslip', 'pay_slip', 'gongzitiao', '智能工资条', '工资条']
  },
  {
    key: 'notice',
    name: '公告',
    description: '查看企业通知、制度更新与公告推送。',
    pagePath: '/pages/workbench/notice',
    iconPath: '/static/workbench/notice.svg',
    aliases: ['notice', 'announcement', 'bulletin', 'notice_manage', 'notice-center', 'news', 'gonggao', '公告']
  }
]

const MORE_APP_META = {
  key: 'more',
  name: '更多',
  description: '查看全部可访问应用。',
  pagePath: '/pages/apps/index',
  iconPath: '/static/workbench/more.svg',
  isMore: true
}

const WORKBENCH_META_MAP = WORKBENCH_META_LIST.reduce((result, item) => {
  result[item.key] = item
  return result
}, {})

const WORKBENCH_ICON_ALIAS_MAP = {
  clock: '/static/workbench/attendance.svg',
  attendance: '/static/workbench/attendance.svg',
  checkin: '/static/workbench/attendance.svg',
  approval: '/static/workbench/approval.svg',
  audit: '/static/workbench/approval.svg',
  expense: '/static/workbench/expense.svg',
  reimbursement: '/static/workbench/expense.svg',
  receipt: '/static/workbench/expense.svg',
  bill: '/static/workbench/expense.svg',
  project: '/static/workbench/project.svg',
  folder: '/static/workbench/project.svg',
  task: '/static/workbench/project.svg',
  travel: '/static/workbench/travel.svg',
  trip: '/static/workbench/travel.svg',
  airplane: '/static/workbench/travel.svg',
  salary: '/static/workbench/salary.svg',
  payroll: '/static/workbench/salary.svg',
  wage: '/static/workbench/salary.svg',
  wallet: '/static/workbench/salary.svg',
  notice: '/static/workbench/notice.svg',
  announcement: '/static/workbench/notice.svg',
  bulletin: '/static/workbench/notice.svg',
  horn: '/static/workbench/notice.svg',
  speaker: '/static/workbench/notice.svg'
}

const WORKBENCH_ALIAS_MAP = WORKBENCH_META_LIST.reduce((result, item) => {
  item.aliases.forEach((alias) => {
    result[normalizeAlias(alias)] = item.key
  })
  result[normalizeAlias(item.name)] = item.key
  result[normalizeAlias(item.key)] = item.key
  return result
}, {})

function normalizeAlias(value) {
  return String(value || '').trim().toLowerCase().replace(/[\s_-]+/g, '')
}

function ensureArray(value) {
  return Array.isArray(value) ? value : []
}

function resolveWorkbenchKey(rawItem) {
  if (typeof rawItem === 'string') {
    return WORKBENCH_ALIAS_MAP[normalizeAlias(rawItem)] || ''
  }

  const rawKeys = [
    rawItem && rawItem.key,
    rawItem && rawItem.code,
    rawItem && rawItem.menu_code,
    rawItem && rawItem.name,
    rawItem && rawItem.menu_name,
    rawItem && rawItem.title,
    rawItem && rawItem.slug,
    rawItem && rawItem.alias,
    rawItem && rawItem.type,
    rawItem && rawItem.component
  ]

  for (let i = 0; i < rawKeys.length; i += 1) {
    const matchedKey = WORKBENCH_ALIAS_MAP[normalizeAlias(rawKeys[i])]
    if (matchedKey) return matchedKey
  }

  return ''
}

function isVisibleWorkbench(rawItem) {
  if (!rawItem || typeof rawItem !== 'object') return true
  if (rawItem.hidden === true) return false
  if (rawItem.is_hidden === true) return false
  if (rawItem.disabled === true) return false
  if (rawItem.enabled === false) return false
  if (rawItem.visible === false) return false
  if (rawItem.show === false) return false
  if (rawItem.is_show === false) return false
  if (rawItem.is_visible === false) return false
  return true
}

function getOrderValue(rawItem, index) {
  if (!rawItem || typeof rawItem !== 'object') return index
  const orderValue = rawItem.sort ?? rawItem.order ?? rawItem.index ?? rawItem.sequence ?? index
  return Number.isFinite(Number(orderValue)) ? Number(orderValue) : index
}

function buildWorkbenchItem(rawItem, index) {
  const matchedKey = resolveWorkbenchKey(rawItem)
  const meta = WORKBENCH_META_MAP[matchedKey]

  const rawData = rawItem && typeof rawItem === 'object' ? rawItem : {}
  const explicitPagePath = /^\/pages\//.test(String(rawData.pagePath || ''))
    ? rawData.pagePath
    : ''
  if (!meta) {
    const fallbackName = rawData.name || rawData.menu_name || rawData.title || ''
    if (!fallbackName) return null

    return {
      key: rawData.key || rawData.code || rawData.menu_code || `custom-${index}`,
      name: fallbackName,
      description: rawData.description || rawData.desc || rawData.summary || '当前应用已分配，等待接入专属页面。',
      pagePath: explicitPagePath || rawData.path || rawData.route || '',
      iconPath: resolveWorkbenchIconPath(rawData, null),
      raw: rawItem,
      visible: isVisibleWorkbench(rawItem),
      sort: getOrderValue(rawItem, index)
    }
  }

  return {
    ...meta,
    raw: rawItem,
    visible: isVisibleWorkbench(rawItem),
    sort: getOrderValue(rawItem, index),
    name: rawData.name || rawData.menu_name || rawData.title || meta.name,
    description: rawData.description || rawData.desc || rawData.summary || meta.description,
    pagePath: explicitPagePath || meta.pagePath,
    iconPath: resolveWorkbenchIconPath(rawData, meta)
  }
}

function resolveWorkbenchIconPath(rawData, meta) {
  const iconKey = normalizeAlias(rawData && rawData.icon)
  if (iconKey && WORKBENCH_ICON_ALIAS_MAP[iconKey]) {
    return WORKBENCH_ICON_ALIAS_MAP[iconKey]
  }
  return (meta && meta.iconPath) || '/static/workbench/more.svg'
}

export function getWorkbenchMetaByKey(key) {
  return WORKBENCH_META_MAP[key] || null
}

export function getDefaultWorkbenchApps() {
  return WORKBENCH_META_LIST.map((item, index) => ({
    ...item,
    visible: true,
    sort: index
  }))
}

function getCurrentCompanyId(employee) {
  if (!employee || typeof employee !== 'object') return 0
  return Number(
    employee.company_id ||
    employee.enterprise_id ||
    employee.organization_id ||
    employee.company?.id ||
    employee.enterprise?.id ||
    employee.organization?.id ||
    0
  )
}

function getCurrentCompanyName(employee) {
  if (!employee || typeof employee !== 'object') return ''
  return String(
    employee.company_name ||
    employee.enterprise_name ||
    employee.organization_name ||
    employee.company?.name ||
    employee.enterprise?.name ||
    employee.organization?.name ||
    ''
  ).trim()
}

function matchCompany(companies, employee) {
  if (companies && !Array.isArray(companies) && typeof companies === 'object') {
    return companies
  }

  const companyList = ensureArray(companies)
  const companyId = getCurrentCompanyId(employee)
  const companyName = getCurrentCompanyName(employee)

  if (companyId) {
    const matchedById = companyList.find((company) => Number(company && company.id) === companyId)
    if (matchedById) return matchedById
  }

  if (companyName) {
    const matchedByName = companyList.find((company) => String(company && company.name || '').trim() === companyName)
    if (matchedByName) return matchedByName
  }

  return companyList[0] || null
}

export function getCompanyWorkbenchApps(companies, employee) {
  const currentCompany = matchCompany(companies, employee)
  const rawList = ensureArray(currentCompany && currentCompany.menus)
  const normalizedList = rawList
    .map((item, index) => buildWorkbenchItem(item, index))
    .filter((item) => item && item.visible)
    .sort((a, b) => a.sort - b.sort)

  const deduplicated = []
  const usedKeys = {}

  normalizedList.forEach((item) => {
    if (usedKeys[item.key]) return
    usedKeys[item.key] = true
    deduplicated.push(item)
  })

  return deduplicated
}

export function getCurrentModulesCompany(companies, employee) {
  return matchCompany(companies, employee)
}

export function getHomeWorkbenchApps(apps, maxPrimaryCount = 7) {
  const visibleApps = ensureArray(apps)
  const primaryApps = visibleApps.slice(0, maxPrimaryCount)

  if (!visibleApps.length) return []
  if (visibleApps.length <= maxPrimaryCount) return primaryApps

  return [...primaryApps, MORE_APP_META]
}

export function buildWorkbenchNavigation(app) {
  if (!app) return ''
  if (app.isMore) return MORE_APP_META.pagePath
  if (app.pagePath && /^\/pages\//.test(app.pagePath)) return app.pagePath
  const title = encodeURIComponent(app.name || '应用')
  const appKey = encodeURIComponent(app.key || 'unknown')
  return `/pages/workbench/placeholder?title=${title}&key=${appKey}`
}
