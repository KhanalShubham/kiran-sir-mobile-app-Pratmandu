class CouponValidationModel {
  final String code;
  final String type;
  final double value;
  final double discount;

  const CouponValidationModel({
    required this.code,
    required this.type,
    required this.value,
    required this.discount,
  });

  factory CouponValidationModel.fromJson(Map<String, dynamic> json) {
    return CouponValidationModel(
      code: json['code'] as String? ?? '',
      type: json['type'] as String? ?? 'flat',
      value: (json['value'] as num?)?.toDouble() ?? 0,
      discount: (json['discount'] as num?)?.toDouble() ?? 0,
    );
  }
}
