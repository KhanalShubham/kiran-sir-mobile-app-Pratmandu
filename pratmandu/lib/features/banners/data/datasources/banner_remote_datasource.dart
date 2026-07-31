import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/banners/data/models/banner_model.dart';

final bannerRemoteDatasourceProvider = Provider<BannerRemoteDatasource>((ref) {
  return BannerRemoteDatasource(ref.read(apiClientProvider));
});

class BannerRemoteDatasource {
  final ApiClient _client;

  BannerRemoteDatasource(this._client);

  Future<Either<Failure, List<BannerModel>>> getActiveBanners() async {
    try {
      final json = await _client.get(ApiEndpoints.banners);
      final list = json['banners'] as List<dynamic>? ?? [];
      return Right(list.map((e) => BannerModel.fromJson(e as Map<String, dynamic>)).toList());
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
