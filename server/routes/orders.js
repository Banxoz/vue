const express = require('express')
const jwt = require('jsonwebtoken')

module.exports = (ordersTable) => {
  const router = express.Router()

  // Получить заказы продавца
  router.get('/', async (req, res) => {
    try {
      const token = req.header('x-auth-token')
      if (!token) return res.json([])
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key')
      const userOrders = await ordersTable.find({ userId: decoded.id }).execute()
      res.json(userOrders)
    } catch (err) {
      res.json([])
    }
  })

  // Создать заказ
  router.post('/', async (req, res) => {
    try {
      const order = await ordersTable.insert({
        name: req.body.name,
        phone: req.body.phone,
        adId: req.body.adId,
        userId: req.body.userId,
        done: false,
        createdAt: new Date()
      })
      res.json(order)
    } catch (err) {
      res.status(500).json({ message: 'Ошибка создания заказа' })
    }
  })

  // Обновить статус заказа
  router.put('/:id', async (req, res) => {
    try {
      await ordersTable.update(req.params.id, { done: req.body.done })
      const updated = await ordersTable.findById(req.params.id)
      res.json(updated)
    } catch (err) {
      res.status(500).json({ message: 'Ошибка обновления' })
    }
  })

  return router
}