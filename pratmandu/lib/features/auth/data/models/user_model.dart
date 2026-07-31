class UserModel {
  final String id;
  final String fullname;
  final String email;
  final String role;
  final String phone;
  final String address;
  final String token;

  const UserModel({
    required this.id,
    required this.fullname,
    required this.email,
    required this.role,
    this.phone = '',
    this.address = '',
    required this.token,
  });

  factory UserModel.fromJson(Map<String, dynamic> json, {String token = ''}) {
    return UserModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      fullname: json['fullname'] as String? ?? '',
      email: json['email'] as String? ?? '',
      role: json['role'] as String? ?? 'user',
      phone: json['phone'] as String? ?? '',
      address: json['address'] as String? ?? '',
      token: token,
    );
  }

  UserModel copyWith({String? fullname, String? phone, String? address}) {
    return UserModel(
      id: id,
      fullname: fullname ?? this.fullname,
      email: email,
      role: role,
      phone: phone ?? this.phone,
      address: address ?? this.address,
      token: token,
    );
  }
}
