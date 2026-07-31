class ReviewModel {
  final String id;
  final String userId;
  final String userFullname;
  final int rating;
  final String comment;
  final DateTime? createdAt;

  const ReviewModel({
    required this.id,
    required this.userId,
    required this.userFullname,
    required this.rating,
    required this.comment,
    required this.createdAt,
  });

  factory ReviewModel.fromJson(Map<String, dynamic> json) {
    final user = json['userId'];
    final isPopulated = user is Map<String, dynamic>;

    return ReviewModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      userId: isPopulated ? (user['_id'] ?? '').toString() : (user ?? '').toString(),
      userFullname: isPopulated ? (user['fullname'] as String? ?? 'User') : 'User',
      rating: (json['rating'] as num?)?.toInt() ?? 0,
      comment: json['comment'] as String? ?? '',
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt'] as String) : null,
    );
  }
}
