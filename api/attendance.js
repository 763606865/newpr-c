import { request } from '../utils/request'

const TODAY_PATH = '/api/attendance/today'
const CLOCK_PATH = '/api/attendance/clock'
const RECORDS_PATH = '/api/attendance/records'
const STATISTICS_PATH = '/api/attendance/statistics'

export function getTodayAttendance() {
  return request({
    url: TODAY_PATH,
    method: 'GET',
    withAuth: true
  }).then((data) => data && data.data ? data.data : data)
}

export function submitAttendanceClock(payload = {}) {
  return request({
    url: CLOCK_PATH,
    method: 'POST',
    data: payload,
    withAuth: true
  }).then((data) => data && data.data ? data.data : data)
}

export function getAttendanceRecords(params = {}) {
  return request({
    url: RECORDS_PATH,
    method: 'GET',
    data: params,
    withAuth: true
  }).then((data) => data && data.data ? data.data : data)
}

export function getAttendanceRecordDetail(date) {
  return request({
    url: `${RECORDS_PATH}/${date}`,
    method: 'GET',
    withAuth: true
  }).then((data) => data && data.data ? data.data : data)
}

export function getAttendanceStatistics(params = {}) {
  return request({
    url: STATISTICS_PATH,
    method: 'GET',
    data: params,
    withAuth: true
  }).then((data) => data && data.data ? data.data : data)
}
