import { CategoryModel } from './category.model.js'

export async function createCategory(input: {
	name: string
	slug: string
	parentId?: string | null | undefined
	isActive?: boolean | undefined
}) {
	let level = 0
	let path: any[] = []

	// parent bo'lsa: parentning path+parentId orqali tree meta hosil qilamiz
	if (input.parentId) {
		const parent = await CategoryModel.findById(input.parentId).lean()
		if (!parent) {
			const err: any = new Error('Parent category not found')
			err.statusCode = 404
			throw err
		}
		level = (parent.level ?? 0) + 1
		path = [...(parent.path ?? []), parent._id]
	}

	return CategoryModel.create({
		name: input.name,
		slug: input.slug,
		parentId: input.parentId ?? null,
		level,
		path,
		isActive: input.isActive ?? true,
	})
}

export async function listCategories() {
	return CategoryModel.find({}).sort({ level: 1, name: 1 }).lean()
}

export async function updateCategory(id: string, input: any) {
	// ⚠️ oddiy update (parent o'zgarsa: path/level qayta hisoblash kerak)
	// Hozircha MVP: parentId update qilmaymiz (yoki qilsa, keyin yozamiz)
	if (input.parentId !== undefined) {
		const err: any = new Error('parentId update is not supported yet')
		err.statusCode = 400
		throw err
	}

	const doc = await CategoryModel.findByIdAndUpdate(id, input, { new: true })
	if (!doc) {
		const err: any = new Error('Category not found')
		err.statusCode = 404
		throw err
	}
	return doc
}

export async function deleteCategory(id: string) {
	// Tree bo'lgani uchun: ichida child bor-yo'qligini tekshirish yaxshi
	const child = await CategoryModel.findOne({ parentId: id }).lean()
	if (child) {
		const err: any = new Error('Cannot delete category with children')
		err.statusCode = 409
		throw err
	}

	const doc = await CategoryModel.findByIdAndDelete(id)
	if (!doc) {
		const err: any = new Error('Category not found')
		err.statusCode = 404
		throw err
	}
	return true
}
