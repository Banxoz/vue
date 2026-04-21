import api from '@/api'

export default {
  state: {
    ads: []
  },
  mutations: {
    createAd(state, payload) {
      state.ads.push(payload)
    },
    loadAds(state, payload) {
      state.ads = payload
    },
    updateAd(state, { title, desc, id }) {
      const ad = state.ads.find(a => {
        return a.id === id || a._id === id
      })
      if (ad) {
        ad.title = title
        ad.desc = desc
      }
    }
  },
  actions: {
    // Загрузить одно объявление
async fetchAd(id) {
  try {
    const ad = await api.getAd(id)
    const formattedAd = {
      ...ad,
      id: ad._id,
      userId: ad.userId?._id || ad.userId
    }
    return formattedAd
  } catch (error) {
    console.error('Ошибка загрузки объявления:', error)
    throw error
  }
},
    // Загрузить все объявления с сервера
    async fetchAds({ commit }) {
      try {
        const ads = await api.getAds()
        // Преобразуем _id из MongoDB в id для совместимости
        const formattedAds = ads.map(ad => ({
          ...ad,
          id: ad._id,
          userId: ad.userId?._id || ad.userId
        }))
        commit('loadAds', formattedAds)
        return formattedAds
      } catch (error) {
        console.error('Ошибка загрузки объявлений:', error)
      }
    },

    // Создать объявление
    async createAd({ commit, getters }, payload) {
      commit('clearError', null, { root: true })
      commit('setLoading', true, { root: true })
      
      try {
        const token = getters.token
        // Отправляем на сервер
        const newAd = await api.createAd(payload, token)
        
        // Форматируем для локального store
        const formattedAd = {
          ...newAd,
          id: newAd._id,
          userId: getters.user?.id
        }
        
        commit('createAd', formattedAd)
        commit('setLoading', false, { root: true })
        return formattedAd
      } catch (error) {
        commit('setLoading', false, { root: true })
        commit('setError', error.message || 'Ошибка создания объявления', { root: true })
        throw error
      }
    },

    // Обновить объявление
    async updateAd({ commit }, { title, desc, id }) {
      commit('clearError', null, { root: true })
      commit('setLoading', true, { root: true })
      
      try {
        const token = this.getters.token
        // Отправляем на сервер
        await api.updateAd(id, { title, desc }, token)
        
        // Обновляем в локальном store
        commit('updateAd', { title, desc, id })
        commit('setLoading', false, { root: true })
      } catch (error) {
        commit('setLoading', false, { root: true })
        commit('setError', error.message || 'Ошибка редактирования объявления', { root: true })
        throw error
      }
    },

    // Загрузить мои объявления
    async fetchMyAds({ commit, getters }) {
      try {
        const token = getters.token
        if (!token) return []
        
        const ads = await api.getMyAds(token)
        const formattedAds = ads.map(ad => ({
          ...ad,
          id: ad._id
        }))
        commit('loadAds', formattedAds)
        return formattedAds
      } catch (error) {
        console.error('Ошибка загрузки моих объявлений:', error)
        return []
      }
    }
  },
  getters: {
    ads(state) {
      return state.ads
    },
    promoAds(state) {
      return state.ads.filter(ad => {
        return ad.promo === true
      })
    },
    myAds(state, getters) {
      if (!getters.user) return []
      return state.ads.filter(ad => {
        return ad.userId == getters.user.id
      })
    },
    adById(state) {
      return id => {
        return state.ads.find(ad => ad.id == id || ad._id == id)
      }
    }
  }
}