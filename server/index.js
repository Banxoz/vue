const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const storage = require('./storage')

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Раздача статических файлов (изображений)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Настройка multer для загрузки файлов
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, 'uploads')
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }
      cb(null, uploadDir)
    },
    filename: (req, file, cb) => {
      const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9)
      const ext = path.extname(file.originalname)
      cb(null, uniqueName + ext)
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp']
    if (allowed.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Только изображения разрешены'))
    }
  }
})

// Загрузка изображений
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Файл не загружен' })
    }
    const imageUrl = `http://localhost:3000/uploads/${req.file.filename}`
    res.json({ url: imageUrl })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ message: 'Ошибка загрузки изображения' })
  }
})

// Показать статистику при запуске
console.log('📊 Статистика хранилища:', storage.getStats())

// Маршруты Auth
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const existing = storage.findUser({ email })
    if (existing) {
      return res.status(400).json({ message: 'Пользователь уже существует' })
    }
    
    const hashedPassword = await bcrypt.hash(password, 10)
    
    const user = storage.createUser({
      email,
      password: hashedPassword
    })
    
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'secret_key')
    res.json({ token, user: { id: user._id, email: user.email } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка сервера' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    const user = storage.findUser({ email })
    if (!user) {
      return res.status(400).json({ message: 'Неверный email или пароль' })
    }
    
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Неверный email или пароль' })
    }
    
    const token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'secret_key')
    res.json({ token, user: { id: user._id, email: user.email } })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Ошибка сервера' })
  }
})

// Ads
app.get('/api/ads', async (req, res) => {
  try {
    const ads = storage.getAds()
    res.json(ads)
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' })
  }
})

app.get('/api/ads/my', async (req, res) => {
  try {
    const token = req.header('x-auth-token')
    if (!token) return res.json([])
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
    const ads = storage.getAdsByUser(decoded.id)
    res.json(ads)
  } catch (err) {
    res.json([])
  }
})

app.get('/api/ads/:id', async (req, res) => {
  try {
    const ad = storage.findAd(req.params.id)
    if (!ad) return res.status(404).json({ message: 'Объявление не найдено' })
    res.json(ad)
  } catch (err) {
    res.status(500).json({ message: 'Ошибка сервера' })
  }
})

app.post('/api/ads', async (req, res) => {
  try {
    const token = req.header('x-auth-token')
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
    
    const ad = storage.createAd({
      title: req.body.title,
      desc: req.body.desc,
      promo: req.body.promo || false,
      src: req.body.src,
      userId: decoded.id
    })
    res.json(ad)
  } catch (err) {
    res.status(500).json({ message: 'Ошибка создания объявления' })
  }
})

app.put('/api/ads/:id', async (req, res) => {
  try {
    const token = req.header('x-auth-token')
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
    
    const ad = storage.findAd(req.params.id)
    if (!ad) return res.status(404).json({ message: 'Объявление не найдено' })
    
    if (ad.userId !== decoded.id) {
      return res.status(403).json({ message: 'Нет прав' })
    }
    
    const updated = storage.updateAd(req.params.id, {
      title: req.body.title,
      desc: req.body.desc
    })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ message: 'Ошибка обновления' })
  }
})

// Orders
app.get('/api/orders', async (req, res) => {
  try {
    const token = req.header('x-auth-token')
    if (!token) return res.json([])
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
    const orders = storage.getOrdersByUser(decoded.id)
    res.json(orders)
  } catch (err) {
    res.json([])
  }
})

app.post('/api/orders', async (req, res) => {
  try {
    const order = storage.createOrder({
      name: req.body.name,
      phone: req.body.phone,
      adId: req.body.adId,
      userId: req.body.userId
    })
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: 'Ошибка создания заказа' })
  }
})

app.put('/api/orders/:id', async (req, res) => {
  try {
    const updated = storage.updateOrder(req.params.id, { done: req.body.done })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ message: 'Ошибка обновления' })
  }
})

// Тестовый маршрут
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working with file storage!' })
})

// Статистика
app.get('/api/stats', (req, res) => {
  res.json(storage.getStats())
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📡 Test: http://localhost:${PORT}/api/test`)
  console.log(`📊 Stats: http://localhost:${PORT}/api/stats`)
  console.log(`💾 Data stored in: server/data/`)
  console.log(`🖼️ Uploads: http://localhost:${PORT}/uploads`)
})