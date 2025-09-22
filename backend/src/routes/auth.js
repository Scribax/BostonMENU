const express = require('express')
const { body } = require('express-validator')
const authController = require('../controllers/authController')
const { authenticateToken } = require('../middleware/auth')

const router = express.Router()

// Validation rules
const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('first_name')
    .notEmpty()
    .withMessage('El nombre es requerido')
    .isLength({ max: 100 })
    .withMessage('El nombre no puede exceder 100 caracteres'),
  body('last_name')
    .notEmpty()
    .withMessage('El apellido es requerido')
    .isLength({ max: 100 })
    .withMessage('El apellido no puede exceder 100 caracteres'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Debe ser un número de teléfono válido')
]

const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('Debe ser un email válido')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida')
]

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('La contraseña actual es requerida'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('La nueva contraseña debe tener al menos 6 caracteres')
]

// Routes
router.post('/register', registerValidation, authController.register)
router.post('/login', loginValidation, authController.login)
router.post('/logout', authenticateToken, authController.logout)
router.get('/me', authenticateToken, authController.getProfile)
router.put('/profile', authenticateToken, authController.updateProfile)
router.put('/change-password', authenticateToken, changePasswordValidation, authController.changePassword)
router.get('/verify-token', authenticateToken, authController.verifyToken)

module.exports = router