import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Trash2, Plus, Download, TrendingUp } from 'lucide-react';

const ThoughtTracker = () => {
  const [thoughts, setThoughts] = useState([]);
  const [currentThought, setCurrentThought] = useState('');
  const [activeTab, setActiveTab] = useState('add'); // 'add' or 'report'
  const [showReport, setShowReport] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('thoughts');
    if (saved) {
      setThoughts(JSON.parse(saved));
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('thoughts', JSON.stringify(thoughts));
  }, [thoughts]);

  // Simple sentiment analysis
  const analyzeSentiment = (text) => {
    const positive = /good|great|happy|excited|amazing|wonderful|love|brilliant|perfect|success|win|awesome/gi;
    const negative = /bad|sad|angry|frustrated|terrible|awful|hate|depressed|anxious|worry|failed|stuck/gi;

    const posCount = (text.match(positive) || []).length;
    const negCount = (text.match(negative) || []).length;

    if (posCount > negCount) return 'positive';
    if (negCount > posCount) return 'negative';
    return 'neutral';
  };

  const addThought = () => {
    if (currentThought.trim()) {
      const newThought = {
        id: Date.now(),
        text: currentThought,
        sentiment: analyzeSentiment(currentThought),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString(),
        fullTime: new Date()
      };
      setThoughts([...thoughts, newThought]);
      setCurrentThought('');
    }
  };

  const deleteThought = (id) => {
    setThoughts(thoughts.filter(t => t.id !== id));
  };

  const getTodayThoughts = () => {
    const today = new Date().toLocaleDateString();
    return thoughts.filter(t => t.date === today);
  };

  const getStats = () => {
    const today = getTodayThoughts();
    const positive = today.filter(t => t.sentiment === 'positive').length;
    const negative = today.filter(t => t.sentiment === 'negative').length;
    const neutral = today.filter(t => t.sentiment === 'neutral').length;
    const total = today.length;

    return { positive, negative, neutral, total };
  };

  const generateDailyReport = () => {
    const stats = getStats();
    const today = getTodayThoughts();

    if (stats.total === 0) {
      return null;
    }

    // Human baseline (typical daily thought patterns)
    const humanBaseline = {
      positive: 35,
      negative: 25,
      neutral: 40,
      totalPerDay: 60 // Average thoughts per day
    };

    const userPercentages = {
      positive: ((stats.positive / stats.total) * 100).toFixed(1),
      negative: ((stats.negative / stats.total) * 100).toFixed(1),
      neutral: ((stats.neutral / stats.total) * 100).toFixed(1)
    };

    const comparison = {
      positiveDiff: (userPercentages.positive - humanBaseline.positive).toFixed(1),
      negativeDiff: (userPercentages.negative - humanBaseline.negative).toFixed(1),
      neutralDiff: (userPercentages.neutral - humanBaseline.neutral).toFixed(1)
    };

    // Mental health score (0-100)
    const healthScore = Math.min(100, Math.max(0,
      50 + (stats.positive - stats.negative) * 5
    ));

    return {
      stats,
      userPercentages,
      comparison,
      healthScore,
      baseline: humanBaseline,
      thoughts: today
    };
  };

  const report = generateDailyReport();
  const stats = getStats();
  const todayThoughts = getTodayThoughts();

  const chartData = [
    { name: 'Positive', value: stats.positive, color: '#10b981' },
    { name: 'Neutral', value: stats.neutral, color: '#6b7280' },
    { name: 'Negative', value: stats.negative, color: '#ef4444' }
  ];

  const comparisonData = [
    {
      category: 'Positive',
      You: parseFloat(stats.total > 0 ? ((stats.positive / stats.total) * 100).toFixed(1) : 0),
      'Human Avg': 35
    },
    {
      category: 'Neutral',
      You: parseFloat(stats.total > 0 ? ((stats.neutral / stats.total) * 100).toFixed(1) : 0),
      'Human Avg': 40
    },
    {
      category: 'Negative',
      You: parseFloat(stats.total > 0 ? ((stats.negative / stats.total) * 100).toFixed(1) : 0),
      'Human Avg': 25
    }
  ];

  const getHealthStatus = (score) => {
    if (score >= 75) return { label: 'Excellent', color: 'text-green-500' };
    if (score >= 60) return { label: 'Good', color: 'text-blue-500' };
    if (score >= 45) return { label: 'Fair', color: 'text-yellow-500' };
    if (score >= 30) return { label: 'Concerning', color: 'text-orange-500' };
    return { label: 'Critical', color: 'text-red-500' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-900" style={{
      backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(168, 85, 247, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(99, 102, 241, 0.1) 0%, transparent 50%)'
    }}>
      {/* Header */}
      <div className="border-b border-purple-500/30 bg-black/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Thought Journal</h1>
              <p className="text-sm text-purple-300">Track your mental patterns</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('add')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'add'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:text-white'
                }`}
            >
              Add Thought
            </button>
            <button
              onClick={() => setActiveTab('report')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'report'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:text-white'
                }`}
            >
              Daily Report
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        {activeTab === 'add' && (
          <div className="space-y-8">
            {/* Input Section */}
            <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-500/30 rounded-2xl p-8 backdrop-blur-sm">
              <h2 className="text-xl font-semibold text-white mb-4">What's on your mind?</h2>
              <textarea
                value={currentThought}
                onChange={(e) => setCurrentThought(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) addThought();
                }}
                placeholder="Write your thought here... (Press Ctrl+Enter to submit)"
                className="w-full h-24 bg-black/30 border border-purple-400/30 rounded-xl px-4 py-3 text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 resize-none"
              />
              <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-purple-300">{currentThought.length} characters</p>
                <button
                  onClick={addThought}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-all transform hover:scale-105"
                >
                  <Plus className="w-4 h-4" />
                  Add Thought
                </button>
              </div>
            </div>

            {/* Today's Thoughts */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">
                Today's Thoughts ({todayThoughts.length})
              </h2>
              <div className="grid gap-4">
                {todayThoughts.length === 0 ? (
                  <div className="text-center py-12 text-purple-300">
                    <p>No thoughts yet. Start writing to begin tracking your mental patterns.</p>
                  </div>
                ) : (
                  todayThoughts.map((thought) => (
                    <div
                      key={thought.id}
                      className={`p-4 rounded-xl border backdrop-blur-sm transition-all ${thought.sentiment === 'positive'
                          ? 'bg-green-900/20 border-green-500/30 hover:border-green-400'
                          : thought.sentiment === 'negative'
                            ? 'bg-red-900/20 border-red-500/30 hover:border-red-400'
                            : 'bg-blue-900/20 border-blue-500/30 hover:border-blue-400'
                        }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex gap-3 flex-1">
                          <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${thought.sentiment === 'positive'
                              ? 'bg-green-500'
                              : thought.sentiment === 'negative'
                                ? 'bg-red-500'
                                : 'bg-blue-500'
                            }`} />
                          <div>
                            <p className="text-white">{thought.text}</p>
                            <p className="text-xs text-purple-300 mt-2">{thought.timestamp}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteThought(thought.id)}
                          className="text-red-400 hover:text-red-300 transition-colors ml-4"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <span className={`text-xs px-2 py-1 rounded-full ${thought.sentiment === 'positive'
                            ? 'bg-green-500/20 text-green-300'
                            : thought.sentiment === 'negative'
                              ? 'bg-red-500/20 text-red-300'
                              : 'bg-blue-500/20 text-blue-300'
                          }`}>
                          {thought.sentiment}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'report' && (
          <div className="space-y-8">
            {report ? (
              <>
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-green-900/30 border border-green-500/30 rounded-xl p-6">
                    <p className="text-green-300 text-sm font-medium">Positive</p>
                    <p className="text-3xl font-bold text-green-400 mt-2">{stats.positive}</p>
                    <p className="text-xs text-green-300/70 mt-1">{report.userPercentages.positive}%</p>
                  </div>
                  <div className="bg-blue-900/30 border border-blue-500/30 rounded-xl p-6">
                    <p className="text-blue-300 text-sm font-medium">Neutral</p>
                    <p className="text-3xl font-bold text-blue-400 mt-2">{stats.neutral}</p>
                    <p className="text-xs text-blue-300/70 mt-1">{report.userPercentages.neutral}%</p>
                  </div>
                  <div className="bg-red-900/30 border border-red-500/30 rounded-xl p-6">
                    <p className="text-red-300 text-sm font-medium">Negative</p>
                    <p className="text-3xl font-bold text-red-400 mt-2">{stats.negative}</p>
                    <p className="text-xs text-red-300/70 mt-1">{report.userPercentages.negative}%</p>
                  </div>
                  <div className="bg-purple-900/30 border border-purple-500/30 rounded-xl p-6">
                    <p className="text-purple-300 text-sm font-medium">Total Thoughts</p>
                    <p className="text-3xl font-bold text-purple-400 mt-2">{stats.total}</p>
                    <p className="text-xs text-purple-300/70 mt-1">Today</p>
                  </div>
                </div>

                {/* Mental Health Score */}
                <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-500/30 rounded-2xl p-8">
                  <h3 className="text-lg font-semibold text-white mb-6">Mental Wellness Score</h3>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-5xl font-bold text-white">{report.healthScore.toFixed(0)}</p>
                      <p className={`text-lg font-semibold mt-2 ${getHealthStatus(report.healthScore).color}`}>
                        {getHealthStatus(report.healthScore).label}
                      </p>
                    </div>
                    <div className="w-32 h-32 rounded-full border-8 border-purple-500/30 flex items-center justify-center">
                      <div
                        className="w-28 h-28 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 flex items-center justify-center"
                        style={{
                          background: `conic-gradient(from 0deg, #ec4899 0deg, #10b981 ${report.healthScore * 3.6}deg, #6b7280 ${report.healthScore * 3.6}deg)`
                        }}
                      >
                        <div className="w-24 h-24 rounded-full bg-slate-900 flex items-center justify-center">
                          <span className="text-white font-bold">{report.healthScore.toFixed(0)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-purple-300 text-sm mt-4">
                    📊 Based on your thought sentiment distribution and positive-to-negative ratio.
                  </p>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Pie Chart */}
                  <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-500/30 rounded-2xl p-8">
                    <h3 className="text-lg font-semibold text-white mb-6">Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${value}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [value, 'Count']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Comparison Chart */}
                  <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-500/30 rounded-2xl p-8">
                    <h3 className="text-lg font-semibold text-white mb-6">You vs. Human Average</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={comparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(168, 85, 247, 0.2)" />
                        <XAxis dataKey="category" stroke="#a78bfa" />
                        <YAxis stroke="#a78bfa" />
                        <Tooltip
                          contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(168, 85, 247, 0.3)' }}
                          labelStyle={{ color: '#e9d5ff' }}
                        />
                        <Legend />
                        <Bar dataKey="You" fill="#a855f7" />
                        <Bar dataKey="Human Avg" fill="#6366f1" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Insights */}
                <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-500/30 rounded-2xl p-8">
                  <h3 className="text-lg font-semibold text-white mb-6">📊 Insights & Analysis</h3>
                  <div className="space-y-4 text-purple-200">
                    <div>
                      <p className="font-medium text-white">Positivity</p>
                      <p className="text-sm">
                        Your positive thoughts are <strong>{Math.abs(report.comparison.positiveDiff)}%</strong> {report.comparison.positiveDiff > 0 ? 'higher' : 'lower'} than the human average.
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-white">Negativity</p>
                      <p className="text-sm">
                        Your negative thoughts are <strong>{Math.abs(report.comparison.negativeDiff)}%</strong> {report.comparison.negativeDiff > 0 ? 'higher' : 'lower'} than the human average.
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-white">Thought Volume</p>
                      <p className="text-sm">
                        You've logged {stats.total} thought{stats.total !== 1 ? 's' : ''} today. The average person has ~60 thoughts daily.
                      </p>
                    </div>
                    <div className="pt-4 border-t border-purple-400/30">
                      <p className="text-xs text-purple-300">
                        💡 <strong>Baseline:</strong> Research shows healthy humans typically have 35% positive, 40% neutral, and 25% negative thoughts daily.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Detailed Thought Log */}
                <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-500/30 rounded-2xl p-8">
                  <h3 className="text-lg font-semibold text-white mb-6">Today's Thought Log</h3>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {report.thoughts.map((thought) => (
                      <div
                        key={thought.id}
                        className="p-3 bg-black/20 rounded-lg border border-purple-400/20"
                      >
                        <div className="flex gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${thought.sentiment === 'positive'
                              ? 'bg-green-500/20 text-green-300'
                              : thought.sentiment === 'negative'
                                ? 'bg-red-500/20 text-red-300'
                                : 'bg-blue-500/20 text-blue-300'
                            }`}>
                            {thought.sentiment}
                          </span>
                          <span className="text-xs text-purple-300">{thought.timestamp}</span>
                        </div>
                        <p className="text-sm text-white">{thought.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-20">
                <p className="text-purple-300 text-lg">No thoughts logged yet. Add some thoughts to generate your daily report!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ThoughtTracker;