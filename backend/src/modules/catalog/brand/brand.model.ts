import mongoose, { Model, Schema, model, type InferSchemaType } from 'mongoose'

const brandSchema = new Schema(
	{
		name: { type: String, required: true, trim: true, unique: true },
		slug: { type: String, required: true, trim: true },
		description: { type: String },
		logoUrl: { type: String },
		isActive: { type: Boolean, default: true },
	},
	{ timestamps: true }
)

brandSchema.index({ slug: 1 }, { unique: true })

export type Brand = InferSchemaType<typeof brandSchema>
export const BrandModel =
	(mongoose.models.Brand as Model<Brand>) || model<Brand>('Brand', brandSchema)
