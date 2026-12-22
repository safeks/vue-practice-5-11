import axios from 'axios'
import { API_URL } from '../constants'
import { demoAdapter } from './demoAdapter'

const isDemoMode = API_URL === 'demo'

export const api = axios.create({
  baseURL: isDemoMode ? '' : API_URL,
  timeout: 5000,
  ...(isDemoMode ? { adapter: demoAdapter } : {}),
})
