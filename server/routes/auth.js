const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

module.exports = (usersTable) => {
  const router = express.Router()

  // Регистрация
  router.post('/register', async (req, res) => {
    try {
      const { email, password } = req.body
      
      const existing = await usersTable.findOne({ email })
      if (existing) {
        return res.status(400).json({ message: 'Пользователь уже существует' })
      }
      
      const hashedPassword = await bcrypt.hash(password, 10)
      
      const user = await usersTable.insert({
        email,
        password: hashedPassword,
        createdAt: new Date()
      })
      
      // ✅ Добавляем email в токен
      const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET || 'secret_key'
      )
      res.json({ token, user: { id: user._id, email: user.email } })
    } catch (err) {
      res.status(500).json({ message: 'Ошибка сервера' })
    }
  })

  // Логин
  router.post('/login', async (req, res) => {
    try {
      const { email, password } = req.body
      
      const user = await usersTable.findOne({ email })
      if (!user) {
        return res.status(400).json({ message: 'Неверный email или пароль' })
      }
      
      const isMatch = await bcrypt.compare(password, user.password)
      if (!isMatch) {
        return res.status(400).json({ message: 'Неверный email или пароль' })
      }
      
      // ✅ Добавляем email в токен
      const token = jwt.sign(
        { id: user._id, email: user.email },
        process.env.JWT_SECRET || 'secret_key'
      )
      res.json({ token, user: { id: user._id, email: user.email } })
    } catch (err) {
      res.status(500).json({ message: 'Ошибка сервера' })
    }
  })

  return router
}