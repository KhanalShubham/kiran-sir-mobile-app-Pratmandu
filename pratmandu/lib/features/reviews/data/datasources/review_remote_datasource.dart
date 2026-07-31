import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/features/reviews/data/models/review_model.dart';

final reviewRemoteDatasourceProvider = Provider<ReviewRemoteDatasource>((ref) {
  return ReviewRemoteDatasource(ref.read(apiClientProvider));
});

class ReviewRemoteDatasource {
  final ApiClient _client;

  ReviewRemoteDatasource(this._client);

  Future<({List<ReviewModel> reviews, double avgRating, int count})> getByRestaurant(
    String restaurantId,
  ) async {
    final json = await _client.get('${ApiEndpoints.reviews}/restaurant/$restaurantId');
    final list = json['reviews'] as List<dynamic>? ?? [];
    return (
      reviews: list.map((e) => ReviewModel.fromJson(e as Map<String, dynamic>)).toList(),
      avgRating: (json['avgRating'] as num?)?.toDouble() ?? 0,
      count: (json['count'] as num?)?.toInt() ?? 0,
    );
  }

  Future<ReviewModel> submitReview({
    required String restaurantId,
    required int rating,
    String? comment,
  }) async {
    final json = await _client.post(ApiEndpoints.reviews, body: {
      'restaurantId': restaurantId,
      'rating': rating,
      if (comment != null) 'comment': comment,
    });
    return ReviewModel.fromJson(json['review'] as Map<String, dynamic>);
  }
}
