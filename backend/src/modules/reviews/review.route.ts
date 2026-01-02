import { Router } from 'express'
import { requireAuth } from '../../middlewares/auth.middleware.js'
import { requireRole } from '../../middlewares/role.middleware.js'
import * as controller from './review.controller.js'

/**
 * @openapi
 * tags:
 *   - name: Reviews
 *     description: Product reviews
 */

/**
 * @openapi
 * /api/reviews/product/{productId}:
 *   get:
 *     tags: [Reviews]
 *     summary: List product reviews (public)
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: OK
 */

export const reviewRouter = Router()

/**
 * Public: product reviews
 */
reviewRouter.get('/product/:productId', controller.listByProduct)

/**
 * Auth required: create/delete
 */
reviewRouter.post('/', requireAuth, controller.create)
reviewRouter.delete('/:id', requireAuth, controller.remove)

/**
 * Admin moderation: hide/unhide
 */
reviewRouter.patch(
	'/:id/hide',
	requireAuth,
	requireRole(['admin', 'manager']),
	controller.hide
)
