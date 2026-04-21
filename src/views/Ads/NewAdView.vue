<template>
  <v-container>
    <v-row>
      <v-col cols="8" offset="2">
        <h1 class="text--secondary mb-3 mt-3">Create Ad</h1>
        
        <v-form v-model="valid" ref="form" validation>
          <v-text-field
            name="title"
            label="Ad Title"
            type="text"
            v-model="title"
            :rules="[ v => !!v || 'Title is required']"
          >
          </v-text-field>
          
          <v-textarea
            name="description"
            label="Ad Description"
            type="text"
            v-model="description"
            :rules="[ v => !!v || 'Description is required']"
            class="mb-3"
          ></v-textarea>
          
          <!-- Загрузка изображения -->
          <v-file-input
            label="Upload Image"
            accept="image/*"
            @change="handleImageUpload"
            :loading="imageUploading"
            :rules="[ v => !!v || 'Image is required']"
            prepend-icon="mdi-camera"
          ></v-file-input>
        </v-form>
        
        <!-- Превью картинки -->
        <v-layout row v-if="imagePreview">
          <v-flex xs12>
            <v-subheader>Preview:</v-subheader>
            <v-img
              :src="imagePreview"
              height="200px"
              contain
              class="mt-2"
            ></v-img>
          </v-flex>
        </v-layout>
        
        <!-- Блок с переключателем Promo -->
        <v-layout row>
          <v-flex xs12>
            <v-switch
              v-model="promo"
              label="Ad to Promo?"
            ></v-switch>
          </v-flex>
        </v-layout>
        
        <!-- Кнопка создания -->
        <v-layout row>
          <v-flex xs12>
            <v-spacer></v-spacer>
            <v-btn
              color="success"
              @click="createAd"
              :loading="loading"
              :disabled="!valid || loading || !imageUrl"
            >
              Create Ad
            </v-btn>
          </v-flex>
        </v-layout>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'NewAdView',
  data() {
    return {
      valid: false,
      title: "",
      description: "",
      promo: false,
      imageFile: null,
      imagePreview: null,
      imageUrl: null,
      imageUploading: false
    }
  },
  computed: {
    loading() {
      return this.$store.getters.loading
    }
  },
  methods: {
    async handleImageUpload(event) {
      const file = event.target.files[0]
      if (!file) return
      
      this.imageFile = file
      this.imagePreview = URL.createObjectURL(file)
      
      // Загружаем на сервер
      this.imageUploading = true
      const formData = new FormData()
      formData.append('image', file)
      
      try {
        const response = await fetch('http://localhost:3000/api/upload', {
          method: 'POST',
          body: formData
        })
        const data = await response.json()
        this.imageUrl = data.url
        console.log('Image uploaded:', this.imageUrl)
      } catch (error) {
        console.error('Upload error:', error)
        this.$store.dispatch('setError', 'Ошибка загрузки изображения')
      } finally {
        this.imageUploading = false
      }
    },
    
    createAd() {
      if (this.$refs.form.validate() && this.imageUrl) {
        const ad = {
          title: this.title,
          desc: this.description,
          promo: this.promo,
          src: this.imageUrl
        }
        this.$store.dispatch("createAd", ad)
          .then(() => {
            this.$router.push("/list")
          })
          .catch((err) => {
            console.log(err)
          })
      }
    }
  }
}
</script>