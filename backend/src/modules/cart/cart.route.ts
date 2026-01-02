import { Router } from 'express'
import { optionalAuth } from '../../middlewares/auth.middleware.js'
import * as controller from './cart.controller.js'

/**
 * @openapi
 * tags:
 *   - name: Cart
 *     description: Guest/User cart
 */

/**
 * @openapi
 * /api/cart:
 *   get:
 *     tags: [Cart]
 *     summary: Get or create cart (guest or user)
 *     description: If Authorization header exists it uses user cart, otherwise guest cart (cookie guestId)
 *     responses:
 *       200:
 *         description: OK
 */

/**
 * @openapi
 * /api/cart/items:
 *   post:
 *     tags: [Cart]
 *     summary: Add item to cart
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId, variantId, qty]
 *             properties:
 *               productId: { type: string }
 *               variantId: { type: string }
 *               qty: { type: integer, example: 2 }
 *     responses:
 *       201:
 *         description: Created
 *       409:
 *         description: Out of stock / Not enough stock
 */

export const cartRouter = Router()

// optionalAuth => token bo'lsa user cart, bo'lmasa guest cart
cartRouter.use(optionalAuth)

cartRouter.get('/', controller.getCart)
cartRouter.post('/items', controller.addItem)
cartRouter.patch('/items/:itemId', controller.updateQty)
cartRouter.delete('/items/:itemId', controller.removeItem)
cartRouter.delete('/', controller.clear)
