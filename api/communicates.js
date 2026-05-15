import { request } from '../utils/request'

const COMMUNICATES_PATH = '/api/communicates'

function normalizeCompanies(data) {
  if (data && data.data && Array.isArray(data.data.companies)) return data.data.companies
  if (data && Array.isArray(data.companies)) return data.companies
  return []
}

export function getCommunicates(params = {}) {
  return request({
    url: COMMUNICATES_PATH,
    method: 'GET',
    data: params,
    withAuth: true
  }).then((data) => ({
    companies: normalizeCompanies(data),
    raw: data
  }))
}
