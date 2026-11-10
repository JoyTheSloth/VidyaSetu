import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MessageSquare, Send, Search, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChatMessage, Conversation } from '../../types';

/* ---------- Inline ISO timestamp helpers ---------- */
const dayKey = (d: Date): string => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// e.g. "9:12 AM"
const formatClock = (iso: string): string =>
  new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

// Conversation-list stamp: time today, "Yesterday", else short date.
const formatListStamp = (iso: string): string => {
  const d = new Date(iso);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const k = dayKey(d);
  if (k === dayKey(now)) return formatClock(iso);
  if (k === dayKey(yesterday)) return 'Yesterday';
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
};

// Day separator label.
const formatDayDivider = (iso: string): string => {
  const d = new Date(iso);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const k = dayKey(d);
  if (k === dayKey(now)) return 'Today';
  if (k === dayKey(yesterday)) return 'Yesterday';
  return d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
};

const lastMessage = (c: Conversation): ChatMessage | undefined =>
  c.messages.length ? c.messages[c.messages.length - 1] : undefined;

const otherParticipantName = (c: Conversation, selfId: string): string => {
  const nameById: Record<string, string> = {};
  c.participantIds.forEach((id, i) => {
    nameById[id] = c.participantNames[i] || 'Unknown';
  });
  const others = c.participantIds.filter(id => id !== selfId).map(id => nameById[id] || 'Unknown');
  return others.length ? others.join(', ') : (c.participantNames[0] || 'Conversation');
};

const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');

