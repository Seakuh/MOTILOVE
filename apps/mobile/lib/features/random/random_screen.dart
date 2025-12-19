import 'package:flutter/material.dart';
import '../../core/services/api_service.dart';
import '../../core/models/user.dart';
import '../../core/constants/categories.dart';
import '../../core/theme/app_spacing.dart';

class RandomScreen extends StatefulWidget {
  const RandomScreen({super.key});

  @override
  State<RandomScreen> createState() => _RandomScreenState();
}

class _RandomScreenState extends State<RandomScreen> {
  final _messageController = TextEditingController();
  User? _randomUser;
  MessageCategory _selectedCategory = MessageCategory.motivation;
  bool _isLoading = false;

  Future<void> _findRandom() async {
    setState(() => _isLoading = true);
    try {
      final user = await ApiService().getRandomUser();
      setState(() {
        _randomUser = user;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  Future<void> _sendMessage() async {
    if (_randomUser == null || _messageController.text.trim().isEmpty) return;

    setState(() => _isLoading = true);
    try {
      final result = await ApiService().sendMessage(
        toUserId: _randomUser!.id,
        text: _messageController.text,
        category: _selectedCategory,
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Sent! +${result['xpAwarded']} XP ✨')),
        );
        _messageController.clear();
        setState(() => _randomUser = null);
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Random')),
      body: Padding(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          children: [
            const Text('Find someone who could use a boost 💌'),
            const SizedBox(height: AppSpacing.xl),
            ElevatedButton(
              onPressed: _isLoading ? null : _findRandom,
              child: _isLoading
                  ? const CircularProgressIndicator()
                  : const Text('Find someone random'),
            ),
            if (_randomUser != null) ...[
              const SizedBox(height: AppSpacing.xl),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.lg),
                  child: Column(
                    children: [
                      Text(_randomUser!.username ?? 'Anonymous',
                          style: Theme.of(context).textTheme.titleLarge),
                      if (_randomUser!.statusText != null) ...[
                        const SizedBox(height: AppSpacing.sm),
                        Text(_randomUser!.statusText!,
                            style: Theme.of(context).textTheme.bodyMedium),
                      ],
                      const SizedBox(height: AppSpacing.lg),
                      Wrap(
                        spacing: AppSpacing.sm,
                        children: categoryConfigs.values.map((config) {
                          return ChoiceChip(
                            label: Text('${config.emoji} ${config.label}'),
                            selected: config.key == _selectedCategory,
                            onSelected: (_) => setState(() => _selectedCategory = config.key),
                            selectedColor: config.color.withOpacity(0.2),
                            side: BorderSide(color: config.color, width: 1.5),
                          );
                        }).toList(),
                      ),
                      const SizedBox(height: AppSpacing.lg),
                      TextField(
                        controller: _messageController,
                        maxLines: 4,
                        decoration: const InputDecoration(
                          labelText: 'Your message',
                          hintText: 'You got this!',
                        ),
                      ),
                      const SizedBox(height: AppSpacing.lg),
                      ElevatedButton(
                        onPressed: _isLoading ? null : _sendMessage,
                        child: const Text('Send'),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
