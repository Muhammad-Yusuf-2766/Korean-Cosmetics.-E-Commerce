import mongoose, { Model, Schema, model, type InferSchemaType } from 'mongoose'

const addressSchema = new Schema(
	{
		userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

		label: { type: String }, // "Home"
		receiverName: { type: String, required: true },
		phone: { type: String, required: true },

		country: { type: String, required: true }, // KR
		city: { type: String, required: true },
		state: { type: String },
		zipcode: { type: String, required: true },

		address1: { type: String, required: true },
		address2: { type: String },

		isDefault: { type: Boolean, default: false },
	},
	{ timestamps: true }
)

addressSchema.index({ userId: 1, isDefault: -1 })

export type Address = InferSchemaType<typeof addressSchema>
export const AddressModel =
	(mongoose.models.Address as Model<Address>) ||
	model<Address>('Address', addressSchema)
