import * as CategoryModule from "../models/Category.js";

const Category = CategoryModule.default || CategoryModule.Category;

export async function listCategories(req, res) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.json({ categories });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load categories" });
  }
}

export async function createCategory(req, res) {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "name required" });
    }

    const exists = await Category.findOne({ name: name.trim() });
    if (exists) return res.status(409).json({ message: "Category already exists" });

    const created = await Category.create({ name: name.trim() });
    return res.status(201).json({ category: created });
  } catch (err) {
    return res.status(500).json({ message: "Create category failed" });
  }
}

export async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const category = await Category.findById(id);
    if (!category) return res.status(404).json({ message: "Category not found" });

    if (name !== undefined) category.name = String(name).trim();
    await category.save();

    return res.json({ category });
  } catch (err) {
    return res.status(400).json({ message: "Update category failed" });
  }
}

export async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);
    if (!category) return res.status(404).json({ message: "Category not found" });

    await category.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ message: "Delete category failed" });
  }
}
