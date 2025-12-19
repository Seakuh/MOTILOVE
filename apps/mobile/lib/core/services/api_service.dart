import 'package:dio/dio.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/categories.dart';
import '../models/user.dart';
import '../models/message.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;

  late final Dio _dio;
  final _storage = const FlutterSecureStorage();

  ApiService._internal() {
    _dio = Dio(BaseOptions(
      baseUrl: dotenv.env['API_BASE_URL'] ?? 'http://localhost:3000',
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: 'auth_token');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
    ));
  }

  Future<Map<String, dynamic>> createAnonymous() async {
    final response = await _dio.post('/auth/anonymous');
    await _storage.write(key: 'auth_token', value: response.data['token']);
    await _storage.write(key: 'user_id', value: response.data['userId']);
    return response.data;
  }

  Future<void> claimUsername(String username) async {
    await _dio.post('/auth/username', data: {'username': username});
  }

  Future<User> getMe() async {
    final response = await _dio.get('/me');
    return User.fromJson(response.data);
  }

  Future<User> updateProfile({String? displayName, String? bio}) async {
    final response = await _dio.patch('/me/profile', data: {
      if (displayName != null) 'displayName': displayName,
      if (bio != null) 'bio': bio,
    });
    return User.fromJson(response.data);
  }

  Future<User> updateStatus(String statusText) async {
    final response = await _dio.patch('/me/status', data: {'statusText': statusText});
    return User.fromJson(response.data);
  }

  Future<User> updateRandomOpt(bool optIn) async {
    final response = await _dio.patch('/me/random-opt', data: {'optIn': optIn});
    return User.fromJson(response.data);
  }

  Future<String> uploadAvatar(String filePath) async {
    final formData = FormData.fromMap({
      'avatar': await MultipartFile.fromFile(filePath),
    });
    final response = await _dio.post('/me/avatar', data: formData);
    return response.data['avatarUrl'];
  }

  Future<List<User>> searchUsers(String query) async {
    final response = await _dio.get('/users/search', queryParameters: {'query': query});
    return (response.data as List).map((json) => User.fromJson(json)).toList();
  }

  Future<User?> getRandomUser() async {
    final response = await _dio.get('/users/random');
    if (response.data is Map && response.data.containsKey('message')) return null;
    return User.fromJson(response.data);
  }

  Future<Map<String, dynamic>> sendMessage({
    required String toUserId,
    required String text,
    required MessageCategory category,
  }) async {
    final response = await _dio.post('/messages', data: {
      'toUserId': toUserId,
      'text': text,
      'category': category.name,
    });
    return response.data;
  }

  Future<List<Message>> getInbox({MessageCategory? category}) async {
    final response = await _dio.get('/messages/inbox',
      queryParameters: category != null ? {'category': category.name} : null);
    return (response.data as List).map((json) => Message.fromJson(json)).toList();
  }

  Future<Message> getMessageById(String id) async {
    final response = await _dio.get('/messages/$id');
    return Message.fromJson(response.data);
  }

  Future<void> registerDevice(String fcmToken, String platform) async {
    await _dio.post('/devices/token', data: {
      'fcmToken': fcmToken,
      'platform': platform,
    });
  }
}