export const ChatView: React.FC = () => {
  const { conversations, sendMessage, currentUser } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [draft, setDraft] = useState<string>('');

  const scrollRef = useRef<HTMLDivElement | null>(null);

  // 1. Only conversations the current user is part of (admin sees all).
  const userConversations = useMemo(
    () =>
      conversations.filter(
        c => currentUser.role === 'ADMIN' || c.participantIds.includes(currentUser.id)
      ),
    [conversations, currentUser]
  );

  // Newest activity first in the list.
  const sortedConversations = useMemo(
    () =>
      [...userConversations].sort((a, b) => {
        const ta = lastMessage(a)?.timestamp || '';
        const tb = lastMessage(b)?.timestamp || '';
        return tb.localeCompare(ta);
      }),
    [userConversations]
  );

  // Left-pane search filter by participant name / context.
  const visibleConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sortedConversations;
    return sortedConversations.filter(c => {
      const name = otherParticipantName(c, currentUser.id).toLowerCase();
      return name.includes(q) || c.context.toLowerCase().includes(q);
    });
  }, [sortedConversations, searchQuery, currentUser.id]);

  // Selected thread resolves against all user conversations (search keeps it open).
  const activeConversation = useMemo(
    () => userConversations.find(c => c.id === selectedId) || null,
    [userConversations, selectedId]
  );

  // 3. Auto-scroll to the newest message on open / new message.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activeConversation?.id, activeConversation?.messages.length]);

  const handleSelect = (id: string) => setSelectedId(id);
  const handleBack = () => setSelectedId(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeConversation) return;
    sendMessage(
      activeConversation.id,
      currentUser.id,
      currentUser.name,
      currentUser.role,
      text
    );
    setDraft('');
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-[#159D96]/10 text-[#159D96] flex items-center justify-center shrink-0">
          <MessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-[#17324D] dark:text-white m-0">Messages</h2>
          <p className="text-xs text-[#687789] m-0">
            Chats between teachers, students and administrators
          </p>
        </div>
      </div>

      {/* Two-pane card */}
      <div className="bg-white dark:bg-[#121F2F] rounded-xl border border-[#E3EAF0] dark:border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-[340px_1fr] h-[70vh] min-h-[480px]">
        {/* Left pane: conversation list */}
        <div
          className={`flex-col min-w-0 border-[#E3EAF0] dark:border-white/10 md:border-r ${
            selectedId ? 'hidden' : 'flex'
          } md:flex`}
        >
          {/* Search */}
          <div className="p-3 border-b border-[#E3EAF0] dark:border-white/10">
            <div className="relative">
              <Search className="w-4 h-4 text-[#687789] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search conversations…"
                className="w-full pl-9 pr-3 py-2 text-sm border border-[#E3EAF0] rounded-lg focus:outline-hidden focus:border-[#159D96] bg-white dark:bg-[#0B1A2C] text-[#17324D] dark:text-white placeholder:text-[#687789] dark:border-white/10"
              />
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto">
            {visibleConversations.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#687789]">
                {sortedConversations.length === 0
                  ? 'No conversations yet. Select a person to start a chat.'
                  : 'No conversations match your search.'}
              </div>
            ) : (
              visibleConversations.map(c => {
                const name = otherParticipantName(c, currentUser.id);
                const last = lastMessage(c);
                const unread = c.messages.filter(m => !m.read && m.senderId !== currentUser.id).length;
                const isActive = c.id === selectedId;
                return (
                  <button
                    key={c.id}
                    onClick={() => handleSelect(c.id)}
                    className={`w-full text-left flex items-start gap-3 p-3 border-b border-[#E3EAF0] dark:border-white/10 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#159D96]/5'
                        : 'hover:bg-[#F7F9FC] dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#17324D] text-white flex items-center justify-center text-sm font-bold shrink-0">
                      {getInitials(name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#17324D] dark:text-white truncate">
                          {name}
                        </span>
                        {last && (
                          <span className="text-[11px] text-[#687789] shrink-0">
                            {formatListStamp(last.timestamp)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#687789] truncate mt-0.5">{c.context}</p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-xs text-[#687789] truncate">
                          {last
                            ? `${last.senderId === currentUser.id ? 'You: ' : ''}${last.text}`
                            : 'No messages yet'}
                        </span>
                        {unread > 0 && (
                          <span className="shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-[#159D96] text-white text-[11px] font-bold flex items-center justify-center">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right pane: thread */}
        <div
          className={`flex-col min-w-0 ${selectedId ? 'flex' : 'hidden'} md:flex`}
        >
          {!activeConversation ? (
            /* Desktop placeholder when nothing selected */
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#159D96]/10 text-[#159D96] flex items-center justify-center">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-[#17324D] dark:text-white m-0">
                Select a conversation
              </h3>
              <p className="text-xs text-[#687789] max-w-xs m-0">
                Choose a thread from the left to read messages and reply.
              </p>
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div className="flex items-center gap-3 p-3 border-b border-[#E3EAF0] dark:border-white/10">
                <button
                  onClick={handleBack}
                  className="md:hidden p-2 -ml-1 rounded-lg text-[#17324D] dark:text-white hover:bg-[#F7F9FC] dark:hover:bg-white/5 cursor-pointer"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="w-9 h-9 rounded-full bg-[#17324D] text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {getInitials(otherParticipantName(activeConversation, currentUser.id))}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#17324D] dark:text-white m-0 truncate">
                    {otherParticipantName(activeConversation, currentUser.id)}
                  </h3>
                  <p className="text-xs text-[#687789] m-0 truncate">
                    {activeConversation.context}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-0 bg-[#F7F9FC] dark:bg-[#0B1A2C]">
                {activeConversation.messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-[#687789]">
                    No messages yet — say hello to start the conversation.
                  </div>
                ) : (
                  activeConversation.messages.map((m, i) => {
                    const prev = activeConversation.messages[i - 1];
                    const own = m.senderId === currentUser.id;
                    const newDay = !prev || dayKey(new Date(prev.timestamp)) !== dayKey(new Date(m.timestamp));
                    const sameSenderRun = prev && prev.senderId === m.senderId && !newDay;

                    return (
                      <React.Fragment key={m.id}>
                        {newDay && (
                          <div className="flex justify-center my-3">
                            <span className="text-[11px] font-semibold text-[#687789] bg-white dark:bg-[#121F2F] border border-[#E3EAF0] dark:border-white/10 rounded-full px-3 py-1">
                              {formatDayDivider(m.timestamp)}
                            </span>
                          </div>
                        )}

                        <div className={`flex items-end gap-2 ${own ? 'flex-row-reverse' : ''} ${sameSenderRun ? 'mt-1' : 'mt-3'}`}>
                          {/* Avatar (only at the start of a sender run) */}
                          {!sameSenderRun && !own ? (
                            <div className="w-8 h-8 rounded-full bg-[#17324D] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                              {getInitials(m.senderName)}
                            </div>
                          ) : !sameSenderRun && own ? (
                            <div className="w-8 h-8 rounded-full bg-[#159D96] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                              {getInitials(m.senderName)}
                            </div>
                          ) : (
                            <div className="w-8 shrink-0" aria-hidden />
                          )}

                          <div className={`flex flex-col max-w-[75%] ${own ? 'items-end' : 'items-start'}`}>
                            {!sameSenderRun && !own && (
                              <span className="text-[11px] font-bold text-[#687789] mb-0.5 px-1">
                                {m.senderName}
                              </span>
                            )}
                            <div
                              className={`px-3.5 py-2 rounded-2xl text-sm break-words ${
                                own
                                  ? 'bg-[#159D96] text-white rounded-br-sm'
                                  : 'bg-white text-[#17324D] border border-[#E3EAF0] rounded-bl-sm dark:bg-[#121F2F] dark:text-white dark:border-white/10'
                              }`}
                            >
                              <span className="whitespace-pre-wrap">{m.text}</span>
                              <span
                                className={`block text-[10px] mt-1 ${
                                  own ? 'text-white/70' : 'text-[#687789]'
                                }`}
                              >
                                {formatClock(m.timestamp)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </React.Fragment>
                    );
                  })
                )}
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 p-3 border-t border-[#E3EAF0] dark:border-white/10 bg-white dark:bg-[#121F2F]"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder="Type a message…"
                  className="flex-1 px-3 py-2 text-sm border border-[#E3EAF0] rounded-lg focus:outline-hidden focus:border-[#159D96] bg-white dark:bg-[#0B1A2C] text-[#17324D] dark:text-white placeholder:text-[#687789] dark:border-white/10"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-[#159D96] hover:bg-[#11847e] text-white rounded-lg text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
