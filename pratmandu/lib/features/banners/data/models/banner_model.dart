class BannerModel {
  final String id;
  final String title;
  final String subtitle;
  final String image;
  final String ctaText;
  final String ctaLink;

  const BannerModel({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.image,
    required this.ctaText,
    required this.ctaLink,
  });

  factory BannerModel.fromJson(Map<String, dynamic> json) {
    return BannerModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      title: json['title'] as String? ?? '',
      subtitle: json['subtitle'] as String? ?? '',
      image: json['image'] as String? ?? '',
      ctaText: json['ctaText'] as String? ?? '',
      ctaLink: json['ctaLink'] as String? ?? '',
    );
  }
}
