import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/orders/data/datasources/order_remote_datasource.dart';
import 'package:pratmandu/features/orders/data/models/order_model.dart';

final orderRepositoryProvider = Provider<OrderRepository>((ref) {
  return OrderRepository(ref.read(orderRemoteDatasourceProvider));
});

class OrderRepository {
  final OrderRemoteDatasource _datasource;

  OrderRepository(this._datasource);

  Future<Either<Failure, OrderModel>> checkout({
    required List<Map<String, dynamic>> items,
    String? couponCode,
  }) async {
    try {
      return Right(await _datasource.checkout(items: items, couponCode: couponCode));
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  Future<Either<Failure, List<OrderModel>>> myOrders() async {
    try {
      return Right(await _datasource.myOrders());
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
