const express = require('express')
const jwt = require('jsonwebtoken')

module.exports = (adsTable) => {
  const router = express.Router()

  // Получить все объявления
  router.get('/', async (req, res) => {
    try {
      const allAds = await adsTable.all().execute()
      res.json(allAds)
    } catch (err) {
      res.status(500).json({ message: 'Ошибка сервера' })
    }
  })

  // Получить объявления пользователя
  router.get('/my', async (req, res) => {
    try {
      const token = req.header('x-auth-token')
      if (!token) return res.json([])
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
      const userAds = await adsTable.find({ userId: decoded.id }).execute()
      res.json(userAds)
    } catch (err) {
      res.json([])
    }
  })

  // Получить одно объявление
  router.get('/:id', async (req, res) => {
    try {
      const ad = await adsTable.findById(req.params.id)
      if (!ad) return res.status(404).json({ message: 'Объявление не найдено' })
      res.json(ad)
    } catch (err) {
      res.status(500).json({ message: 'Ошибка сервера' })
    }
  })

  // Создать объявление
  router.post('/', async (req, res) => {
    try {
      const token = req.header('x-auth-token')
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
      
      const ad = await adsTable.insert({
        title: req.body.title,
        desc: req.body.desc,
        promo: req.body.promo || false,
        src: req.body.src,
        userId: decoded.id,
        createdAt: new Date()
      })
      res.json(ad)
    } catch (err) {
      res.status(500).json({ message: 'Ошибка создания объявления' })
    }
  })

  // Обновить объявление
  router.put('/:id', async (req, res) => {
    try {
      const token = req.header('x-auth-token')
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
      
      const ad = await adsTable.findById(req.params.id)
      if (!ad) return res.status(404).json({ message: 'Объявление не найдено' })
      
      if (ad.userId !== decoded.id) {
        return res.status(403).json({ message: 'Нет прав' })
      }
      
      await adsTable.update(req.params.id, {
        title: req.body.title,
        desc: req.body.desc
      })
      
      const updated = await adsTable.findById(req.params.id)
      res.json(updated)
    } catch (err) {
      res.status(500).json({ message: 'Ошибка обновления' })
    }
  })

  return router
}