import { Router } from 'express'
import { requireAuth } from '../../../middlewares/auth.middleware.js'
import { requireRole } from '../../../middlewares/role.middleware.js'
import * as controller from './admin.controller.js'

/**
 * @openapi
 * tags:
 *   - name: AdminOrders
 *     description: Admin order management (admin/manager)
 */

/**
 * @openapi
 * /api/admin/orders:
 *   get:
 *     tags: [AdminOrders]
 *     summary: List orders (admin/manager)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, paid, processing, shipped, delivered, cancelled, refunded]
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: OK
 *       403:
 *         description: Forbidden
 */

export const adminOrderRouter = Router()

// admin / manager only
adminOrderRouter.use(requireAuth, requireRole(['admin', 'manager']))

// GET /api/admin/orders?status=paid&page=1&limit=20&q=20260102
adminOrderRouter.get('/', controller.list)

// GET /api/admin/orders/:orderId
adminOrderRouter.get('/:orderId', controller.detail)

// PATCH /api/admin/orders/:orderId/status
adminOrderRouter.patch('/:orderId/status', controller.updateStatus)

// PATCH /api/admin/orders/:orderId/shipment
adminOrderRouter.patch('/:orderId/shipment', controller.updateShipment)
