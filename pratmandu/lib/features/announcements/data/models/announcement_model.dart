class AnnouncementModel {
  final String id;
  final String message;
  final String type;

  const AnnouncementModel({required this.id, required this.message, required this.type});

  factory AnnouncementModel.fromJson(Map<String, dynamic> json) {
    return AnnouncementModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      message: json['message'] as String? ?? '',
      type: json['type'] as String? ?? 'info',
    );
  }
}
