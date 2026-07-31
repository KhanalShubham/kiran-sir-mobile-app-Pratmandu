class OrderItemModel {
  final String menuItemId;
  final String name;
  final int qty;
  final double priceSnapshot;

  const OrderItemModel({
    required this.menuItemId,
    required this.name,
    required this.qty,
    required this.priceSnapshot,
  });

  factory OrderItemModel.fromJson(Map<String, dynamic> json) {
    final menuItem = json['menuItemId'];
    final isPopulated = menuItem is Map<String, dynamic>;

    return OrderItemModel(
      menuItemId: isPopulated
          ? (menuItem['_id'] ?? '').toString()
          : (menuItem ?? '').toString(),
      name: isPopulated ? (menuItem['name'] as String? ?? '') : '',
      qty: (json['qty'] as num?)?.toInt() ?? 1,
      priceSnapshot: (json['priceSnapshot'] as num?)?.toDouble() ?? 0,
    );
  }
}

class OrderModel {
  final String id;
  final List<OrderItemModel> items;
  final double subtotal;
  final String? couponCode;
  final double discount;
  final double deliveryFee;
  final double taxAmount;
  final double total;
  final String status;
  final DateTime? createdAt;

  const OrderModel({
    required this.id,
    required this.items,
    required this.subtotal,
    required this.couponCode,
    required this.discount,
    required this.deliveryFee,
    required this.taxAmount,
    required this.total,
    required this.status,
    required this.createdAt,
  });

  factory OrderModel.fromJson(Map<String, dynamic> json) {
    final itemsList = json['items'] as List<dynamic>? ?? [];
    return OrderModel(
      id: (json['id'] ?? json['_id'] ?? '').toString(),
      items: itemsList
          .map((e) => OrderItemModel.fromJson(e as Map<String, dynamic>))
          .toList(),
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0,
      couponCode: json['couponCode'] as String?,
      discount: (json['discount'] as num?)?.toDouble() ?? 0,
      deliveryFee: (json['deliveryFee'] as num?)?.toDouble() ?? 0,
      taxAmount: (json['taxAmount'] as num?)?.toDouble() ?? 0,
      total: (json['total'] as num?)?.toDouble() ?? 0,
      status: json['status'] as String? ?? 'pending',
      createdAt: json['createdAt'] != null ? DateTime.tryParse(json['createdAt'] as String) : null,
    );
  }
}
