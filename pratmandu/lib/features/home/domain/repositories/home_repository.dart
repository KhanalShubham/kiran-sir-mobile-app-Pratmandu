import 'package:dartz/dartz.dart';

import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/home/data/models/category_model.dart';
import 'package:pratmandu/features/home/data/models/restaurant_model.dart';

abstract interface class IHomeRepository {
  Future<Either<Failure, List<CategoryModel>>> getCategories();
  Future<Either<Failure, List<RestaurantModel>>> getRestaurants();
}
