import api from '@/api'

export default {
  state: {
    orders: []
  },
  mutations: {
    setOrders(state, orders) {
      console.log('MUTATION: setOrders', orders)
      state.orders = orders
    },
    addOrder(state, order) {
      console.log('MUTATION: addOrder', order)
      state.orders.push(order)
    },
    updateOrder(state, { id, done }) {
      const order = state.orders.find(o => o._id === id || o.id === id)
      if (order) {
        order.done = done
        console.log('MUTATION: updateOrder', order)
      }
    }
  },
  actions: {
    // Загрузить заказы
    async fetchOrders({ commit, getters }) {
      console.log('ACTION: fetchOrders начат')
      const token = getters.token
      console.log('Токен есть?', !!token)
      
      if (!token) {
        console.log('Нет токена, заказы не загружены')
        return []
      }
      
      try {
        const orders = await api.getOrders(token)
        console.log('Получены заказы от API:', orders)
        commit('setOrders', orders)
        return orders
      } catch (error) {
        console.error('Ошибка загрузки заказов:', error)
        return []
      }
    },

    // Создать заказ
    async createOrder({ commit }, orderData) {
      console.log('ACTION: createOrder начат', orderData)
      
      try {
        const order = await api.createOrder(orderData)
        console.log('Заказ создан:', order)
        commit('addOrder', order)
        return order
      } catch (error) {
        console.error('Ошибка создания заказа:', error)
        throw error
      }
    },
    
    // Обновить статус заказа
    async updateOrder({ commit, getters }, { id, done }) {
      console.log('ACTION: updateOrder начат', { id, done })
      
      try {
        const token = getters.token
        const updated = await api.updateOrderStatus(id, done, token)
        console.log('Статус обновлен:', updated)
        commit('updateOrder', { id, done })
        return updated
      } catch (error) {
        console.error('Ошибка обновления заказа:', error)
        throw error
      }
    }
  },
  getters: {
    orders(state) {
      return state.orders
    },
    token() {
      return localStorage.getItem('token')
    }
  }
}