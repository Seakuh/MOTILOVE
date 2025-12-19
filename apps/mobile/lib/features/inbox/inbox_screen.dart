import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/services/api_service.dart';
import '../../core/models/message.dart';
import '../../core/constants/categories.dart';
import '../../core/theme/app_spacing.dart';

class InboxScreen extends StatefulWidget {
  const InboxScreen({super.key});

  @override
  State<InboxScreen> createState() => _InboxScreenState();
}

class _InboxScreenState extends State<InboxScreen> {
  List<Message> _messages = [];
  bool _isLoading = true;
  MessageCategory? _filterCategory;

  @override
  void initState() {
    super.initState();
    _loadMessages();
  }

  Future<void> _loadMessages() async {
    setState(() => _isLoading = true);
    try {
      final messages = await ApiService().getInbox(category: _filterCategory);
      setState(() {
        _messages = messages;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Inbox'),
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: _showFilterDialog,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _messages.isEmpty
              ? const Center(
                  child: Text('No messages yet. Send some love 💛'),
                )
              : RefreshIndicator(
                  onRefresh: _loadMessages,
                  child: ListView.builder(
                    padding: const EdgeInsets.all(AppSpacing.md),
                    itemCount: _messages.length,
                    itemBuilder: (context, index) {
                      final message = _messages[index];
                      final config = getCategoryConfig(message.category);
                      return Card(
                        margin: const EdgeInsets.only(bottom: AppSpacing.md),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(AppSpacing.radiusMd),
                          side: BorderSide(color: config.color, width: AppSpacing.borderMedium),
                        ),
                        child: ListTile(
                          leading: CircleAvatar(
                            child: Text(config.emoji),
                          ),
                          title: Text(message.sender?.username ?? 'Unknown'),
                          subtitle: Text(message.text, maxLines: 2),
                          trailing: Text(
                            _formatTime(message.createdAt),
                            style: Theme.of(context).textTheme.bodySmall,
                          ),
                          onTap: () => context.push('/message/${message.id}'),
                        ),
                      );
                    },
                  ),
                ),
    );
  }

  void _showFilterDialog() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Filter by category'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              title: const Text('All'),
              onTap: () {
                setState(() => _filterCategory = null);
                Navigator.pop(context);
                _loadMessages();
              },
            ),
            ...categoryConfigs.values.map((config) => ListTile(
              leading: Text(config.emoji),
              title: Text(config.label),
              onTap: () {
                setState(() => _filterCategory = config.key);
                Navigator.pop(context);
                _loadMessages();
              },
            )),
          ],
        ),
      ),
    );
  }

  String _formatTime(DateTime time) {
    final now = DateTime.now();
    final diff = now.difference(time);
    if (diff.inDays > 0) return '${diff.inDays}d ago';
    if (diff.inHours > 0) return '${diff.inHours}h ago';
    if (diff.inMinutes > 0) return '${diff.inMinutes}m ago';
    return 'now';
  }
}
