import 'package:flutter/material.dart';
import '../../core/services/api_service.dart';
import '../../core/models/user.dart';
import '../../core/constants/categories.dart';
import '../../core/theme/app_spacing.dart';

class SendScreen extends StatefulWidget {
  const SendScreen({super.key});

  @override
  State<SendScreen> createState() => _SendScreenState();
}

class _SendScreenState extends State<SendScreen> {
  final _searchController = TextEditingController();
  final _messageController = TextEditingController();
  List<User> _searchResults = [];
  User? _selectedUser;
  MessageCategory _selectedCategory = MessageCategory.love;
  bool _isLoading = false;

  Future<void> _search(String query) async {
    if (query.isEmpty) {
      setState(() => _searchResults = []);
      return;
    }
    try {
      final results = await ApiService().searchUsers(query);
      setState(() => _searchResults = results);
    } catch (e) {
      // Handle error
    }
  }

  Future<void> _sendMessage() async {
    if (_selectedUser == null || _messageController.text.trim().isEmpty) return;

    setState(() => _isLoading = true);
    try {
      final result = await ApiService().sendMessage(
        toUserId: _selectedUser!.id,
        text: _messageController.text,
        category: _selectedCategory,
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Sent! +${result['xpAwarded']} XP ✨')),
        );
        _messageController.clear();
        setState(() => _selectedUser = null);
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
      appBar: AppBar(title: const Text('Send')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppSpacing.lg),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextField(
              controller: _searchController,
              decoration: const InputDecoration(
                labelText: 'Search by username',
                prefixIcon: Icon(Icons.search),
              ),
              onChanged: _search,
            ),
            if (_searchResults.isNotEmpty) ...[
              const SizedBox(height: AppSpacing.md),
              ...List.generate(_searchResults.length, (i) {
                final user = _searchResults[i];
                return ListTile(
                  title: Text(user.username ?? 'Unknown'),
                  subtitle: user.statusText != null ? Text(user.statusText!) : null,
                  onTap: () {
                    setState(() {
                      _selectedUser = user;
                      _searchResults = [];
                      _searchController.clear();
                    });
                  },
                );
              }),
            ],
            if (_selectedUser != null) ...[
              const SizedBox(height: AppSpacing.lg),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('To: ${_selectedUser!.username}',
                          style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: AppSpacing.lg),
                      const Text('Category'),
                      const SizedBox(height: AppSpacing.sm),
                      Wrap(
                        spacing: AppSpacing.sm,
                        children: categoryConfigs.values.map((config) {
                          final isSelected = config.key == _selectedCategory;
                          return ChoiceChip(
                            label: Text('${config.emoji} ${config.label}'),
                            selected: isSelected,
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
                        child: _isLoading
                            ? const CircularProgressIndicator()
                            : const Text('Send'),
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
