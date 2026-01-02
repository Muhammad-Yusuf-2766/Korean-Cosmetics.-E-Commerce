import mongoose, { Schema, model, type InferSchemaType } from 'mongoose'

const orderItemSchema = new Schema(
	{
		productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
		variantId: { type: Schema.Types.ObjectId, required: true },

		// snapshotlar (product o'zgarsa ham order tarix bo'lib qoladi)
		productNameSnapshot: { type: String, required: true },
		variantLabelSnapshot: { type: String, required: true },
		skuSnapshot: { type: String, required: true },
		imageUrlSnapshot: { type: String },
		unitPriceSnapshot: { type: Number, required: true },
		qty: { type: Number, required: true, min: 1 },
		lineTotal: { type: Number, required: true },
	},
	{ _id: true }
)

const paymentSchema = new Schema(
	{
		provider: {
			type: String,
			enum: ['mock', 'stripe', 'kakao', 'naverpay'],
			default: 'mock',
		},
		status: {
			type: String,
			enum: ['pending', 'paid', 'failed', 'refunded'],
			default: 'pending',
		},
		amount: { type: Number, required: true },
		transactionId: { type: String },
		paidAt: { type: Date },
		raw: { type: Schema.Types.Mixed },
	},
	{ _id: false }
)

const shipmentSchema = new Schema(
	{
		methodName: { type: String, default: 'standard' },
		fee: { type: Number, default: 0 },
		carrier: { type: String },
		trackingNo: { type: String },
		status: {
			type: String,
			enum: ['ready', 'shipped', 'delivered', 'returned'],
			default: 'ready',
		},
		shippedAt: { type: Date },
		deliveredAt: { type: Date },
	},
	{ _id: false }
)

const addressSnapshotSchema = new Schema(
	{
		receiverName: { type: String, required: true },
		phone: { type: String, required: true },
		country: { type: String, required: true },
		city: { type: String, required: true },
		state: { type: String },
		zipcode: { type: String, required: true },
		address1: { type: String, required: true },
		address2: { type: String },
	},
	{ _id: false }
)

const orderSchema = new Schema(
	{
		orderNo: { type: String, required: true, unique: true },

		userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

		status: {
			type: String,
			enum: [
				'pending',
				'paid',
				'processing',
				'shipped',
				'delivered',
				'cancelled',
				'refunded',
			],
			default: 'pending',
		},

		currency: { type: String, enum: ['KRW', 'USD'], default: 'KRW' },

		items: { type: [orderItemSchema], default: [] },

		pricing: {
			subtotal: { type: Number, required: true },
			discountTotal: { type: Number, default: 0 },
			shippingFee: { type: Number, default: 0 },
			taxTotal: { type: Number, default: 0 },
			grandTotal: { type: Number, required: true },
		},

		coupon: {
			couponId: { type: Schema.Types.ObjectId },
			code: { type: String },
			discountAmount: { type: Number },
		},

		payment: { type: paymentSchema, required: true },
		shipment: { type: shipmentSchema, required: true },
		addressSnapshot: { type: addressSnapshotSchema, required: true },

		note: { type: String },
	},
	{ timestamps: true }
)

orderSchema.index({ userId: 1, createdAt: -1 })
orderSchema.index({ status: 1, createdAt: -1 })

export type Order = InferSchemaType<typeof orderSchema>
export const OrderModel =
	(mongoose.models.Order as mongoose.Model<Order>) ||
	model('Order', orderSchema)
