/**
 * 聊天状态管理
 */
import { create } from 'zustand';
import { ChatConversation, ChatMessage } from '../types';

// 模拟聊天数据 — 用户与冯建勋的对话
const initialConversation: ChatConversation = {
  id: 'conv_001',
  participantId: 'user_001',
  participantName: '冯建勋',
  participantAvatar: null,
  lastMessage: '好的，这套房子周末可以带您实地看房，您方便什么时间？',
  lastMessageTime: '2026-06-06 10:30',
  unreadCount: 2,
  messages: [
    {
      id: 'msg_001',
      senderId: 'user_001',
      text: '您好！欢迎使用风舟房源，我是您的专属客户经理冯建勋。有什么可以帮您的？',
      timestamp: '2026-06-06 09:00',
    },
    {
      id: 'msg_002',
      senderId: 'current_user',
      text: '您好，我想看看南关区万科金域长春那套三室的房子',
      timestamp: '2026-06-06 09:15',
    },
    {
      id: 'msg_003',
      senderId: 'user_001',
      text: '好的！万科金域长春目前有一套3室2厅120㎡的精装房在售，158万，南北通透。这套房子非常抢手，上个月刚挂牌。',
      timestamp: '2026-06-06 09:18',
    },
    {
      id: 'msg_004',
      senderId: 'current_user',
      text: '听起来不错，能实地看看吗？',
      timestamp: '2026-06-06 10:25',
    },
    {
      id: 'msg_005',
      senderId: 'user_001',
      text: '好的，这套房子周末可以带您实地看房，您方便什么时间？',
      timestamp: '2026-06-06 10:30',
    },
  ],
};

interface ChatState {
  conversation: ChatConversation | null;

  loadConversation: () => void;
  sendMessage: (text: string) => void;
  markAsRead: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversation: { ...initialConversation },

  loadConversation: () => {
    const { conversation } = get();
    if (!conversation) {
      set({ conversation: { ...initialConversation } });
    }
  },

  sendMessage: (text: string) => {
    const { conversation } = get();
    if (!conversation) return;

    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      senderId: 'current_user',
      text,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    const updatedConversation = {
      ...conversation,
      lastMessage: text,
      lastMessageTime: newMessage.timestamp,
      messages: [...conversation.messages, newMessage],
    };

    set({ conversation: updatedConversation });

    // 模拟对方自动回复
    setTimeout(() => {
      const replies = [
        '好的，收到您的消息了，我马上帮您查看。',
        '感谢您的咨询，这套房源目前还在售，需要帮您预约看房吗？',
        '没问题，您可以随时联系我：15543115886',
        '这套房子的性价比很高，建议尽快下手哦~',
        '好的，我把详细信息发给您。',
      ];
      const autoReply: ChatMessage = {
        id: `msg_${Date.now()}_reply`,
        senderId: 'user_001',
        text: replies[Math.floor(Math.random() * replies.length)],
        timestamp: new Date(Date.now() + 1000).toISOString().replace('T', ' ').substring(0, 16),
      };

      set((state) => {
        if (!state.conversation) return state;
        return {
          conversation: {
            ...state.conversation,
            lastMessage: autoReply.text,
            lastMessageTime: autoReply.timestamp,
            messages: [...state.conversation.messages, autoReply],
            unreadCount: 0,
          },
        };
      });
    }, 1500);
  },

  markAsRead: () => {
    set((state) => {
      if (!state.conversation) return state;
      return {
        conversation: { ...state.conversation, unreadCount: 0 },
      };
    });
  },
}));
