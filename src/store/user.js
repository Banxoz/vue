import api from '@/api'

class User {
  constructor(id, email, password) {
    this.id = id
    this.email = email
    this.password = password
  }
}

export default {
  state: {
    user: null
  },
  mutations: {
    setUser(state, payload) {
      console.log('setUser called with:', payload)
      state.user = payload
    }
  },
  actions: {
    async registerUser({ commit }, { email, password }) {
      commit('clearError', null, { root: true })
      commit('setLoading', true, { root: true })
      
      try {
        const data = await api.register(email, password)
        
        if (data.token) {
          localStorage.setItem('token', data.token)
          const user = new User(data.user.id, data.user.email, password)
          commit('setUser', user)
          commit('setLoading', false, { root: true })
          return data
        } else {
          throw new Error(data.message || 'Ошибка регистрации')
        }
      } catch (error) {
        commit('setLoading', false, { root: true })
        commit('setError', error.message || 'Ошибка регистрации', { root: true })
        throw error
      }
    },
    
    async loginUser({ commit }, { email, password }) {
      commit('clearError', null, { root: true })
      commit('setLoading', true, { root: true })
      
      try {
        const data = await api.login(email, password)
        
        if (data.token) {
          localStorage.setItem('token', data.token)
          const user = new User(data.user.id, data.user.email, password)
          commit('setUser', user)
          commit('setLoading', false, { root: true })
          return data
        } else {
          throw new Error(data.message || 'Ошибка логина или пароля')
        }
      } catch (error) {
        commit('setLoading', false, { root: true })
        commit('setError', error.message || 'Ошибка логина или пароля', { root: true })
        throw error
      }
    },
    
    logoutUser({ commit }) {
      localStorage.removeItem('token')
      commit('setUser', null)
    },
    
    // ✅ ГЛАВНОЕ: Восстанавливаем пользователя при загрузке приложения
    checkAuth({ commit }) {
      const token = localStorage.getItem('token')
      console.log('checkAuth - token exists:', !!token)
      
      if (!token) {
        console.log('No token found')
        return false
      }
      
      // Пробуем декодировать токен, чтобы получить данные пользователя
      try {
        // Разбираем токен (jwt декодирование без проверки)
        const base64Url = token.split('.')[1]
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
        const payload = JSON.parse(atob(base64))
        
        console.log('Token payload:', payload)
        
        const user = new User(payload.id, '', '')
        commit('setUser', user)
        
        return true
      } catch (error) {
        console.error('Error parsing token:', error)
        localStorage.removeItem('token')
        return false
      }
    }
  },
  getters: {
    user(state) {
      return state.user
    },
    isUserLoggedIn(state) {
      return state.user !== null
    },
    token() {
      return localStorage.getItem('token')
    }
  }
}