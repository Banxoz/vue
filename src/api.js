const API_URL = 'http://localhost:3000/api'

export default {
  // Auth
  async register(email, password) {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    return res.json()
  },

  async login(email, password) {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    return res.json()
  },

  // Ads
  async getAds() {
    const res = await fetch(`${API_URL}/ads`)
    return res.json()
  },

  async getAd(id) {
    const res = await fetch(`${API_URL}/ads/${id}`)
    return res.json()
  },

  async createAd(ad, token) {
    const res = await fetch(`${API_URL}/ads`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify(ad)
    })
    return res.json()
  },

  async updateAd(id, ad, token) {
    const res = await fetch(`${API_URL}/ads/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify(ad)
    })
    return res.json()
  },

  async getMyAds(token) {
    const res = await fetch(`${API_URL}/ads/my`, {
      headers: { 'x-auth-token': token }
    })
    return res.json()
  },

  // Orders
  async createOrder(order) {
    const res = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    })
    return res.json()
  },

  async getOrders(token) {
    const res = await fetch(`${API_URL}/orders`, {
      headers: { 'x-auth-token': token }
    })
    return res.json()
  },

  async updateOrderStatus(id, done, token) {
    const res = await fetch(`${API_URL}/orders/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify({ done })
    })
    return res.json()
  }
}