<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <v-card class="mt-5" v-if="ad">
          <v-img
            height="400px"
            :src="ad.src"
            cover
          ></v-img>
          <v-card-text>
            <h1 class="text--primary mb-3">{{ ad.title }}</h1>
            <p>{{ ad.desc }}</p>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            
            <!-- Отладочная информация -->
            <div class="caption mr-2">
              <span v-if="!isOwner" class="red--text">
                Debug: ad.userId={{ ad.userId }}, currentUserId={{ currentUserId }}
              </span>
            </div>
            
            <!-- Кнопка Edit -->
            <modal-dialog :ad="ad" v-if="isOwner"></modal-dialog>
            <buy-ad-modal :ad="ad"></buy-ad-modal>
          </v-card-actions>
        </v-card>
        
        <div v-else class="text-center pa-5">
          <v-progress-circular indeterminate color="primary"></v-progress-circular>
          <p class="mt-3">Loading...</p>
        </div>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import EditAdModal from './EditAdModal.vue'

export default {
  props: ['id'],
  components: {
    'modal-dialog': EditAdModal
  },
  data() {
    return {
      ad: null
    }
  },
  computed: {
    currentUserId() {
      const user = this.$store.getters.user
      return user ? user.id : null
    },
    isOwner() {
      if (!this.ad) return false
      if (!this.currentUserId) return false
      
      // Сравниваем как строки
      const result = String(this.ad.userId) === String(this.currentUserId)
      console.log('isOwner check:', {
        adUserId: this.ad.userId,
        currentUserId: this.currentUserId,
        result: result
      })
      return result
    }
  },
  async created() {
    console.log('AdView created, id:', this.id)
    
    // Загружаем все объявления если их нет
    if (this.$store.getters.ads.length === 0) {
      await this.$store.dispatch('fetchAds')
    }
    
    // Получаем объявление из store
    this.ad = this.$store.getters.adById(this.id)
    console.log('Found ad:', this.ad)
    
    if (!this.ad) {
      // Если не нашли, пробуем загрузить с сервера
      try {
        this.ad = await this.$store.dispatch('fetchAd', this.id)
        console.log('Loaded ad from server:', this.ad)
      } catch (error) {
        console.error('Error loading ad:', error)
      }
    }
  }
}
</script>