import path from 'path'
import swaggerJSDoc from 'swagger-jsdoc'
import env from './env.js'

export const swaggerSpec = swaggerJSDoc({
	definition: {
		openapi: '3.0.3',
		info: {
			title: 'K-Beauty E-Commerce API',
			version: '1.0.0',
			description: 'Express + MongoDB modular monolith API documentation',
		},
		servers: [
			{ url: `http://localhost:${env.port}`, description: 'Local dev' },
		],
		components: {
			securitySchemes: {
				bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
			},
			schemas: {
				ErrorResponse: {
					type: 'object',
					properties: {
						success: { type: 'boolean', example: false },
						message: { type: 'string', example: 'Validation error' },
					},
				},
			},
		},
	},

	// ✅ MUHIM: absolute glob (process.cwd() bazada)
	apis: [
		path.join(process.cwd(), 'src/app.ts'),
		path.join(process.cwd(), 'src/modules/**/*.route.ts'),
	],
})
