import 'dart:convert';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;

import 'package:pratmandu/core/constants/app_constants.dart';
import 'package:pratmandu/core/error/exceptions.dart';

final apiClientProvider = Provider<ApiClient>((ref) => ApiClient());

/// Thin wrapper around `package:http` that talks to the Pratmandu backend:
/// builds URLs against [AppConstants.baseUrl], attaches the bearer token
/// once [setToken] has been called, and normalizes error responses into
/// [ServerException].
class ApiClient {
  final http.Client _client;
  String? _token;

  ApiClient({http.Client? client}) : _client = client ?? http.Client();

  void setToken(String? token) => _token = token;

  Map<String, String> get _headers => {
        'Content-Type': 'application/json',
        if (_token != null) 'Authorization': 'Bearer $_token',
      };

  Uri _uri(String path, [Map<String, String>? query]) {
    return Uri.parse('${AppConstants.baseUrl}$path')
        .replace(queryParameters: query);
  }

  Future<Map<String, dynamic>> get(String path, {Map<String, String>? query}) {
    return _send(() => _client.get(_uri(path, query), headers: _headers));
  }

  Future<Map<String, dynamic>> post(String path, {Object? body}) {
    return _send(() => _client.post(
          _uri(path),
          headers: _headers,
          body: jsonEncode(body ?? {}),
        ));
  }

  Future<Map<String, dynamic>> put(String path, {Object? body}) {
    return _send(() => _client.put(
          _uri(path),
          headers: _headers,
          body: jsonEncode(body ?? {}),
        ));
  }

  Future<Map<String, dynamic>> patch(String path, {Object? body}) {
    return _send(() => _client.patch(
          _uri(path),
          headers: _headers,
          body: jsonEncode(body ?? {}),
        ));
  }

  Future<Map<String, dynamic>> delete(String path, {Object? body}) {
    return _send(() => _client.delete(
          _uri(path),
          headers: _headers,
          body: body == null ? null : jsonEncode(body),
        ));
  }

  Future<Map<String, dynamic>> _send(
    Future<http.Response> Function() request,
  ) async {
    late final http.Response response;
    try {
      response = await request().timeout(const Duration(seconds: 15));
    } catch (_) {
      throw ServerException(
        message: 'Could not reach the server. Check your connection.',
      );
    }

    final Map<String, dynamic> decoded = response.body.isEmpty
        ? <String, dynamic>{}
        : jsonDecode(response.body) as Map<String, dynamic>;

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return decoded;
    }

    throw ServerException(
      message: decoded['message'] as String? ?? 'Something went wrong',
      statusCode: response.statusCode,
    );
  }
}
