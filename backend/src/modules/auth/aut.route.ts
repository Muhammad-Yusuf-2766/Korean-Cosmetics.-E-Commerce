import { Router } from 'express'
import { requireAuth } from '../../middlewares/auth.middleware.js'
import * as controller from './auth.controller.js'
export const authRouter = Router()

// POST /api/auth/register
authRouter.post('/register', controller.register)

// POST /api/auth/login
authRouter.post('/login', controller.login)
authRouter.get('/me', requireAuth, controller.me)
