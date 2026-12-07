import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Star, Users, Sparkles } from 'lucide-react';
import api from '../api';
import Layout from '../components/Layout';
import SkillCard from '../components/SkillCard';
import RequestModal from '../components/RequestModal';
import { useAuth } from '../context/AuthContext';

export default function Instructor(){
  const {id}=useParams();
  const nav=useNavigate();
  const {user}=useAuth();
  const [person,setPerson]=useState(null);
  const [skills,setSkills]=useState([]);
  const [reviews,setReviews]=useState([]);
  const [rating,setRating]=useState(null);
  const [count,setCount]=useState(0);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [selected,setSelected]=useState(null);
  const [busy,setBusy]=useState(false);

  useEffect(()=>{
    Promise.all([
      api.get(`/profile/public/${id}`),
      api.get('/skills',{params:{owner:id}}),
      api.get(`/reviews/instructor/${id}`)
    ]).then(([p,s,r])=>{
      setPerson(p.data.user);
      setSkills(s.data.skills||[]);
      setReviews(r.data.reviews||[]);
      setRating(r.data.averageRating);
      setCount(r.data.reviewCount||0);
    }).catch(e=>setError(e.response?.data?.message||'We could not open this mentor profile. Please try again.'));
  },[id]);

  function beginRequest(skill){
    if(!user){nav('/login',{state:{from:`/instructor/${id}`}});return;}
    if(skill.owner?._id===user.id){setNotice("That's your own skill. You can manage it from your dashboard.");return;}
    setSelected(skill);
  }

  async function sendRequest(payload){
    setBusy(true);
    setNotice('');
    try{
      await api.post('/requests',payload);
      setSelected(null);
      setNotice('Your learning request is on its way. Keep an eye on your updates.');
    }catch(e){
      setNotice(e.response?.data?.message||'Your request could not be sent. Please try again.');
    }finally{setBusy(false);}
  }

  return <Layout>
    <div className="page-wrap instructor-page">
      <Link to="/skills" className="back-link"><ArrowLeft size={15}/> Back to discover</Link>
      {error&&<div className="notice">{error}</div>}
      {notice&&<div className="notice">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
      {person&&<>
        <section className="instructor-hero panel">
          <span className="profile-avatar">{person.name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span>
          <div className="instructor-intro">
            <span className="eyebrow">YOUR PEER MENTOR</span>
            <h1>{person.name}</h1>
            <p className="instructor-meta">{[person.branch,person.year].filter(Boolean).join(' · ')||'SkillBridge community member'}</p>
            <p>{person.bio||'A fellow learner with something valuable to share.'}</p>
            <div className="instructor-proof">
              {rating&&<span><Star size={14} fill="currentColor"/><b>{rating}</b><small>{count} learner reviews</small></span>}
              <span><BookOpen size={14}/><small>{skills.length} skills shared</small></span>
            </div>
          </div>
          <div className="instructor-stamp"><Users size={17}/><span>LEARN<br/>TOGETHER</span></div>
        </section>

        <section className="content-section instructor-content">
          <div className="section-heading">
            <div><span className="eyebrow">READY TO SHARE</span><h2>Skills you can learn</h2><p>Explore what this mentor can help you discover.</p></div>
          </div>
          {skills.length?<div className="skills-grid">{skills.map(s=><SkillCard key={s._id} skill={s} onRequest={beginRequest}/>)}</div>:
            <div className="empty-state"><BookOpen/><b>No active skills just yet.</b><p>Check back later—this mentor may add something new.</p><Link className="btn btn-outline" to="/skills">Explore all skills</Link></div>}
        </section>

        <section className="content-section instructor-content instructor-reviews">
          <div className="section-heading">
            <div><span className="eyebrow">KIND WORDS FROM LEARNERS</span><h2>Learner notes</h2><p>Feedback shared after completed sessions.</p></div>
          </div>
          {reviews.length?<div className="review-list">{reviews.map(r=><article className="review-card" key={r._id}>
            <div className="review-card-top"><b>{r.reviewer?.name||'Student'}</b><span className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span></div>
            <p>{r.comment||'A helpful session, shared by a fellow learner.'}</p>
            <small>{r.skill?.title} · {new Date(r.createdAt).toLocaleDateString()}</small>
          </article>)}</div>:
            <div className="empty-state"><Sparkles/><b>The first learner note is yet to arrive.</b><p>Every great learning connection starts somewhere.</p></div>}
        </section>
      </>}
      <RequestModal skill={selected} onClose={()=>setSelected(null)} onSubmit={sendRequest} busy={busy}/>
    </div>
  </Layout>;
}
