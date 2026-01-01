import crypto from 'crypto'
import type { Response } from 'express'
import type { AuthRequest } from '../../middlewares/auth.middleware.js'
import { asyncHandler } from '../../utils/asyncHandler.js'
import { addItemSchema, updateQtySchema } from './cart.schema.js'
import * as service from './cart.service.js'

// cookie nomi (frontend ham shuni ishlatadi)
const GUEST_COOKIE = 'guestId'

// GuestId cookie yaratish (token bo'lmasa)
function getOwner(req: AuthRequest, res: Response) {
	// 1) Login user bo'lsa: user cart
	if (req.user?.userId) {
		return { kind: 'user' as const, userId: req.user.userId }
	}

	// 2) Guest bo'lsa: cookie'dan olamiz
	let guestId = req.cookies?.[GUEST_COOKIE] as string | undefined

	if (!guestId) {
		guestId = crypto.randomUUID() // Node built-in
		// httpOnly => JS o‘qiy olmaydi (xavfsizroq)
		res.cookie(GUEST_COOKIE, guestId, {
			httpOnly: true,
			sameSite: 'lax',
			// production bo'lsa secure:true qilib qo'yasan (https)
			secure: process.env.NODE_ENV === 'production',
			maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
		})
	}

	return { kind: 'guest' as const, guestId }
}

export const getCart = asyncHandler(async (req: AuthRequest, res: Response) => {
	const owner = getOwner(req, res)
	const cart = await service.getOrCreateCart(owner)
	res.json({ success: true, cart })
})

export const addItem = asyncHandler(async (req: AuthRequest, res: Response) => {
	const owner = getOwner(req, res)
	const data = addItemSchema.parse(req.body)
	const cart = await service.addItem(owner, data)
	res.status(201).json({ success: true, cart })
})

export const updateQty = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const owner = getOwner(req, res)
		const data = updateQtySchema.parse(req.body)
		if(req.params.itemId===undefined){
			throw new Error("Item ID is required");
		}
		const itemId=req.params.itemId;
		const cart = await service.updateItemQty(owner, itemId, data.qty)
		res.json({ success: true, cart })
	}
)

export const removeItem = asyncHandler(
	async (req: AuthRequest, res: Response) => {
		const owner = getOwner(req, res)
		if(req.params.itemId===undefined){
			throw new Error("Item ID is required");
		}
		const itemId=req.params.itemId;
		const cart = await service.removeItem(owner, itemId)
		res.json({ success: true, cart })
	}
)

export const clear = asyncHandler(async (req: AuthRequest, res: Response) => {
	const owner = getOwner(req, res)
	const cart = await service.clearCart(owner)
	res.json({ success: true, cart })
})
