import { Router } from 'express'
import { optionalAuth } from '../../middlewares/auth.middleware.js'
import * as controller from './cart.controller.js'

export const cartRouter = Router()

// optionalAuth => token bo'lsa user cart, bo'lmasa guest cart
cartRouter.use(optionalAuth)

cartRouter.get('/', controller.getCart)
cartRouter.post('/items', controller.addItem)
cartRouter.patch('/items/:itemId', controller.updateQty)
cartRouter.delete('/items/:itemId', controller.removeItem)
cartRouter.delete('/', controller.clear)
