import app from './app.js'
import { connectDB } from './config/db.js'
import env from './config/env.js'

async function bootstrap() {
	await connectDB()

	app.listen(env.port, () => {
		console.log(`🚀 Server running on http://localhost:${env.port}`)
	})
}

bootstrap().catch(e => {
	console.error('❌ Failed to start server', e)
	process.exit(1)
})
