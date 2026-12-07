import { useEffect, useState } from 'react';
import { Users, BookOpen, Send, CheckCircle2, Star, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../api';
import Layout from '../components/Layout';

export default function Admin(){
  const [stats,setStats]=useState(null);
  const [error,setError]=useState('');
  const [loading,setLoading]=useState(true);

  useEffect(()=>{
    api.get('/admin/stats')
      .then(r=>setStats(r.data.stats))
      .catch(e=>setError(e.response?.data?.message||'We could not load the community overview. Please try again.'))
      .finally(()=>setLoading(false));
  },[]);

  const cards=[
    ['Community members','users',Users,'People who have joined SkillBridge'],
    ['Skills on offer','skills',BookOpen,'Ways to learn from one another'],
    ['Learning connections','requests',Send,'Requests shared between members'],
    ['Sessions completed','completed',CheckCircle2,'Learning moments brought to life'],
    ['Learner notes','reviews',Star,'Feedback from completed sessions']
  ];

  return <Layout>
    <div className="page-wrap admin-page">
      <header className="admin-welcome">
        <div>
          <span className="eyebrow"><Sparkles size={13}/> SKILLBRIDGE CONTROL ROOM</span>
          <h1>The community <em>at a glance.</em></h1>
          <p>A clear snapshot of the people sharing skills and building connections.</p>
        </div>
        <span className="admin-seal"><ShieldCheck size={21}/><small>ADMIN<br/>SPACE</small></span>
      </header>

      {error&&<div className="notice">{error}</div>}

      {loading?<div className="empty-state">Gathering the community picture…</div>:
        stats?<div className="admin-stats admin-stats-modern">
          {cards.map(([label,key,Icon,detail])=><article className="admin-stat-card" key={key}>
            <span className="admin-stat-icon"><Icon size={19}/></span>
            <small>{label}</small>
            <b>{stats[key]??0}</b>
            <p>{detail}</p>
          </article>)}
        </div>:
        <div className="empty-state"><ShieldCheck/><b>We couldn't load the overview.</b><p>Refresh the page to try again.</p></div>
      }

      <div className="admin-note"><ShieldCheck/><span><b>Private admin space</b><small> This dashboard is available only to accounts with administrator access.</small></span></div>
    </div>
  </Layout>;
}
