import 'package:dartz/dartz.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:pratmandu/core/api/api_client.dart';
import 'package:pratmandu/core/api/api_endpoints.dart';
import 'package:pratmandu/core/error/exceptions.dart';
import 'package:pratmandu/core/error/failures.dart';
import 'package:pratmandu/features/settings/data/models/app_settings_model.dart';

final settingsRemoteDatasourceProvider = Provider<SettingsRemoteDatasource>((ref) {
  return SettingsRemoteDatasource(ref.read(apiClientProvider));
});

class SettingsRemoteDatasource {
  final ApiClient _client;

  SettingsRemoteDatasource(this._client);

  Future<Either<Failure, AppSettingsModel>> getSettings() async {
    try {
      final json = await _client.get(ApiEndpoints.settings);
      return Right(AppSettingsModel.fromJson(json['settings'] as Map<String, dynamic>));
    } on ServerException catch (e) {
      return Left(ApiFailure(message: e.message, statusCode: e.statusCode));
    } catch (e) {
      return Left(ApiFailure(message: e.toString()));
    }
  }
}
