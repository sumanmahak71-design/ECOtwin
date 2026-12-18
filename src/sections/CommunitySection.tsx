import React, { useState } from 'react';
import { Award, Megaphone, MessageSquare, Plus, Send, Users } from 'lucide-react';
import { useEco } from '../context/EcoContext';
import { HERO_COMMUNITY_IMAGE } from '../data/seedData';

export function CommunitySection() {
  const {
    t,
    currentUser,
    communities,
    teams,
    createCommunity,
    joinCommunity,
    createCommunityTask,
    contributeCommunityTask,
    sendCommunityMessage,
    createTeam,
  } = useEco();

  const [selectedCommId, setSelectedCommId] = useState(currentUser.communityId || communities[0]?.id);
  const [showNewCommForm, setShowNewCommForm] = useState(false);
  const [newCommName, setNewCommName] = useState('');
  const [newCommCity, setNewCommCity] = useState(currentUser.city);
  const [newCommWard, setNewCommWard] = useState(currentUser.wardNumber);
  const [newCommDesc, setNewCommDesc] = useState('');

  const [taskTitle, setTaskTitle] = useState('');
  const [taskTarget, setTaskTarget] = useState(25);
  const [taskReward, setTaskReward] = useState(100);
  const [taskNotes, setTaskNotes] = useState<Record<string, string>>({});

  const [teamName, setTeamName] = useState('');
  const [chatText, setChatText] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);

  const selectedComm = communities.find((c) => c.id === selectedCommId) || communities[0];
  const commTeams = teams.filter((tm) => tm.communityId === selectedComm?.id);
  const sortedComms = [...communities].sort((a, b) => b.totalCredits - a.totalCredits);
  const commRank = sortedComms.findIndex((c) => c.id === selectedComm?.id) + 1;
  const isMember = selectedComm?.memberIds.includes(currentUser.uid);

  return (
    <div className="space-y-6">
      {/* Header + Create Community */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            {t.community.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{t.community.subtitle}</p>
        </div>
        <button
          onClick={() => setShowNewCommForm((s) => !s)}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-2 w-fit whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>{t.community.createCommunity}</span>
        </button>
      </div>

      {/* Create Community Form */}
      {showNewCommForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCommName.trim()) return;
            createCommunity({
              name: newCommName,
              city: newCommCity,
              wardNumber: newCommWard,
              description: newCommDesc,
            });
            setNewCommName('');
            setNewCommDesc('');
            setShowNewCommForm(false);
          }}
          className="bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-6 space-y-4"
        >
          <h3 className="font-display text-base font-semibold">{t.community.createCommunity}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Community Name"
              value={newCommName}
              onChange={(e) => setNewCommName(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="text"
              required
              placeholder="City"
              value={newCommCity}
              onChange={(e) => setNewCommCity(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Ward Number"
              value={newCommWard}
              onChange={(e) => setNewCommWard(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Mission & neighborhood focus..."
            value={newCommDesc}
            onChange={(e) => setNewCommDesc(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
            >
              {t.common.submit}
            </button>
            <button
              type="button"
              onClick={() => setShowNewCommForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
            >
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}

      {/* Community Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {communities.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCommId(c.id)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold eco-transition ${
              selectedComm?.id === c.id
                ? 'bg-[#0B2E22] text-white border-[#0B2E22]'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {c.name} · {c.city}
          </button>
        ))}
      </div>

      {selectedComm && (
        <>
          {/* Community Hero Stats */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-[#0B2E22]">
            <img
              src={HERO_COMMUNITY_IMAGE}
              alt={selectedComm.name}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-30"
            />
            <div className="relative bg-gradient-to-r from-[#072118]/95 via-[#0B2E22]/85 to-[#0B2E22]/65 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-white">
              <div className="space-y-1.5 max-w-2xl">
                <div className="text-xs text-emerald-300">
                  {selectedComm.city} · {selectedComm.wardNumber} · Rank #{commRank}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold">{selectedComm.name}</h3>
                <p className="text-xs sm:text-sm text-emerald-100/85">{selectedComm.description}</p>
                {selectedComm.achievements.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-3 text-xs text-emerald-200">
                    {selectedComm.achievements.map((ach) => (
                      <span key={ach} className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-amber-300" /> {ach}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15">
                  <div className="text-[11px] text-emerald-200">Members</div>
                  <div className="font-mono-num text-xl font-bold">{selectedComm.memberCount}</div>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15">
                  <div className="text-[11px] text-emerald-200">Collective Credits</div>
                  <div className="font-mono-num text-xl font-bold">
                    {selectedComm.totalCredits.toFixed(1)}
                  </div>
                </div>
                <button
                  onClick={() => joinCommunity(selectedComm.id)}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold ${
                    isMember
                      ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/40'
                      : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  }`}
                >
                  {isMember ? t.common.joined : t.common.join}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Collective Tasks */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {t.community.tasksTitle}
              </h3>

              {/* New Task Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!taskTitle.trim()) return;
                  createCommunityTask(selectedComm.id, taskTitle, taskTarget, taskReward);
                  setTaskTitle('');
                }}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Create task for entire community..."
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={taskTarget}
                  onChange={(e) => setTaskTarget(Number(e.target.value))}
                  placeholder="Target"
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono-num"
                />
                <button
                  type="submit"
                  className="h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                >
                  {t.community.createTask}
                </button>
              </form>

              <div className="space-y-4">
                {selectedComm.tasks.length === 0 ? (
                  <p className="text-sm text-slate-500">No collective tasks yet. Add the first ward goal above.</p>
                ) : (
                  selectedComm.tasks.map((task) => {
                    const pct = Math.min(100, Math.round((task.completedCount / task.targetCount) * 100));
                    return (
                      <div
                        key={task.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                              {task.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Created by {task.creatorName} · +{task.rewardPoints} pts reward
                            </div>
                          </div>
                          <span className="font-mono-num text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                            {task.completedCount}/{task.targetCount} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder="Attach brief evidence note (e.g., 2 saplings watered)..."
                            value={taskNotes[task.id] || ''}
                            onChange={(e) =>
                              setTaskNotes((prev) => ({ ...prev, [task.id]: e.target.value }))
                            }
                            className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                          />
                          <button
                            onClick={() => {
                              contributeCommunityTask(
                                selectedComm.id,
                                task.id,
                                taskNotes[task.id] || 'Completed milestone contribution',
                              );
                              setTaskNotes((prev) => ({ ...prev, [task.id]: '' }));
                            }}
                            className="h-9 px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold whitespace-nowrap"
                          >
                            {t.community.contributeTask}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Teams & Chat */}
            <div className="space-y-6">
              {/* Ward Teams */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span>{t.community.teamsTitle}</span>
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!teamName.trim()) return;
                    createTeam(selectedComm.id, teamName);
                    setTeamName('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    placeholder="New team name..."
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3 rounded-lg bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    {t.community.createTeam}
                  </button>
                </form>
                <div className="space-y-2">
                  {commTeams.map((tm) => (
                    <div
                      key={tm.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">{tm.name}</div>
                        <div className="text-slate-500">
                          Captain: {tm.captainName} · {tm.memberCount} members
                        </div>
                      </div>
                      <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">
                        {tm.totalPoints.toLocaleString()} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Community Chat & Announcements */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col h-[360px]">
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  <span>{t.community.chatTitle}</span>
                </h3>
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  {selectedComm.messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-xl text-xs ${
                        msg.isAnnouncement
                          ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800'
                          : 'bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-semibold">
                        <span className="flex items-center gap-1 text-slate-900 dark:text-slate-100">
                          {msg.isAnnouncement && <Megaphone className="w-3.5 h-3.5 text-amber-600" />}
                          {msg.authorName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono-num">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">{msg.text}</p>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!chatText.trim()) return;
                    sendCommunityMessage(selectedComm.id, chatText, isAnnouncement);
                    setChatText('');
                  }}
                  className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <label className="flex items-center gap-2 text-[11px] text-slate-500 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnnouncement}
                      onChange={(e) => setIsAnnouncement(e.target.checked)}
                    />
                    <span>{t.community.announceToggle}</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                    <button
                      type="submit"
                      className="h-9 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
