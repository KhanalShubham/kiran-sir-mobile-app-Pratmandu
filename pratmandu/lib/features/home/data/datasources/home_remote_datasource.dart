import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/features/home/data/models/category_model.dart';
import 'package:pratmandu/features/home/data/models/restaurant_model.dart';

final homeRemoteDatasourceProvider = Provider<HomeRemoteDatasource>((ref) {
  return HomeRemoteDatasource(ref.read(apiClientProvider));
});

class HomeRemoteDatasource {
  final ApiClient _client;

  HomeRemoteDatasource(this._client);

  Future<List<CategoryModel>> getCategories() async {
    final json = await _client.get(ApiEndpoints.categories);
    final list = json['categories'] as List<dynamic>? ?? [];
    return list
        .map((e) => CategoryModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<RestaurantModel>> getRestaurants() async {
    final json = await _client.get(ApiEndpoints.restaurants);
    final list = json['restaurants'] as List<dynamic>? ?? [];
    return list
        .map((e) => RestaurantModel.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}
