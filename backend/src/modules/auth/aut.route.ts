import { Router } from 'express'
import { requireAuth } from '../../middlewares/auth.middleware.js'
import * as controller from './auth.controller.js'
export const authRouter = Router()

/**
 * @openapi
 * tags:
 *   - name: Auth
 *     description: Authentication endpoints
 */

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, name]
 *             properties:
 *               email: { type: string, example: "test@example.com" }
 *               password: { type: string, example: "password123" }
 *               name: { type: string, example: "Test User" }
 *               phone: { type: string, example: "01012345678" }
 *     responses:
 *       201:
 *         description: Created
 *       409:
 *         description: Email already in use
 */

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: "test@example.com" }
 *               password: { type: string, example: "password123" }
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Invalid email or password
 */

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OK
 *       401:
 *         description: Unauthorized
 */

// POST /api/auth/register
authRouter.post('/register', controller.register)

// POST /api/auth/login
authRouter.post('/login', controller.login)
authRouter.get('/me', requireAuth, controller.me)
