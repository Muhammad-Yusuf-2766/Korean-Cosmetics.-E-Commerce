import mongoose, { Model, Schema, model, type InferSchemaType } from 'mongoose'

const productImageSchema = new Schema(
	{
		url: { type: String, required: true },
		alt: { type: String },
		sortOrder: { type: Number, default: 0 },
	},
	{ _id: true }
)

const productVariantSchema = new Schema(
	{
		sku: { type: String, required: true },
		optionLabel: { type: String, required: true }, // "50ml"
		sizeValue: { type: Number },
		sizeUnit: { type: String, enum: ['ml', 'g', 'pcs'] },
		price: { type: Number, required: true },
		compareAtPrice: { type: Number },
		stockQty: { type: Number, default: 0 },
		reservedQty: { type: Number, default: 0 },
		isActive: { type: Boolean, default: true },
	},
	{ _id: true }
)

const productIngredientSchema = new Schema(
	{
		ingredientId: {
			type: Schema.Types.ObjectId,
			ref: 'Ingredient',
			required: true,
		},
		isKey: { type: Boolean, default: false },
		note: { type: String }, // "2%"
	},
	{ _id: false } // ingredient mappingda alohida _id shart emas
)

const productConcernSchema = new Schema(
	{
		concernId: { type: Schema.Types.ObjectId, ref: 'Concern', required: true },
		strength: { type: Number, enum: [1, 2, 3], default: 2 },
	},
	{ _id: false }
)

const productSchema = new Schema(
	{
		name: { type: String, required: true, trim: true },
		slug: { type: String, required: true, trim: true, unique: true },

		brandId: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
		categoryId: {
			type: Schema.Types.ObjectId,
			ref: 'Category',
			required: true,
		},

		shortDescription: { type: String },
		description: { type: String },
		howToUse: { type: String },

		tags: [{ type: String }],

		images: [productImageSchema],
		variants: [productVariantSchema],

		// Embedded mapping (A usul)
		ingredients: [productIngredientSchema],
		concerns: [productConcernSchema],
		suitableSkinTypes: [
			{ type: String, enum: ['oily', 'dry', 'combination', 'sensitive'] },
		],

		status: {
			type: String,
			enum: ['active', 'draft', 'archived'],
			default: 'draft',
		},

		// review agregatsiya qiymatlari (har safar reviews query qilmaslik uchun)
		ratingAvg: { type: Number, default: 0 },
		reviewCount: { type: Number, default: 0 },
	},
	{ timestamps: true }
)

productSchema.index({ slug: 1 }, { unique: true })
productSchema.index({ brandId: 1, categoryId: 1, status: 1 })
productSchema.index({ 'variants.price': 1 })
productSchema.index({ 'ingredients.ingredientId': 1 })
productSchema.index({ 'concerns.concernId': 1 })
productSchema.index({ suitableSkinTypes: 1 })

// SKU unique qilish: multikey unique index (variant sku)
productSchema.index({ 'variants.sku': 1 }, { unique: true })

export type Product = InferSchemaType<typeof productSchema>
export const ProductModel =
	(mongoose.models.Product as Model<Product>) ||
	model<Product>('Product', productSchema)
