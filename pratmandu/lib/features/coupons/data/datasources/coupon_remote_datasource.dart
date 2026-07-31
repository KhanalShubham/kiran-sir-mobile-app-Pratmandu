import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/coupons/data/models/coupon_validation_model.dart';

final couponRemoteDatasourceProvider = Provider<CouponRemoteDatasource>((ref) {
  return CouponRemoteDatasource(ref.read(apiClientProvider));
});

class CouponRemoteDatasource {
  final ApiClient _client;

  CouponRemoteDatasource(this._client);

  Future<Either<Failure, CouponValidationModel>> validate({
    required String code,
    required double subtotal,
  }) async {
    try {
      final json = await _client.post(ApiEndpoints.couponsValidate, body: {
        'code': code,
        'subtotal': subtotal,
      });
      return Right(CouponValidationModel.fromJson(json));
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
