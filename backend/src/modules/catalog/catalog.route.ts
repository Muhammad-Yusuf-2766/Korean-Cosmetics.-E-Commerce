import { Router } from 'express'
import { requireAuth } from '../../middlewares/auth.middleware.js'
import { requireRole } from '../../middlewares/role.middleware.js'

import * as brandController from './brand/brand.controller.js'
import * as categoryController from './category/category.controller.js'
import * as productController from './product/product.controller.js'

/**
 * @openapi
 * tags:
 *   - name: Catalog
 *     description: Brands, Categories, Products
 */

/**
 * @openapi
 * /api/catalog/products:
 *   get:
 *     tags: [Catalog]
 *     summary: List products (public)
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: brandId
 *         schema: { type: string }
 *       - in: query
 *         name: categoryId
 *         schema: { type: string }
 *       - in: query
 *         name: concernId
 *         schema: { type: string }
 *       - in: query
 *         name: ingredientId
 *         schema: { type: string }
 *       - in: query
 *         name: skinType
 *         schema: { type: string, enum: [oily, dry, combination, sensitive] }
 *       - in: query
 *         name: minPrice
 *         schema: { type: number }
 *       - in: query
 *         name: maxPrice
 *         schema: { type: number }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [new, priceAsc, priceDesc, rating] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 12 }
 *     responses:
 *       200:
 *         description: OK
 */

/**
 * @openapi
 * /api/catalog/products/{slug}:
 *   get:
 *     tags: [Catalog]
 *     summary: Product detail (public)
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: OK
 *       404:
 *         description: Not found
 */

/**
 * @openapi
 * /api/catalog/products:
 *   post:
 *     tags: [Catalog]
 *     summary: Create product (admin/manager)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Created
 *       403:
 *         description: Forbidden
 */

export const catalogRouter = Router()

/**
 * PUBLIC
 */
catalogRouter.get('/brands', brandController.list)
catalogRouter.get('/categories', categoryController.list)

catalogRouter.get('/products', productController.publicList)
catalogRouter.get('/products/:slug', productController.publicDetail)

/**
 * ADMIN (auth + role)
 * admin yoki manager CRUD qila oladi
 */
const adminOnly = [requireAuth, requireRole(['admin', 'manager'])]

catalogRouter.post('/brands', ...adminOnly, brandController.create)
catalogRouter.patch('/brands/:id', ...adminOnly, brandController.update)
catalogRouter.delete('/brands/:id', ...adminOnly, brandController.remove)

catalogRouter.post('/categories', ...adminOnly, categoryController.create)
catalogRouter.patch('/categories/:id', ...adminOnly, categoryController.update)
catalogRouter.delete('/categories/:id', ...adminOnly, categoryController.remove)

catalogRouter.post('/products', ...adminOnly, productController.create)
catalogRouter.patch('/products/:id', ...adminOnly, productController.update)
catalogRouter.delete('/products/:id', ...adminOnly, productController.remove)
