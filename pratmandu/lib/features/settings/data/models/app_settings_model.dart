class AppSettingsModel {
  final String siteName;
  final String supportEmail;
  final String supportPhone;
  final double deliveryFee;
  final double freeDeliveryThreshold;
  final double taxPercent;

  const AppSettingsModel({
    required this.siteName,
    required this.supportEmail,
    required this.supportPhone,
    required this.deliveryFee,
    required this.freeDeliveryThreshold,
    required this.taxPercent,
  });

  factory AppSettingsModel.fromJson(Map<String, dynamic> json) {
    return AppSettingsModel(
      siteName: json['siteName'] as String? ?? 'Pratmandu',
      supportEmail: json['supportEmail'] as String? ?? '',
      supportPhone: json['supportPhone'] as String? ?? '',
      deliveryFee: (json['deliveryFee'] as num?)?.toDouble() ?? 0,
      freeDeliveryThreshold: (json['freeDeliveryThreshold'] as num?)?.toDouble() ?? 0,
      taxPercent: (json['taxPercent'] as num?)?.toDouble() ?? 0,
    );
  }
}
