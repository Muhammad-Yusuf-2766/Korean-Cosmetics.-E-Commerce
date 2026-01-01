import mongoose, { Schema, model, type InferSchemaType } from 'mongoose'

export type UserRole = 'customer' | 'admin' | 'manager'

const userSchema = new Schema(
	{
		email: {
			type: String,
			required: true,
			lowercase: true,
			trim: true,
			// email index unique bo'lsa ham, lowercase/trim bilan "duplicate" muammolar kamayadi
		},
		passwordHash: {
			type: String,
			required: true,
			// ⚠️ password hech qachon plain text saqlanmaydi — faqat hash
			select: false,
			// select:false => default querylarda passwordHash qaytmaydi (xavfsizlik)
		},
		role: {
			type: String,
			enum: ['customer', 'admin', 'manager'],
			default: 'customer',
		},
		name: { type: String, required: true, trim: true },
		phone: { type: String },

		status: {
			type: String,
			enum: ['active', 'blocked', 'deleted'],
			default: 'active',
		},

		profile: {
			skinType: {
				type: String,
				enum: ['oily', 'dry', 'combination', 'sensitive'],
			},
			concerns: [{ type: Schema.Types.ObjectId, ref: 'Concern' }],
			birthday: { type: Date },
		},
	},
	{ timestamps: true }
)

// query tezligi uchun. Indexlar bular schemaga berilgan nishon singari. Shu collectionda data ko'p bo'lganda querylar tezlashadi.
userSchema.index({ email: 1 }, { unique: true })
userSchema.index({ role: 1, status: 1 })

export type User = InferSchemaType<typeof userSchema>
export const UserModel = mongoose.models.User || model('User', userSchema)
