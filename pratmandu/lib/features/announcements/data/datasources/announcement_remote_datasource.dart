import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/announcements/data/models/announcement_model.dart';

final announcementRemoteDatasourceProvider = Provider<AnnouncementRemoteDatasource>((ref) {
  return AnnouncementRemoteDatasource(ref.read(apiClientProvider));
});

class AnnouncementRemoteDatasource {
  final ApiClient _client;

  AnnouncementRemoteDatasource(this._client);

  Future<Either<Failure, List<AnnouncementModel>>> getActiveAnnouncements() async {
    try {
      final json = await _client.get(ApiEndpoints.announcements);
      final list = json['announcements'] as List<dynamic>? ?? [];
      return Right(list.map((e) => AnnouncementModel.fromJson(e as Map<String, dynamic>)).toList());
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
