import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/services/api_service.dart';
import '../../core/models/user.dart';
import '../../core/constants/streaks.dart';
import '../../core/theme/app_spacing.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  User? _user;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    setState(() => _isLoading = true);
    try {
      final user = await ApiService().getMe();
      setState(() {
        _user = user;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _pickAndUploadAvatar() async {
    final picker = ImagePicker();
    final image = await picker.pickImage(source: ImageSource.gallery);
    if (image == null) return;

    try {
      await ApiService().uploadAvatar(image.path);
      _loadProfile();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Avatar updated!')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return const Scaffold(body: Center(child: CircularProgressIndicator()));
    }

    if (_user == null) {
      return const Scaffold(body: Center(child: Text('Error loading profile')));
    }

    final streakTier = getStreakTier(_user!.streakCount);

    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          children: [
            GestureDetector(
              onTap: _pickAndUploadAvatar,
              child: CircleAvatar(
                radius: 50,
                backgroundImage: _user!.avatarUrl != null
                    ? NetworkImage(_user!.avatarUrl!)
                    : null,
                child: _user!.avatarUrl == null
                    ? const Icon(Icons.person, size: 50)
                    : null,
              ),
            ),
            const SizedBox(height: AppSpacing.md),
            Text(_user!.username ?? 'Set username',
                style: Theme.of(context).textTheme.titleLarge),
            Text('ID: ${_user!.id}',
                style: Theme.of(context).textTheme.bodySmall),
            const SizedBox(height: AppSpacing.xl),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    Column(
                      children: [
                        Text('✨ ${_user!.xpTotal}',
                            style: Theme.of(context).textTheme.titleLarge),
                        const Text('XP'),
                      ],
                    ),
                    Column(
                      children: [
                        Text(
                          streakTier != null
                              ? '${streakTier.emoji} ${_user!.streakCount}'
                              : '🔥 0',
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                        Text(streakTier?.label ?? 'No streak'),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: AppSpacing.lg),
            ListTile(
              leading: const Icon(Icons.shuffle),
              title: const Text('Random messages'),
              trailing: Switch(
                value: _user!.randomOptIn,
                onChanged: (value) async {
                  await ApiService().updateRandomOpt(value);
                  _loadProfile();
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
