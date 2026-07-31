import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/menu/data/datasources/menu_remote_datasource.dart';
import 'package:pratmandu/features/menu/data/models/menu_item_model.dart';

final menuRepositoryProvider = Provider<MenuRepository>((ref) {
  return MenuRepository(ref.read(menuRemoteDatasourceProvider));
});

class MenuRepository {
  final MenuRemoteDatasource _datasource;

  MenuRepository(this._datasource);

  Future<Either<Failure, List<MenuItemModel>>> getMenuItems({
    required String restaurantId,
  }) async {
    try {
      return Right(await _datasource.getMenuItems(restaurantId: restaurantId));
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
