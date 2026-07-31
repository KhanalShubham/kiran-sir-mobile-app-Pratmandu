import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/home/data/datasources/home_remote_datasource.dart';
import 'package:pratmandu/features/home/data/models/category_model.dart';
import 'package:pratmandu/features/home/data/models/restaurant_model.dart';
import 'package:pratmandu/features/home/domain/repositories/home_repository.dart';

final homeRepositoryProvider = Provider<IHomeRepository>((ref) {
  return HomeRepository(ref.read(homeRemoteDatasourceProvider));
});

class HomeRepository implements IHomeRepository {
  final HomeRemoteDatasource _datasource;

  HomeRepository(this._datasource);

  @override
  Future<Either<Failure, List<CategoryModel>>> getCategories() async {
    try {
      return Right(await _datasource.getCategories());
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  @override
  Future<Either<Failure, List<RestaurantModel>>> getRestaurants() async {
    try {
      return Right(await _datasource.getRestaurants());
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
