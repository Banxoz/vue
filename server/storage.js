const fs = require('fs')
const path = require('path')

// Путь к файлам данных
const DATA_DIR = path.join(__dirname, 'data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')
const ADS_FILE = path.join(DATA_DIR, 'ads.json')
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json')

// Создаем папку если её нет
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// Загрузка данных из файлов
function loadData(filePath, defaultValue) {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8')
      return JSON.parse(data)
    }
  } catch (error) {
    console.error(`Ошибка загрузки ${filePath}:`, error)
  }
  return defaultValue
}

// Сохранение данных в файлы
function saveData(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
  } catch (error) {
    console.error(`Ошибка сохранения ${filePath}:`, error)
  }
}

// Хранилище данных
let users = loadData(USERS_FILE, [])
let ads = loadData(ADS_FILE, [])
let orders = loadData(ORDERS_FILE, [])

// Автосохранение при изменении
let saveTimeout = null
function autoSave() {
  if (saveTimeout) clearTimeout(saveTimeout)
  saveTimeout = setTimeout(() => {
    saveData(USERS_FILE, users)
    saveData(ADS_FILE, ads)
    saveData(ORDERS_FILE, orders)
    console.log('💾 Данные сохранены в файлы')
  }, 100)
}

// Функции для работы с пользователями
const storage = {
  // Users
  getUsers() {
    return users
  },
  findUser(query) {
    if (typeof query === 'string') {
      return users.find(u => u._id === query)
    }
    return users.find(u => u.email === query.email)
  },
  createUser(userData) {
    const user = {
      _id: Date.now().toString(),
      ...userData,
      createdAt: new Date()
    }
    users.push(user)
    autoSave()
    return user
  },

  // Ads
  getAds() {
    return ads
  },
  getAdsByUser(userId) {
    return ads.filter(ad => ad.userId === userId)
  },
  findAd(id) {
    return ads.find(ad => ad._id === id)
  },
  createAd(adData) {
    const ad = {
      _id: Date.now().toString(),
      ...adData,
      createdAt: new Date()
    }
    ads.push(ad)
    autoSave()
    return ad
  },
  updateAd(id, updates) {
    const index = ads.findIndex(ad => ad._id === id)
    if (index !== -1) {
      ads[index] = { ...ads[index], ...updates }
      autoSave()
      return ads[index]
    }
    return null
  },
  deleteAd(id) {
    const index = ads.findIndex(ad => ad._id === id)
    if (index !== -1) {
      ads.splice(index, 1)
      autoSave()
      return true
    }
    return false
  },

  // Orders
  getOrders() {
    return orders
  },
  getOrdersByUser(userId) {
    return orders.filter(order => order.userId === userId)
  },
  findOrder(id) {
    return orders.find(order => order._id === id)
  },
  createOrder(orderData) {
    const order = {
      _id: Date.now().toString(),
      ...orderData,
      done: false,
      createdAt: new Date()
    }
    orders.push(order)
    autoSave()
    return order
  },
  updateOrder(id, updates) {
    const index = orders.findIndex(order => order._id === id)
    if (index !== -1) {
      orders[index] = { ...orders[index], ...updates }
      autoSave()
      return orders[index]
    }
    return null
  },

  // Инициализация тестовыми данными
  initTestData() {
    if (users.length === 0) {
      // Создаем тестового пользователя
      const testUser = this.createUser({
        email: 'test@test.com',
        password: '$2a$10$...' // будет захеширован при регистрации
      })
      
      // Создаем тестовые объявления
      this.createAd({
        title: "First Ad",
        desc: "This is first test ad",
        promo: true,
        src: "https://picsum.photos/id/20/400/300",
        userId: testUser._id
      })
      
      this.createAd({
        title: "Second Ad",
        desc: "This is second test ad",
        promo: true,
        src: "https://picsum.photos/id/26/400/300",
        userId: testUser._id
      })
      
      console.log('📦 Тестовые данные созданы')
    }
  },

  // Получить статистику
  getStats() {
    return {
      users: users.length,
      ads: ads.length,
      orders: orders.length
    }
  }
}

module.exports = storage