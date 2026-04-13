'use client'
import { useState, useRef, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const C = {
  bg: '#06090F',
  surface: '#0C1220',
  surfaceHover: '#111A2C',
  border: '#1C2A3F',
  accent: '#4AFF8C',
  accentDim: 'rgba(74,255,140,0.12)',
  amber: '#FFB347',
  blue: '#5B9CF6',
  pink: '#FF6B9D',
  teal: '#4DD9C0',
  text: '#E4ECF7',
  muted: '#5A7090',
  mutedLight: '#8AA3BF',
};

const followerData = [
  { month: 'Aug', ig: 11200, tt: 3200, tw: 7800 },
  { month: 'Sep', ig: 11800, tt: 4100, tw: 8100 },
  { month: 'Oct', ig: 12400, tt: 5400, tw: 8200 },
  { month: 'Nov', ig: 13100, tt: 7800, tw: 8700 },
  { month: 'Dec', ig: 14500, tt: 11200, tw: 9100 },
  { month: 'Jan', ig: 15800, tt: 16400, tw: 9500 },
  { month: 'Feb', ig: 17200, tt: 21800, tw: 9900 },
  { month: 'Mar', ig: 18900, tt: 28100, tw: 10400 },
];

const engData = [
  { p: 'Instagram', v: 4.2 },
  { p: 'TikTok', v: 8.7 },
  { p: 'Twitter', v: 2.1 },
  { p: 'YouTube', v: 3.4 },
];

const trafficData = [
  { name: 'TikTok', v: 32 },
  { name: 'Instagram', v: 31 },
  { name: 'Twitter', v: 22 },
  { name: 'YouTube', v: 15 },
];

const PIE_COLORS = [C.teal, C.pink, C.blue, C.amber];

const posts = [
  { pl: 'TikTok', txt: 'Morning routine 2024 ☀️', likes: 24800, comments: 1204, reach: 142000, date: 'Apr 10' },
  { pl: 'Instagram', txt: 'NYC Photography Walk 📸', likes: 8420, comments: 342, reach: 48200, date: 'Apr 9' },
  { pl: 'Twitter', txt: 'Thread: How I grew to 10K', likes: 3200, comments: 481, reach: 31000, date: 'Apr 8' },
  { pl: 'YouTube', txt: 'Full Day in Tokyo 🗼', likes: 5600, comments: 892, reach: 67000, date: 'Apr 7' },
  { pl: 'Instagram', txt: 'Sunset at Santorini 🌅', likes: 12100, comments: 567, reach: 71000, date: 'Apr 6' },
];

const plColor = { TikTok: C.teal, Instagram: C.pink, Twitter: C.blue, YouTube: C.amber };
const plIcon = { TikTok: '♪', Instagram: '◎', Twitter: '✦', YouTube: '▶' };

const fmtK = (v) => v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}K` : v;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: '10px 14px', fontSize: 12, fontFamily: 'Space Mono, monospace' }}>
      <div style={{ color: C.muted, marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginTop: 2 }}>{p.name}: <strong>{typeof p.value === 'number' && p.value > 1000 ? fmtK(p.value) : p.value}{p.name === 'Engagement' ? '%' : ''}</strong></div>
      ))}
    </div>
  );
};

export default function PulseOS() {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm your PulseOS AI assistant. Ask me anything about your social media performance, content strategy, or growth. 🚀" }
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [activeNav, setActiveNav] = useState('overview');
  const [hoveredPost, setHoveredPost] = useState(null);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, thinking]);

  const sendMsg = async () => {
    if (!input.trim() || thinking) return;
    const userMsg = { role: 'user', content: input };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setThinking(true);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: `You are PulseOS AI, an expert social media analytics assistant embedded in a dashboard. 
