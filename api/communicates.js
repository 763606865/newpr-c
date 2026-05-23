import { request } from '../utils/request'

const COMMUNICATES_PATH = '/api/communicates'

function normalizeCompany(data) {
  if (data && data.data && data.data.id !== undefined) return data.data
  if (data && data.id !== undefined) return data
  return null
}

export function getCommunicates(params = {}) {
  return request({
    url: COMMUNICATES_PATH,
    method: 'GET',
    data: params,
    withAuth: true
  }).then((data) => ({
    company: normalizeCompany(data),
    raw: data
  }))
}
