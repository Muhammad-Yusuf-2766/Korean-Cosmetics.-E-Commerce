import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import pinoHttp from 'pino-http'
import env from './config/env.js'
import { errorMiddleware } from './middlewares/error.middleware.js'
import { notFound } from './middlewares/notfound.middleware.js'
import { authRouter } from './modules/auth/aut.route.js'
import { cartRouter } from './modules/cart/cart.route.js'
import { catalogRouter } from './modules/catalog/catalog.route.js'

// routes (hozircha health + keyin module routes)
const app = express()
const logger = pinoHttp()

// app.use(logger)
// app.use(helmet())
app.use(cors({ origin: env.corsOrigin, credentials: true }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())

app.use(
	rateLimit({
		windowMs: 60 * 1000,
		max: 200,
		standardHeaders: true,
		legacyHeaders: false,
	})
)

app.get('/health', (_req, res) => {
	res.json({ ok: true, env: env.nodeEnv })
})

// TODO: module routers ulash: /api/auth, /api/products, ...
// app.use('/api/auth', authRouter);

app.use('/api/auth', authRouter)
app.use('/api/catalog', catalogRouter)
app.use('/api/cart', cartRouter)

app.use(notFound)
app.use(errorMiddleware)

export default app
