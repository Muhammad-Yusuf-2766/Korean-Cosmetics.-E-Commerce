import mongoose from 'mongoose'
import env from './env.js'

export async function connectDB() {
	mongoose.set('strictQuery', true)

	await mongoose.connect(env.mongoUri)

	// Graceful shutdown
	process.on('SIGINT', async () => {
		await mongoose.connection.close()
		process.exit(0)
	})

	console.log('✅ MongoDB connected')
}
