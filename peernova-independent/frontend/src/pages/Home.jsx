import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Code2, Palette, Calculator, Music2, Users, Sparkles, Zap, CheckCircle2, Compass, GraduationCap } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api';
import Layout from '../components/Layout';

const categories = [
  { name: 'Technology', detail: 'Coding, AI & digital skills', icon: Code2, tone: 'violet' },
  { name: 'Design', detail: 'UI/UX, graphics & creativity', icon: Palette, tone: 'coral' },
  { name: 'Academics', detail: 'Math, science & study help', icon: Calculator, tone: 'mint' },
  { name: 'Creative arts', detail: 'Music, photography & more', icon: Music2, tone: 'gold' },
];

export default function Home() {
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    api.get('/skills')
      .then(r => setSkills((r.data.skills || []).slice(0, 3)))
      .catch(() => setSkills([]));
  }, []);

  return <Layout>
    <section className="hero hero-modern">
      <div className="hero-copy">
        <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> YOUR CAMPUS, YOUR CLASSROOM</div>
        <h1>Turn what you know into <em>someone's next big thing.</em></h1>
        <p>Find your people, pick up practical skills, and pass your own knowledge forward. Growth feels different when you do it together.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary btn-lg" to="/skills">Explore the community <ArrowRight size={17}/></Link>
          <Link className="btn btn-hero-ghost btn-lg" to="/register">Become a mentor <ArrowUpRight size={16}/></Link>
        </div>
        <div className="hero-proof">
          <span className="hero-proof-icon"><Users size={17}/></span>
          <span><b>Learn with people, not just playlists.</b><small>Real peer-to-peer knowledge sharing.</small></span>
        </div>
      </div>

      <div className="hero-visual hero-visual-modern">
        <div className="hero-orbit hero-orbit-one" />
        <div className="hero-orbit hero-orbit-two" />
        <div className="hero-tile hero-tile-modern">
          <div className="tile-top"><span className="tile-bolt"><Zap size={20} fill="currentColor"/></span><span className="live"><i/> THE SKILLBRIDGE WAY</span></div>
          <span className="tile-kicker">A LITTLE KNOWLEDGE GOES A LONG WAY</span>
          <h2>Your next skill is one <span>good connection</span> away.</h2>
          <div className="tile-list">
            <div><Code2/><span><b>Build something real</b><small>Learn by doing, side by side</small></span><ArrowUpRight/></div>
            <div><Palette/><span><b>See a new perspective</b><small>Make room for creative ideas</small></span><ArrowUpRight/></div>
            <div><BookOpen/><span><b>Make hard things click</b><small>Get help from a fellow learner</small></span><ArrowUpRight/></div>
          </div>
        </div>
        <div className="floating-note floating-note-modern"><span><GraduationCap size={19}/></span><div><b>Learn it. Live it. Pass it on.</b><small>Everyone starts with something to share.</small></div></div>
        <Sparkles className="hero-spark" size={25}/>
        <span className="hero-orbit-label">LEARN · SHARE · GROW</span>
      </div>
    </section>

    <section className="steps-strip steps-strip-modern">
      <div><b>01</b><span>Discover a skill</span></div>
      <div><b>02</b><span>Meet a peer mentor</span></div>
      <div><b>03</b><span>Learn by sharing</span></div>
      <div className="strip-last">Small connections. Big momentum. <ArrowRight size={17}/></div>
    </section>

    <section className="content-section content-section-modern">
      <div className="section-heading">
        <div><span className="eyebrow">FIND YOUR NEXT THING</span><h2>Curiosity looks good on you.</h2><p>Start with what interests you. Your next skill could be closer than you think.</p></div>
        <Link className="text-link" to="/skills">Browse every skill <ArrowUpRight size={16}/></Link>
      </div>
      <div className="category-grid category-grid-modern">
        {categories.map(item => <Link key={item.name} className={`category-card category-card-modern tone-${item.tone}`} to={`/skills?category=${encodeURIComponent(item.name)}`}>
          <span className="category-icon"><item.icon size={23}/></span>
          <span className="category-kicker">EXPLORE</span>
          <b>{item.name}</b><small>{item.detail}</small>
          <span className="category-explore">Explore <ArrowUpRight size={14}/></span>
        </Link>)}
      </div>
    </section>

    <section className="content-section featured-section featured-section-modern">
      <div className="section-heading">
        <div><span className="eyebrow">GOOD THINGS START HERE</span><h2>Skills worth sharing.</h2><p>Real listings from the community. Find something you want to learn.</p></div>
        <Link className="text-link" to="/skills">Explore the catalogue <ArrowUpRight size={16}/></Link>
      </div>
      {skills.length ? <div className="featured-grid featured-grid-modern">
        {skills.map((skill, index) => <Link className={`featured-skill featured-skill-modern featured-tone-${index + 1}`} to="/skills" key={skill._id}>
          <span className="tag-category">{skill.category}</span><h3>{skill.title}</h3><p>{skill.description}</p>
          <small>Shared by {skill.owner?.name || 'a campus mentor'} <ArrowUpRight size={14}/></small>
        </Link>)}
      </div> : <div className="first-skill first-skill-modern">
        <span className="first-skill-icon"><Sparkles size={21}/></span>
        <div><b>The first skills are waiting to be shared.</b><span>Be one of the first to add something useful to your campus catalogue.</span></div>
        <Link to="/register">Start the exchange <ArrowRight size={15}/></Link>
      </div>}
    </section>

    <section className="momentum-section">
      <div className="momentum-copy">
        <span className="eyebrow momentum-eyebrow">NOT ANOTHER ENDLESS FEED</span>
        <h2>Come back with a <em>purpose.</em></h2>
        <p>Find a skill to learn. Share one you already know. Keep your requests, sessions and learning connections together in one place.</p>
      </div>
      <div className="momentum-actions">
        <Link to="/skills" className="momentum-action"><span className="momentum-icon momentum-icon-violet"><Compass size={19}/></span><span><b>Find your next skill</b><small>Explore what your peers can teach</small></span><ArrowUpRight size={17}/></Link>
        <Link to="/register" className="momentum-action"><span className="momentum-icon momentum-icon-coral"><Zap size={19}/></span><span><b>Share what you know</b><small>Turn your strengths into someone's start</small></span><ArrowUpRight size={17}/></Link>
      </div>
    </section>

    <section className="join-banner join-banner-modern">
      <div className="join-icon"><Zap fill="currentColor" size={25}/></div>
      <div><span className="eyebrow">YOUR KNOWLEDGE HAS VALUE</span><h2>Know something? <em>Pass it on.</em></h2><p>Help a classmate learn a skill you love. Teaching is learning, too.</p></div>
      <Link className="btn btn-primary" to="/register">Join SkillBridge <ArrowRight size={16}/></Link>
    </section>

    <section className="values-row values-row-modern">
      <div><CheckCircle2/><b>Peer-powered learning</b><small>Learn from people who understand your campus.</small></div>
      <div><CheckCircle2/><b>Everyone can be a mentor</b><small>Your experience might be exactly what someone needs.</small></div>
      <div><CheckCircle2/><b>Grow beyond the classroom</b><small>Build confidence, connections and practical skills.</small></div>
    </section>
  </Layout>;
}
