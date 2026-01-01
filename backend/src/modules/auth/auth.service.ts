import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import env from '../../config/env.js'
import { UserModel } from '../users/user.model.js'

const SALT_ROUNDS = 10

// JWT payload ichiga minimal ma'lumot qo'yamiz (PII qo'ymaslik yaxshi)
function signAccessToken(payload: { userId: string; role: string }) {
	// Access token qisqa umrli bo'lishi kerak
	return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: '30m' })
}

export async function register(input: {
	email: string
	password: string
	name: string
	phone?: string | undefined
}) {
	const email = input.email.toLowerCase()

	// 1) Email bor-yo‘qligini tekshiramiz
	const exists = await UserModel.findOne({ email }).lean()
	if (exists) {
		const err: any = new Error('Email already in use')
		err.statusCode = 409
		throw err
	}

	// 2) Passwordni hash qilamiz
	const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS)

	// 3) User yaratamiz
	const user = await UserModel.create({
		email,
		passwordHash,
		name: input.name,
		phone: input.phone,
		role: 'customer',
		status: 'active',
	})

	// 4) Token beramiz (frontend shu bilan login bo'lib turadi)
	const accessToken = signAccessToken({
		userId: user._id.toString(),
		role: user.role,
	})

	// User return: passwordHash qaytmasin
	return {
		user: {
			id: user._id.toString(),
			email: user.email,
			name: user.name,
			role: user.role,
			status: user.status,
		},
		accessToken,
	}
}

export async function login(input: { email: string; password: string }) {
	const email = input.email.toLowerCase()

	// select('+passwordHash') => select:false bo‘lgan fieldni maxsus olib kelish
	const user = await UserModel.findOne({ email }).select('+passwordHash')
	if (!user) {
		const err: any = new Error('Invalid email or password')
		err.statusCode = 401
		throw err
	}

	if (user.status !== 'active') {
		const err: any = new Error('User is not active')
		err.statusCode = 403
		throw err
	}

	const ok = await bcrypt.compare(input.password, user.passwordHash)
	if (!ok) {
		const err: any = new Error('Invalid email or password')
		err.statusCode = 401
		throw err
	}

	const accessToken = signAccessToken({
		userId: user._id.toString(),
		role: user.role,
	})

	return {
		user: {
			id: user._id.toString(),
			email: user.email,
			name: user.name,
			role: user.role,
			status: user.status,
		},
		accessToken,
	}
}
