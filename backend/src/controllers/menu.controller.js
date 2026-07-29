import * as MenuItemModule from "../models/MenuItem.js";

const MenuItem = MenuItemModule.default || MenuItemModule.MenuItem;

export async function listMenuItems(req, res) {
  try {
    const { restaurantId } = req.query;
    const filter = restaurantId ? { restaurantId } : {};
    const items = await MenuItem.find(filter).sort({ createdAt: -1 });
    return res.json({ menuItems: items });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load menu items" });
  }
}

export async function getMenuItem(req, res) {
  try {
    const { id } = req.params;
    const item = await MenuItem.findById(id);
    if (!item) return res.status(404).json({ message: "Menu item not found" });
    return res.json({ menuItem: item });
  } catch (err) {
    return res.status(400).json({ message: "Invalid menu item id" });
  }
}

export async function createMenuItem(req, res) {
  try {
    const { restaurantId, name, category, price, image, isAvailable } = req.body;

    if (!restaurantId || !name || !category || price === undefined) {
      return res.status(400).json({ message: "restaurantId, name, category, price required" });
    }

    const created = await MenuItem.create({
      restaurantId,
      name: String(name).trim(),
      category: String(category).trim(),
      price: Number(price),
      image: image ? String(image).trim() : "",
      isAvailable: isAvailable === undefined ? true : Boolean(isAvailable),
    });

    return res.status(201).json({ menuItem: created });
  } catch (err) {
    return res.status(500).json({ message: "Create menu item failed" });
  }
}

export async function updateMenuItem(req, res) {
  try {
    const { id } = req.params;
    const { name, category, price, image, isAvailable, restaurantId } = req.body;

    const item = await MenuItem.findById(id);
    if (!item) return res.status(404).json({ message: "Menu item not found" });

    if (name !== undefined) item.name = String(name).trim();
    if (category !== undefined) item.category = String(category).trim();
    if (price !== undefined) item.price = Number(price);
    if (image !== undefined) item.image = String(image).trim();
    if (isAvailable !== undefined) item.isAvailable = Boolean(isAvailable);
    if (restaurantId !== undefined) item.restaurantId = restaurantId;

    await item.save();

    return res.json({ menuItem: item });
  } catch (err) {
    return res.status(400).json({ message: "Update menu item failed" });
  }
}

export async function deleteMenuItem(req, res) {
  try {
    const { id } = req.params;
    const item = await MenuItem.findById(id);
    if (!item) return res.status(404).json({ message: "Menu item not found" });

    await item.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(400).json({ message: "Delete menu item failed" });
  }
}
