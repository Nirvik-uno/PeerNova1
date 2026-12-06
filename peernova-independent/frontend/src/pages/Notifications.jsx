import { useEffect, useState } from 'react';
import { Bell, BookOpen, CheckCheck, Inbox, MessageCircle, Star } from 'lucide-react';
import api from '../api'; import Layout from '../components/Layout';
export default function Notifications(){
 const [items,setItems]=useState([]);const [unread,setUnread]=useState(0);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 async function load(){setLoading(true);try{const {data}=await api.get('/notifications');setItems(data.notifications);setUnread(data.unreadCount);}catch(e){setError(e.response?.data?.message||'Could not load notifications.');}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 async function markAll(){try{await api.patch('/notifications/read-all');load();}catch(e){setError(e.response?.data?.message||'Could not update notifications.');}}
 async function markOne(id){try{await api.patch(`/notifications/${id}/read`);load();}catch(e){setError(e.response?.data?.message||'Could not update notification.');}}
 const icon=t=>t==='review'?<Star size={17}/>:t==='request_update'?<CheckCheck size={17}/>:t==='request'?<MessageCircle size={17}/>:t==='session_update'?<BookOpen size={17}/>:<Bell size={17}/>;
 return <Layout><div className="page-wrap notifications-page"><div className="notifications-heading"><div><span className="eyebrow">STAY IN THE LOOP</span><h1>Notifications</h1><p>Updates about your learning connections and sessions.</p></div>{unread>0&&<button className="btn btn-outline" onClick={markAll}><CheckCheck size={15}/> Mark all read</button>}</div>{error&&<div className="notice">{error}<button onClick={load}>Retry</button></div>}{loading?<div className="empty-state">Loading notifications…</div>:items.length?<div className="notification-list">{items.map(item=><article key={item._id} className={item.read?'notification read':'notification unread'}><span className="notification-icon">{icon(item.type)}</span><div className="notification-copy"><b>{item.title}</b><p>{item.body}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div>{!item.read&&<button className="mark-read" onClick={()=>markOne(item._id)}>Mark read</button>}</article>)}</div>:<div className="empty-state"><Inbox size={28}/><b>All quiet for now.</b><p>When someone sends you a learning request or responds to one of yours, you'll see it here.</p></div>}</div></Layout>;
}
