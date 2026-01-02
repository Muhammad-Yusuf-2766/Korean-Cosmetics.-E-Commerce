import { Router } from 'express'
import { requireAuth } from '../../middlewares/auth.middleware.js'
const controller = await import('./order.controller.js')

/**
 * @openapi
 * tags:
 *   - name: Orders
 *     description: Checkout and user orders
 */

/**
 * @openapi
 * /api/orders/checkout:
 *   post:
 *     tags: [Orders]
 *     summary: Checkout (creates pending order, reserves stock, clears cart)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Created
 *       400:
 *         description: Cart is empty
 */

export const orderRouter = Router()

// Checkout flow faqat login user
orderRouter.use(requireAuth)

// POST /api/orders/checkout
orderRouter.post('/checkout', controller.checkout)

// POST /api/orders/:orderId/pay
orderRouter.post('/:orderId/pay', controller.pay)

// POST /api/orders/:orderId/cancel
orderRouter.post('/:orderId/cancel', controller.cancel)

// GET /api/orders/my?page=1&limit=10
orderRouter.get('/my', controller.myOrders)

// GET /api/orders/my/:orderNo
orderRouter.get('/my/:orderNo', controller.myOrderDetail)
