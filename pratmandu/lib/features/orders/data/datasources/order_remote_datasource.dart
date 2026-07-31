import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/features/orders/data/models/order_model.dart';

final orderRemoteDatasourceProvider = Provider<OrderRemoteDatasource>((ref) {
  return OrderRemoteDatasource(ref.read(apiClientProvider));
});

class OrderRemoteDatasource {
  final ApiClient _client;

  OrderRemoteDatasource(this._client);

  Future<OrderModel> checkout({
    required List<Map<String, dynamic>> items,
    String? couponCode,
  }) async {
    final json = await _client.post(ApiEndpoints.ordersCheckout, body: {
      'items': items,
      if (couponCode != null && couponCode.isNotEmpty) 'couponCode': couponCode,
    });
    return OrderModel.fromJson(json['order'] as Map<String, dynamic>);
  }

  Future<List<OrderModel>> myOrders() async {
    final json = await _client.get(ApiEndpoints.ordersMine);
    final list = json['orders'] as List<dynamic>? ?? [];
    return list.map((e) => OrderModel.fromJson(e as Map<String, dynamic>)).toList();
  }
}
