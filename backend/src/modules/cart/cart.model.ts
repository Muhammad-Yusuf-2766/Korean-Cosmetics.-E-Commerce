import mongoose, { Schema, model, type InferSchemaType } from 'mongoose'

const cartItemSchema = new Schema(
	{
		productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
		variantId: { type: Schema.Types.ObjectId, required: true },

		qty: { type: Number, required: true, min: 1 },

		// ✅ narx o‘zgarib ketsa ham cartda o‘sha paytdagi narx turadi
		unitPriceSnapshot: { type: Number, required: true },

		// UX uchun kichik snapshot (frontend har safar product query qilmasin)
		productNameSnapshot: { type: String, required: true },
		variantLabelSnapshot: { type: String, required: true },
		imageUrlSnapshot: { type: String },

		addedAt: { type: Date, default: Date.now },
	},
	{ _id: true }
)

const cartSchema = new Schema(
	{
		// login bo'lsa userId ishlatiladi
		userId: { type: Schema.Types.ObjectId, ref: 'User' },

		// guest bo'lsa cookie'dagi guestId ishlatiladi
		guestId: { type: String },

		items: [cartItemSchema],
	},
	{ timestamps: true }
)

// ✅ 1 user = 1 cart (sparse: userId yo'q bo'lgan doclarda unique buzilmaydi)
cartSchema.index({ userId: 1 }, { unique: true, sparse: true })
cartSchema.index({ guestId: 1 }, { unique: true, sparse: true })

export type Cart = InferSchemaType<typeof cartSchema>
export const CartModel = mongoose.models.Cart || model('Cart', cartSchema)
