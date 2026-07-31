import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/reviews/data/datasources/review_remote_datasource.dart';
import 'package:pratmandu/features/reviews/data/models/review_model.dart';

final reviewRepositoryProvider = Provider<ReviewRepository>((ref) {
  return ReviewRepository(ref.read(reviewRemoteDatasourceProvider));
});

class ReviewRepository {
  final ReviewRemoteDatasource _datasource;

  ReviewRepository(this._datasource);

  Future<Either<Failure, ({List<ReviewModel> reviews, double avgRating, int count})>> getByRestaurant(
    String restaurantId,
  ) async {
    try {
      return Right(await _datasource.getByRestaurant(restaurantId));
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }

  Future<Either<Failure, ReviewModel>> submitReview({
    required String restaurantId,
    required int rating,
    String? comment,
  }) async {
    try {
      return Right(await _datasource.submitReview(
        restaurantId: restaurantId,
        rating: rating,
        comment: comment,
      ));
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
