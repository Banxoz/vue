<template>
  <v-dialog
    v-model="modal"
    width="400px"
  >
    <template v-slot:activator="{ props }">
      <v-btn
        v-bind="props"
        color="warning"
      >
        Buy
      </v-btn>
    </template>
    
    <v-card class="pa-3">
      <v-row justify="center">
        <v-col cols="12">
          <v-card-title>
            <h1 class="text--primary">Do you want to buy it?</h1>
          </v-card-title>
        </v-col>
      </v-row>

      <v-row justify="center">
        <v-col cols="12">
          <v-card-text>
            <v-text-field
              name="name"
              label="Your name"
              type="text"
              v-model="name"
              :disabled="localLoading"
            >
            </v-text-field>
            <v-text-field
              name="phone"
              label="Your phone"
              type="text"
              v-model="phone"
              :disabled="localLoading"
            >
            </v-text-field>
          </v-card-text>
        </v-col>
      </v-row>

      <v-row justify="center">
        <v-col cols="12">
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn 
              text 
              @click="onClose"
              :disabled="localLoading"
            >
              Close
            </v-btn>
            <v-btn 
              color="success" 
              @click="onSave"
              :disabled="localLoading"
              :loading="localLoading"
            >
              Buy it!
            </v-btn>
          </v-card-actions>
        </v-col>
      </v-row>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  props: ['ad'],
  data() {
    return {
      modal: false,
      name: '',
      phone: '',
      localLoading: false
    }
  },
  methods: {
    onClose() {
      this.name = ""
      this.phone = ""
      this.modal = false
    },
    async onSave() {
      console.log('=== BuyAdModal: onSave вызван ===')
      console.log('Имя:', this.name)
      console.log('Телефон:', this.phone)
      console.log('Объявление:', this.ad)
      
      if (this.name !== '' && this.phone !== '') {
        this.localLoading = true
        
        // Используем _id или id (для совместимости)
        const adId = this.ad._id || this.ad.id
        console.log('adId:', adId)
        
        try {
          console.log('Отправляем dispatch createOrder...')
          await this.$store.dispatch('createOrder', {
            name: this.name,
            phone: this.phone,
            adId: adId,
            userId: this.ad.userId
          })
          console.log('Заказ успешно создан!')
          
          this.name = ""
          this.phone = ""
          this.modal = false
          
        } catch (error) {
          console.error('Ошибка при создании заказа:', error)
        } finally {
          this.localLoading = false
        }
      } else {
        console.log('Поля не заполнены!')
      }
    }
  }
}
</script>