Current stats: Total followers 87,400 (Instagram 18.9K, TikTok 28.1K, Twitter 10.4K), 
Best platform: TikTok with 8.7% engagement. Strong growth trend since October.
Top post: TikTok morning routine (142K reach, 24.8K likes). Be concise, insightful, action-oriented. Use light markdown. No excessive emojis.`,
          messages: updated.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || 'Unable to get a response. Please try again.';
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Check your network and try again.' }]);
    }
    setThinking(false);
  };

  const navItems = [
    { id: 'overview', icon: '⚡', label: 'Overview' },
    { id: 'analytics', icon: '◈', label: 'Analytics' },
    { id: 'posts', icon: '▦', label: 'Posts' },
    { id: 'chat', icon: '◉', label: 'AI Chat', action: () => setChatOpen(true) },
    { id: 'settings', icon: '◎', label: 'Settings' },
  ];

  const stats = [
    { icon: '◉', label: 'Total Followers', value: '87.4K', delta: '+12.4%', color: C.accent },
    { icon: '◈', label: 'Monthly Reach', value: '359K', delta: '+8.2%', color: C.blue },
    { icon: '⚡', label: 'Avg Engagement', value: '4.6%', delta: '+0.8%', color: C.amber },
    { icon: '▦', label: 'Posts / Month', value: '216', delta: '+24', color: C.pink },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', background: C.bg, fontFamily: "'Space Mono', monospace", color: C.text, overflow: 'hidden', position: 'relative' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@600;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 2px; }
        input::placeholder { color: ${C.muted}; }
      `}</style>

      {/* Sidebar */}
      <div style={{ width: 220, background: C.surface, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '28px 24px 24px', fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800, color: C.accent, letterSpacing: '-0.3px', borderBottom: `1px solid ${C.border}` }}>
          ⚡ PulseOS
        </div>
        <div style={{ flex: 1, padding: '16px 0' }}>
          {navItems.map(item => {
            const active = activeNav === item.id;
            return (
              <div key={item.id}
                onClick={() => { setActiveNav(item.id); item.action?.(); }}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 24px', cursor: 'pointer', background: active ? C.accentDim : 'transparent', borderLeft: `2px solid ${active ? C.accent : 'transparent'}`, color: active ? C.accent : C.muted, fontSize: 12, transition: 'all 0.15s', userSelect: 'none' }}>
                <span style={{ fontSize: 14 }}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
        <div style={{ padding: '20px 24px', borderTop: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 10, color: C.muted, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 10 }}>Connected</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {Object.entries(plIcon).map(([pl, icon]) => (
              <div key={pl} title={pl} style={{ width: 28, height: 28, borderRadius: 6, background: `${plColor[pl]}22`, border: `1px solid ${plColor[pl]}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: plColor[pl], cursor: 'default' }}>{icon}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
        {/* Header */}
        <div style={{ padding: '18px 28px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: C.surface, flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 800 }}>Good morning, Arind</div>
            <div style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>Monday, April 13 · All platforms synced</div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button onClick={() => setChatOpen(!chatOpen)} style={{ background: C.accent, color: '#000', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontFamily: 'Space Mono, monospace', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              ◉ AI Chat
            </button>
            <div style={{ width: 34, height: 34, borderRadius: '50%', background: C.accentDim, border: `1px solid ${C.accent}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: C.accent, fontWeight: 700 }}>A</div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '22px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>

          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {stats.map((s, i) => (
              <div key={i} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span style={{ fontSize: 16, color: s.color }}>{s.icon}</span>
                  <span style={{ fontSize: 10, color: C.accent, background: C.accentDim, padding: '3px 8px', borderRadius: 20, border: `1px solid ${C.accent}33` }}>{s.delta}</span>
                </div>
                <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: C.text }}>{s.value}</div>
                <div style={{ fontSize: 10, color: C.muted, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            {/* Area Chart */}
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: '20px 20px 14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 600 }}>Follower Growth</div>
                <div style={{ display: 'flex', gap: 14 }}>
                  {[['TikTok', C.teal], ['Instagram', C.pink], ['Twitter', C.blue]].map(([name, color]) => (
                    <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, color: C.muted }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
                      {name}
                    </div>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={190}>
                <AreaChart data={followerData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <defs>
                    {[['tt', C.teal], ['ig', C.pink], ['tw', C.blue]].map(([id, color]) => (
                      <linearGradient key={id} id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                        <stop offset="100%" stopColor={color} stopOpacity={0} />
                      </linearGradient>
                    ))}
                  </defs>
                  <XAxis dataKey="month" tick={{ fill: C.muted, fontSize: 10, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: C.muted, fontSize: 10, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} tickFormatter={v => fmtK(v)} width={38} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="tt" name="TikTok" stroke={C.teal} fill="url(#gtt)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="ig" name="Instagram" stroke={C.pink} fill="url(#gig)" strokeWidth={2} dot={false} />
                  <Area type="monotone" dataKey="tw" name="Twitter" stroke={C.blue} fill="url(#gtw)" strokeWidth={1.5} dot={false} strokeDasharray="5 3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: '20px' }}>
              <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Traffic Share</div>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={trafficData} cx="50%" cy="50%" innerRadius={46} outerRadius={68} dataKey="v" paddingAngle={3} startAngle={90} endAngle={-270}>
                    {trafficData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <Tooltip content={({ active, payload }) => active && payload?.[0] ? (
                    <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 6, padding: '8px 12px', fontSize: 11, fontFamily: 'Space Mono' }}>
                      <span style={{ color: payload[0].payload.fill }}>{payload[0].name}</span>: <strong>{payload[0].value}%</strong>
                    </div>
                  ) : null} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {trafficData.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: C.muted }}>
                      <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i] }} />
                      {item.name}
                    </div>
                    <span style={{ fontWeight: 700, color: C.text }}>{item.v}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: '20px 20px 14px' }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Engagement Rate by Platform</div>
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={engData} barSize={36} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <XAxis dataKey="p" tick={{ fill: C.mutedLight, fontSize: 11, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: C.muted, fontSize: 10, fontFamily: 'Space Mono' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} width={36} />
                <Tooltip content={({ active, payload }) => active && payload?.[0] ? (
                  <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 6, padding: '8px 12px', fontSize: 11, fontFamily: 'Space Mono' }}>
                    <span style={{ color: plColor[payload[0].payload.p] }}>{payload[0].payload.p}</span>: <strong>{payload[0].value}%</strong>
                  </div>
                ) : null} />
                <Bar dataKey="v" name="Engagement" radius={[4, 4, 0, 0]}>
                  {engData.map((entry, i) => <Cell key={i} fill={plColor[entry.p]} fillOpacity={0.85} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Posts */}
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: '20px', marginBottom: 8 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Recent Posts</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11 }}>
              <thead>
                <tr>
                  {['Platform', 'Content', 'Likes', 'Comments', 'Reach', 'Date'].map(h => (
                    <th key={h} style={{ textAlign: h === 'Platform' || h === 'Content' ? 'left' : 'right', padding: '0 0 10px', color: C.muted, fontWeight: 400, borderBottom: `1px solid ${C.border}`, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {posts.map((post, i) => (
                  <tr key={i} onMouseEnter={() => setHoveredPost(i)} onMouseLeave={() => setHoveredPost(null)} style={{ background: hoveredPost === i ? C.surfaceHover : 'transparent', transition: 'background 0.1s', cursor: 'default' }}>
                    <td style={{ padding: '11px 0', color: plColor[post.pl] }}>
                      <span style={{ fontSize: 13 }}>{plIcon[post.pl]}</span> {post.pl}
                    </td>
                    <td style={{ padding: '11px 0', color: C.mutedLight, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.txt}</td>
                    <td style={{ padding: '11px 0', textAlign: 'right' }}>{post.likes.toLocaleString()}</td>
                    <td style={{ padding: '11px 0', textAlign: 'right', color: C.muted }}>{post.comments.toLocaleString()}</td>
                    <td style={{ padding: '11px 0', textAlign: 'right', color: C.accent }}>{fmtK(post.reach)}</td>
                    <td style={{ padding: '11px 0', textAlign: 'right', color: C.muted }}>{post.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* AI Chat Panel */}
      <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 360, background: C.surface, borderLeft: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column', transform: chatOpen ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)', zIndex: 50 }}>
        <div style={{ padding: '18px 20px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 800, color: C.accent }}>⚡ PulseOS AI</div>
            <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Claude-powered analytics assistant</div>
          </div>
          <button onClick={() => setChatOpen(false)} style={{ background: 'none', border: `1px solid ${C.border}`, color: C.muted, cursor: 'pointer', fontSize: 16, width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>×</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {messages.map((msg, i) => (
            <div key={i} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '88%' }}>
              {msg.role === 'assistant' && <div style={{ fontSize: 9, color: C.muted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>PulseOS AI</div>}
              <div style={{
                background: msg.role === 'user' ? C.accent : C.bg,
                color: msg.role === 'user' ? '#000' : C.text,
                padding: '10px 13px',
                borderRadius: msg.role === 'user' ? '12px 12px 3px 12px' : '12px 12px 12px 3px',
                fontSize: 12,
                lineHeight: 1.65,
                border: msg.role === 'assistant' ? `1px solid ${C.border}` : 'none',
                fontWeight: msg.role === 'user' ? 700 : 400,
                whiteSpace: 'pre-wrap',
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {thinking && (
            <div style={{ alignSelf: 'flex-start' }}>
              <div style={{ fontSize: 9, color: C.muted, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>PulseOS AI</div>
              <div style={{ background: C.bg, border: `1px solid ${C.border}`, padding: '10px 13px', borderRadius: '12px 12px 12px 3px', fontSize: 12, color: C.muted }}>
                Analyzing your data...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div style={{ padding: '12px 16px 16px', borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 0, border: `1px solid ${C.border}`, borderRadius: 9, overflow: 'hidden', background: C.bg }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMsg()}
              placeholder="Ask about your analytics..."
              style={{ flex: 1, background: 'transparent', border: 'none', padding: '10px 13px', color: C.text, fontSize: 12, fontFamily: 'Space Mono, monospace', outline: 'none' }}
            />
            <button onClick={sendMsg} disabled={thinking || !input.trim()} style={{ background: input.trim() ? C.accent : C.border, border: 'none', padding: '0 16px', cursor: input.trim() ? 'pointer' : 'default', color: input.trim() ? '#000' : C.muted, fontSize: 14, fontWeight: 700, transition: 'background 0.15s' }}>→</button>
          </div>
          <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['Best platform?', 'Growth tips', 'Post timing', 'Viral potential'].map(q => (
              <button key={q} onClick={() => { setInput(q); }} style={{ background: C.accentDim, border: `1px solid ${C.accent}33`, borderRadius: 20, padding: '4px 10px', fontSize: 10, color: C.accent, cursor: 'pointer', fontFamily: 'Space Mono', transition: 'all 0.15s' }}>{q}</button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}