import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/features/menu/data/models/menu_item_model.dart';

final menuRemoteDatasourceProvider = Provider<MenuRemoteDatasource>((ref) {
  return MenuRemoteDatasource(ref.read(apiClientProvider));
});

class MenuRemoteDatasource {
  final ApiClient _client;

  MenuRemoteDatasource(this._client);

  Future<List<MenuItemModel>> getMenuItems({required String restaurantId}) async {
    final json = await _client.get(
      ApiEndpoints.menu,
      query: {'restaurantId': restaurantId},
    );
    final list = json['menuItems'] as List<dynamic>? ?? [];
    return list
        .map((e) => MenuItemModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
