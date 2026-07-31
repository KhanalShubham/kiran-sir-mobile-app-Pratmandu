class RestaurantModel {
  final String id;
  final String name;
  final String location;
  final double rating;
  final String coverImage;

  const RestaurantModel({
    required this.id,
    required this.name,
    required this.location,
    required this.rating,
    required this.coverImage,
  });

  factory RestaurantModel.fromJson(Map<String, dynamic> json) {
    return RestaurantModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      name: json['name'] as String? ?? '',
      location: json['location'] as String? ?? '',
      rating: (json['rating'] as num?)?.toDouble() ?? 0,
      coverImage: json['coverImage'] as String? ?? '',
    );
  }
}
