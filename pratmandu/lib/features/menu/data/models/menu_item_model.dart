class MenuItemModel {
  final String id;
  final String restaurantId;
  final String name;
  final String category;
  final double price;
  final String image;
  final bool isAvailable;

  const MenuItemModel({
    required this.id,
    required this.restaurantId,
    required this.name,
    required this.category,
    required this.price,
    required this.image,
    required this.isAvailable,
  });

  factory MenuItemModel.fromJson(Map<String, dynamic> json) {
    return MenuItemModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      restaurantId: (json['restaurantId'] ?? '').toString(),
      name: json['name'] as String? ?? '',
      category: json['category'] as String? ?? '',
      price: (json['price'] as num?)?.toDouble() ?? 0,
      image: json['image'] as String? ?? '',
      isAvailable: json['isAvailable'] as bool? ?? true,
    );
  }
}
