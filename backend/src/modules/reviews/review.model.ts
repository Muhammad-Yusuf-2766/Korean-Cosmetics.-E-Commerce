import mongoose, { Schema, model, type InferSchemaType } from 'mongoose'

const reviewSchema = new Schema(
	{
		userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
		productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },

		// verified purchase qilish uchun orderId saqlab qo'yamiz
		orderId: { type: Schema.Types.ObjectId, ref: 'Order' },

		rating: { type: Number, required: true, min: 1, max: 5 },
		title: { type: String },
		content: { type: String, required: true },

		images: [{ type: String }],

		isHidden: { type: Boolean, default: false }, // admin moderatsiya
	},
	{ timestamps: true }
)

// 1 user 1 productga 1 review (e-commerce odatiy qoidasi)
reviewSchema.index({ userId: 1, productId: 1 }, { unique: true })

// list tezligi
reviewSchema.index({ productId: 1, createdAt: -1 })

export type Review = InferSchemaType<typeof reviewSchema>
export const ReviewModel =
	(mongoose.models.Review as mongoose.Model<Review>) ||
	model('Review', reviewSchema)
