import mongoose, { Model, Schema, model, type InferSchemaType } from 'mongoose'

const categorySchema = new Schema(
	{
		name: { type: String, required: true, trim: true },
		slug: { type: String, required: true, trim: true, unique: true },

		// parentId bo'lsa: tree (masalan Skincare -> Cleanser)
		parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },

		// path: rootdan parentgacha bo'lgan idlar (tree querylarni tezlashtiradi)
		path: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
		level: { type: Number, default: 0 },

		isActive: { type: Boolean, default: true },
	},
	{ timestamps: true }
)

categorySchema.index({ slug: 1 }, { unique: true })
categorySchema.index({ parentId: 1 })
categorySchema.index({ path: 1 })

export type Category = InferSchemaType<typeof categorySchema>
export const CategoryModel =
	(mongoose.models.Category as Model<Category>) ||
	model<Category>('Category', categorySchema)
