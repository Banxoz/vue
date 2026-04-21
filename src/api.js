const API_URL = 'http://localhost:3000/api'

export default {
  // Auth
  async register(email, password) {
    console.log('API: register called', { email })
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    console.log('API: register response', data)
    return data
  },

  async login(email, password) {
    console.log('API: login called', { email })
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    console.log('API: login response', data)
    return data
  },

  // Ads
  async getAds() {
    console.log('API: getAds called')
    const res = await fetch(`${API_URL}/ads`)
    const data = await res.json()
    console.log('API: getAds response count:', data.length)
    return data
  },

  async getAd(id) {
    console.log('API: getAd called', { id })
    const res = await fetch(`${API_URL}/ads/${id}`)
    const data = await res.json()
    console.log('API: getAd response', data)
    return data
  },

  async createAd(ad, token) {
    console.log('API: createAd called', ad)
    const res = await fetch(`${API_URL}/ads`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify(ad)
    })
    const data = await res.json()
    console.log('API: createAd response', data)
    return data
  },

  async updateAd(id, ad, token) {
    console.log('API: updateAd called', { id, ad })
    const res = await fetch(`${API_URL}/ads/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify(ad)
    })
    const data = await res.json()
    console.log('API: updateAd response', data)
    return data
  },

  async getMyAds(token) {
    console.log('API: getMyAds called')
    const res = await fetch(`${API_URL}/ads/my`, {
      headers: { 'x-auth-token': token }
    })
    const data = await res.json()
    console.log('API: getMyAds response count:', data.length)
    return data
  },

  // Orders
  async createOrder(order) {
    console.log('=== API: createOrder called ===')
    console.log('URL:', `${API_URL}/orders`)
    console.log('Order data:', order)
    
    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      })
      
      console.log('Response status:', res.status)
      const data = await res.json()
      console.log('Response data:', data)
      return data
    } catch (error) {
      console.error('API: createOrder error:', error)
      throw error
    }
  },

  async getOrders(token) {
    console.log('API: getOrders called')
    const res = await fetch(`${API_URL}/orders`, {
      headers: { 'x-auth-token': token }
    })
    const data = await res.json()
    console.log('API: getOrders response count:', data.length)
    return data
  },

  async updateOrderStatus(id, done, token) {
    console.log('API: updateOrderStatus called', { id, done })
    const res = await fetch(`${API_URL}/orders/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify({ done })
    })
    const data = await res.json()
    console.log('API: updateOrderStatus response', data)
    return data
  }
}