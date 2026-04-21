<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" sm="8" lg="6">
        <h1 class="text--secondary mb-3 mt-3">Orders</h1>
        
        <div v-if="loading" class="text-center pa-5">
          <v-progress-circular indeterminate color="primary"></v-progress-circular>
          <p class="mt-3">Loading orders...</p>
        </div>
        
        <v-list v-else subheader two-line flat>
          <v-list-item 
            v-for="order in orders" 
            :key="order._id || order.id"
          >
            <template v-slot:prepend>
              <v-list-item-action>
                <v-checkbox
                  :input-value="order.done"
                  color="primary"
                  @change="markDone(order)"
                ></v-checkbox>
              </v-list-item-action>
            </template>
            
            <v-list-item-title>{{ order.name }}</v-list-item-title>
            <v-list-item-subtitle>{{ order.phone }}</v-list-item-subtitle>
            
            <template v-slot:append>
              <v-list-item-action>
                <v-btn class="primary" :to="'/ad/' + order.adId">Open</v-btn>
              </v-list-item-action>
            </template>
          </v-list-item>
        </v-list>
        
        <v-alert v-if="!loading && orders.length === 0" type="info" class="mt-4">
          У вас пока нет заказов
        </v-alert>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'OrdersView',
  data() {
    return {
      loading: false
    }
  },
  computed: {
    orders() {
      return this.$store.getters.orders
    }
  },
  methods: {
    async markDone(order) {
      const newStatus = !order.done
      console.log('Изменяем статус заказа:', order._id, 'на', newStatus)
      
      try {
        await this.$store.dispatch('updateOrder', {
          id: order._id || order.id,
          done: newStatus
        })
        order.done = newStatus
        console.log('Статус обновлен')
      } catch (error) {
        console.error('Ошибка обновления статуса:', error)
      }
    },
    
    async loadOrders() {
      this.loading = true
      console.log('Загружаем заказы...')
      try {
        await this.$store.dispatch('fetchOrders')
        console.log('Заказы загружены:', this.orders)
      } catch (error) {
        console.error('Ошибка загрузки заказов:', error)
      } finally {
        this.loading = false
      }
    }
  },
  async created() {
    await this.loadOrders()
  }
}
</script>