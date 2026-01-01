import { Router } from 'express'
import { requireAuth } from '../../middlewares/auth.middleware.js'
import { requireRole } from '../../middlewares/role.middleware.js'

import * as brandController from './brand/brand.controller.js'
import * as categoryController from './category/category.controller.js'
import * as productController from './product/product.controller.js'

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
