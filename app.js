'use strict';

const DISCORD_INVITE = 'https://discord.gg/RJAdQFchu';
const STORAGE_KEY = 'ravencore-site-v2';
const DEFAULT_DATA = {
  members: [
    {id:'m1',name:'NIGHTFALL',handle:'@nightfall',rank:'LEGEND',game:'GTA V RP',initials:'N'},
    {id:'m2',name:'VOID WALKER',handle:'@voidwalker',rank:'VETERAN',game:'MINECRAFT',initials:'V'},
    {id:'m3',name:'RAVEN X',handle:'@ravenx',rank:'NIGHT RAVEN',game:'GTA V RP',initials:'R'},
    {id:'m4',name:'PIXEL KING',handle:'@pixelking',rank:'RAVEN',game:'MINECRAFT',initials:'P'}
  ],
  events: [
    {id:'e1',day:'22',month:'NOV',year:'2026',type:'COMMUNITY NIGHT',title:'THE AFTER-HOURS LOBBY',description:'Squad up, jump between games and meet the rest of the flock.',time:'8:30 PM IST',game:'ALL GAMES',status:'UPCOMING'},
    {id:'e2',day:'29',month:'NOV',year:'2026',type:'BUILD CHALLENGE',title:'BLOCK BY BLOCK',description:'A Minecraft creative challenge. Bring your wildest build idea.',time:'7:00 PM IST',game:'MINECRAFT',status:'UPCOMING'},
    {id:'e3',day:'06',month:'DEC',year:'2026',type:'ROLEPLAY EVENT',title:'CITY AFTER DARK',description:'A community roleplay session. Create a character and make a story.',time:'9:00 PM IST',game:'GTA V RP',status:'UPCOMING'}
  ],
  scores: [
    {id:'s1',name:'NIGHTFALL',rank:'LEGEND',season:2840,alltime:12640,initials:'N'},
    {id:'s2',name:'VOID WALKER',rank:'VETERAN',season:2410,alltime:11380,initials:'V'},
    {id:'s3',name:'RAVEN X',rank:'NIGHT RAVEN',season:1980,alltime:9780,initials:'R'},
    {id:'s4',name:'PIXEL KING',rank:'RAVEN',season:1640,alltime:8240,initials:'P'}
  ],
  servers: {
    minecraft:{address:'',endpoint:'',manual:'unknown',players:null,maxPlayers:null,version:'',motd:'',source:'none'},
    gta:{address:'',endpoint:'',manual:'unknown',players:null,maxPlayers:null,version:'',motd:'',source:'none'}
  }
};

let data = loadData();
let activeMemberFilter = 'all';
let activeBoard = 'season';
let activeAdminTab = 'overview';
let toastTimer;

function clone(value){ return JSON.parse(JSON.stringify(value)); }
function loadData(){
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return clone(DEFAULT_DATA);
    const parsed = JSON.parse(saved);
    return {
      members: Array.isArray(parsed.members) ? parsed.members : clone(DEFAULT_DATA.members),
      events: Array.isArray(parsed.events) ? parsed.events : clone(DEFAULT_DATA.events),
      scores: Array.isArray(parsed.scores) ? parsed.scores : clone(DEFAULT_DATA.scores),
      servers: {...clone(DEFAULT_DATA.servers), ...(parsed.servers || {})}
    };
  } catch (error) { console.warn('RAVENCORE data could not be loaded:', error); return clone(DEFAULT_DATA); }
}
function saveData(){
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; }
  catch (error) { console.error(error); showToast('Could not save. Browser storage may be full or disabled.'); return false; }
}
function escapeHTML(value=''){
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function showToast(message){
  const toast = document.getElementById('toast');
  toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2700);
}
function renderStats(){
  document.querySelector('[data-stat="members"]').textContent = String(data.members.length).padStart(2,'0');
  document.querySelector('[data-stat="events"]').textContent = String(data.events.filter(e => e.status === 'UPCOMING').length).padStart(2,'0');
}
function renderMembers(){
  const query = document.getElementById('memberSearch').value.trim().toLowerCase();
  const list = data.members.filter(member => {
    const matchesFilter = activeMemberFilter === 'all' || member.rank.toUpperCase() === activeMemberFilter;
    const haystack = `${member.name} ${member.handle} ${member.rank} ${member.game}`.toLowerCase();
    return matchesFilter && haystack.includes(query);
  });
  const grid = document.getElementById('memberGrid');
  if (!list.length){ grid.innerHTML = '<div class="empty-state">NO MEMBERS MATCH THAT SEARCH.</div>'; return; }
  grid.innerHTML = list.map((member,index) => `
    <article class="member-card">
      <div class="member-top"><div class="member-avatar">${escapeHTML(member.initials || member.name.slice(0,1))}</div><span class="member-rank">${escapeHTML(member.rank)}</span></div>
      <div><h3 class="member-name">${escapeHTML(member.name)}</h3><span class="member-handle">${escapeHTML(member.handle || '')}</span></div>
      <div class="member-bottom"><span>${escapeHTML(member.game || 'COMMUNITY')}</span><b>RC / ${String(index+1).padStart(2,'0')}</b></div>
    </article>`).join('');
}
function renderEvents(){
  const events = [...data.events].sort((a,b) => `${a.year}${a.month}${a.day}`.localeCompare(`${b.year}${b.month}${b.day}`));
  const root = document.getElementById('eventList');
  if (!events.length){ root.innerHTML = '<div class="empty-state">NO EVENTS HAVE BEEN ANNOUNCED YET. CHECK DISCORD FOR UPDATES.</div>'; return; }
  root.innerHTML = events.map(event => `
    <article class="event-row">
      <div class="event-date"><strong>${escapeHTML(event.day)}</strong><span>${escapeHTML(event.month)} / ${escapeHTML(event.year)}</span></div>
      <div class="event-main"><span class="event-type">${escapeHTML(event.type)}</span><h3>${escapeHTML(event.title)}</h3><p>${escapeHTML(event.description)}</p></div>
      <div class="event-meta"><span>${escapeHTML(event.time)}</span><br><span>${escapeHTML(event.game)}</span><br><span>${escapeHTML(event.status)}</span></div>
      <a class="event-action" href="${DISCORD_INVITE}" target="_blank" rel="noopener noreferrer">GET DETAILS ↗</a>
    </article>`).join('');
}
function renderLeaderboard(){
  const sorted = [...data.scores].sort((a,b) => Number(b[activeBoard] || 0) - Number(a[activeBoard] || 0));
  const root = document.getElementById('leaderboardRows');
  if (!sorted.length){ root.innerHTML = '<div class="empty-state">THE SCOREBOARD IS WAITING FOR ITS FIRST LEGEND.</div>'; return; }
  root.innerHTML = sorted.map((score,index) => `
    <div class="leader-row"><div class="leader-player"><span class="leader-rank ${index < 3 ? 'top' : ''}">${String(index+1).padStart(2,'0')}</span><span class="leader-avatar">${escapeHTML(score.initials || score.name.slice(0,1))}</span><span class="leader-name"><strong>${escapeHTML(score.name)}</strong><small>${escapeHTML(score.rank || 'PLAYER')}</small></span></div><strong class="leader-score">${Number(score[activeBoard] || 0).toLocaleString('en-IN')}</strong></div>`).join('');
}
function statusText(server){
  if (server.source === 'api') return server.online ? 'LIVE · ONLINE' : 'LIVE · OFFLINE';
  if (server.manual === 'online') return 'MANUAL · ONLINE';
  if (server.manual === 'offline') return 'MANUAL · OFFLINE';
  if (server.manual === 'maintenance') return 'MANUAL · MAINTENANCE';
  return server.endpoint ? 'WAITING FOR LIVE CHECK' : 'STATUS NOT CONFIGURED';
}
function renderServer(key){
  const server = data.servers[key];
  const label = key === 'minecraft' ? 'minecraft' : 'gta';
  const pill = document.querySelector(`[data-server-pill="${label}"]`);
  const card = document.querySelector(`[data-server-card="${label}"]`);
  const address = document.querySelector(`[data-server-address="${label}"]`);
  const state = statusText(server);
  let stateClass = server.source === 'api' ? (server.online ? 'online' : 'offline') : server.manual;
  if (!['online','offline','maintenance'].includes(stateClass)) stateClass = 'unknown';
  pill.className = `server-pill ${stateClass}`;
  pill.querySelector('b').textContent = server.source === 'api' ? (server.online ? 'LIVE ONLINE' : 'LIVE OFFLINE') : stateClass === 'unknown' ? 'NOT CONFIGURED' : `MANUAL ${stateClass.toUpperCase()}`;
  address.textContent = server.address || (key === 'minecraft' ? 'Server address not added' : 'Server connection not added');
  card.querySelector('.server-state').textContent = state;
  card.querySelector('.server-players').innerHTML = `${server.players == null ? '—' : Number(server.players).toLocaleString('en-IN')} <small>PLAYERS${server.maxPlayers == null ? '' : ` / ${Number(server.maxPlayers).toLocaleString('en-IN')}`}</small>`;
  const indicator = card.querySelector('.status-indicator');
  indicator.className = `status-indicator ${stateClass}`;
}
function renderAll(){ renderStats(); renderMembers(); renderEvents(); renderLeaderboard(); renderServer('minecraft'); renderServer('gta'); }

// Optional public JSON endpoint contract: { online: boolean, players: number, maxPlayers: number, version: string, motd: string }
function readPath(object, paths){
  for (const path of paths){
    const value = path.split('.').reduce((current,key) => current && current[key] !== undefined ? current[key] : undefined, object);
    if (value !== undefined && value !== null) return value;
  }
  return null;
}
async function refreshServer(key, quiet=false){
  const server = data.servers[key];
  if (!server.endpoint){ renderServer(key); return; }
  try {
    const response = await fetch(server.endpoint, {cache:'no-store', headers:{'Accept':'application/json'}});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    const onlineValue = readPath(payload,['online','isOnline','status.online','data.online']);
    if (typeof onlineValue !== 'boolean') throw new Error('Endpoint JSON must include an online boolean.');
    const current = readPath(payload,['players.online','players.current','players','playerCount','data.players.online']);
    const max = readPath(payload,['players.max','maxPlayers','data.players.max']);
    server.online = onlineValue;
    server.players = typeof current === 'number' ? current : (current && typeof current === 'object' ? Number(current.online ?? current.current ?? 0) : null);
    server.maxPlayers = typeof max === 'number' ? max : null;
    server.version = String(readPath(payload,['version','data.version']) || '');
    server.motd = String(readPath(payload,['motd','data.motd']) || '');
    server.source = 'api';
    renderServer(key); saveData();
    if (!quiet) showToast(`${key === 'minecraft' ? 'Minecraft' : 'GTA'} live status refreshed.`);
  } catch(error){
    console.warn(`${key} status check failed:`, error);
    server.source = 'error'; server.online = false; renderServerError(key, error.message);
    if (!quiet) showToast(`${key.toUpperCase()} status check failed. Check endpoint/CORS.`);
  }
}
function renderServerError(key, reason){
  const card = document.querySelector(`[data-server-card="${key}"]`);
  card.querySelector('.server-state').textContent = `LIVE CHECK FAILED · ${reason}`;
  card.querySelector('.status-indicator').className = 'status-indicator unknown';
  const pill = document.querySelector(`[data-server-pill="${key}"]`);
  pill.className = 'server-pill unknown'; pill.querySelector('b').textContent = 'CHECK FAILED';
}
async function refreshAllServers(quiet=true){
  await Promise.all(['minecraft','gta'].map(key => refreshServer(key,quiet)));
}

// Mobile navigation
const mobileToggle = document.getElementById('mobileToggle');
const mainNav = document.getElementById('mainNav');
mobileToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  mobileToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open'); mobileToggle.setAttribute('aria-expanded','false');
}));
// Reveal elements only when motion is allowed.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting){ entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), {threshold:.12});
  document.querySelectorAll('.reveal,.reveal-card').forEach(el => observer.observe(el));
} else { document.querySelectorAll('.reveal,.reveal-card').forEach(el => el.classList.add('visible')); }
// Member filtering
 document.getElementById('memberSearch').addEventListener('input', renderMembers);
document.getElementById('memberFilters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]'); if (!button) return;
  activeMemberFilter = button.dataset.filter;
  document.querySelectorAll('.filter-pill').forEach(item => item.classList.toggle('active', item === button));
  renderMembers();
});
// Leaderboard tabs
document.querySelectorAll('[data-board]').forEach(button => button.addEventListener('click', () => {
  activeBoard = button.dataset.board;
  document.querySelectorAll('[data-board]').forEach(item => item.classList.toggle('active', item === button));
  renderLeaderboard();
}));

// Admin drawer and local CRUD
const adminPanel = document.getElementById('adminPanel');
const adminBackdrop = document.getElementById('adminBackdrop');
function openAdmin(){
  adminBackdrop.hidden = false; adminPanel.classList.add('open'); adminPanel.removeAttribute('inert'); adminPanel.setAttribute('aria-hidden','false'); document.body.classList.add('admin-open'); renderAdmin(); document.getElementById('adminClose').focus();
}
function closeAdmin(){
  adminPanel.classList.remove('open'); adminPanel.setAttribute('inert',''); adminPanel.setAttribute('aria-hidden','true'); adminBackdrop.hidden = true; document.body.classList.remove('admin-open'); document.getElementById('adminOpen').focus();
}
document.getElementById('adminOpen').addEventListener('click',openAdmin);
document.getElementById('adminClose').addEventListener('click',closeAdmin);
adminBackdrop.addEventListener('click',closeAdmin);
document.addEventListener('keydown',event => { if(event.key === 'Escape' && adminPanel.classList.contains('open')) closeAdmin(); });
document.querySelector('.admin-tabs').addEventListener('click',event => {
  const tab = event.target.closest('[data-admin-tab]'); if(!tab) return;
  activeAdminTab = tab.dataset.adminTab;
  document.querySelectorAll('[data-admin-tab]').forEach(item => item.classList.toggle('active',item===tab)); renderAdmin();
});
function adminShell(){
  return `<div class="admin-metrics"><div class="admin-metric"><strong>${data.members.length}</strong><span>MEMBERS</span></div><div class="admin-metric"><strong>${data.events.length}</strong><span>EVENTS</span></div><div class="admin-metric"><strong>${data.scores.length}</strong><span>RANKED PLAYERS</span></div></div>`;
}
function renderAdmin(){
  const root = document.getElementById('adminContent');
  if(activeAdminTab==='overview'){
    root.innerHTML = `${adminShell()}<h3 class="admin-section-title">QUICK ACTIONS</h3><div class="admin-actions"><button class="admin-btn" data-admin-go="events">MANAGE EVENTS</button><button class="admin-btn secondary" data-admin-go="members">MANAGE MEMBERS</button><button class="admin-btn secondary" data-admin-go="servers">SERVER SETTINGS</button></div><h3 class="admin-section-title">BACKUP YOUR CONTENT</h3><p class="admin-help">Export a JSON backup before clearing browser data or moving to another machine. Import replaces the current local content.</p><div class="admin-actions"><button class="admin-btn" id="exportData">EXPORT JSON</button><label class="admin-btn secondary" for="importData">IMPORT JSON</label><input id="importData" type="file" accept="application/json,.json" hidden><button class="admin-btn danger" id="resetData">RESET DEMO DATA</button></div>`;
  } else if(activeAdminTab==='events'){
    root.innerHTML = `<h3 class="admin-section-title">ADD AN EVENT</h3><form id="eventForm" class="admin-form"><div class="admin-field"><label>EVENT TITLE</label><input name="title" required maxlength="70" placeholder="MIDNIGHT MAYHEM"></div><div class="admin-field"><label>EVENT TYPE</label><input name="type" required maxlength="30" placeholder="COMMUNITY NIGHT"></div><div class="admin-field"><label>DAY</label><input name="day" required maxlength="2" placeholder="22"></div><div class="admin-field"><label>MONTH</label><input name="month" required maxlength="3" placeholder="NOV"></div><div class="admin-field"><label>YEAR</label><input name="year" required maxlength="4" value="2026"></div><div class="admin-field"><label>TIME</label><input name="time" required placeholder="8:30 PM IST"></div><div class="admin-field"><label>GAME</label><select name="game"><option>ALL GAMES</option><option>MINECRAFT</option><option>GTA V RP</option></select></div><div class="admin-field"><label>STATUS</label><select name="status"><option>UPCOMING</option><option>COMPLETED</option><option>CANCELLED</option></select></div><div class="admin-field full"><label>DESCRIPTION</label><textarea name="description" maxlength="180" placeholder="What is happening at this event?"></textarea></div><div class="admin-field full"><button class="admin-btn">SAVE EVENT</button></div></form><h3 class="admin-section-title">CURRENT EVENTS (${data.events.length})</h3><div class="admin-list">${data.events.map(e=>`<div class="admin-list-row"><div><strong>${escapeHTML(e.title)}</strong><small>${escapeHTML(e.day)} ${escapeHTML(e.month)} ${escapeHTML(e.year)} · ${escapeHTML(e.status)}</small></div><button data-delete-event="${escapeHTML(e.id)}">DELETE</button></div>`).join('') || '<p class="admin-help">No events yet.</p>'}</div>`;
  } else if(activeAdminTab==='members'){
    root.innerHTML = `<h3 class="admin-section-title">ADD A MEMBER</h3><form id="memberForm" class="admin-form"><div class="admin-field"><label>DISPLAY NAME</label><input name="name" required maxlength="26" placeholder="PLAYER NAME"></div><div class="admin-field"><label>HANDLE</label><input name="handle" maxlength="30" placeholder="@discord-name"></div><div class="admin-field"><label>RANK</label><select name="rank"><option>INITIATE</option><option>RAVEN</option><option>NIGHT RAVEN</option><option>VETERAN</option><option>LEGEND</option><option>ELITE</option></select></div><div class="admin-field"><label>MAIN GAME</label><select name="game"><option>MINECRAFT</option><option>GTA V RP</option><option>COMMUNITY</option></select></div><div class="admin-field full"><button class="admin-btn">ADD MEMBER</button></div></form><h3 class="admin-section-title">MEMBER DIRECTORY (${data.members.length})</h3><div class="admin-list">${data.members.map(m=>`<div class="admin-list-row"><div><strong>${escapeHTML(m.name)}</strong><small>${escapeHTML(m.rank)} · ${escapeHTML(m.game)}</small></div><button data-delete-member="${escapeHTML(m.id)}">DELETE</button></div>`).join('') || '<p class="admin-help">No members yet.</p>'}</div><h3 class="admin-section-title">LEADERBOARD SCORES</h3><p class="admin-help">Edit scores through the player score editor below. Values are sample points and are not connected to game APIs.</p><div class="admin-list">${data.scores.map(s=>`<div class="admin-list-row"><div><strong>${escapeHTML(s.name)}</strong><small>Season: ${Number(s.season)} · All time: ${Number(s.alltime)}</small></div><button data-edit-score="${escapeHTML(s.id)}">EDIT</button></div>`).join('') || '<p class="admin-help">No ranked players yet.</p>'}</div>`;
  } else if(activeAdminTab==='servers'){
    root.innerHTML = `<h3 class="admin-section-title">SERVER CONNECTIONS</h3><p class="admin-help">Add your server address for display and, optionally, a public JSON status endpoint. The endpoint must allow browser CORS requests and return an <code>online</code> boolean. Example: <code>{"online":true,"players":{"online":12,"max":50}}</code>. Do not paste private API keys here.</p>${['minecraft','gta'].map(key=>{const s=data.servers[key];return `<form class="admin-server-form" data-server-form="${key}"><h3 class="admin-section-title">${key==='minecraft'?'MINECRAFT':'GTA V ROLEPLAY'}</h3><div class="admin-form"><div class="admin-field full"><label>PUBLIC SERVER ADDRESS</label><input name="address" value="${escapeHTML(s.address||'')}" placeholder="play.example.net:25565"></div><div class="admin-field full"><label>PUBLIC JSON STATUS ENDPOINT (OPTIONAL)</label><input name="endpoint" type="url" value="${escapeHTML(s.endpoint||'')}" placeholder="https://status.example.com/server.json"></div><div class="admin-field"><label>MANUAL STATUS (ONLY USED WITHOUT AN ENDPOINT)</label><select name="manual"><option value="unknown" ${s.manual==='unknown'?'selected':''}>NOT CONFIGURED</option><option value="online" ${s.manual==='online'?'selected':''}>ONLINE</option><option value="offline" ${s.manual==='offline'?'selected':''}>OFFLINE</option><option value="maintenance" ${s.manual==='maintenance'?'selected':''}>MAINTENANCE</option></select></div><div class="admin-field"><label>MANUAL PLAYER COUNT (OPTIONAL)</label><input name="players" type="number" min="0" value="${s.players==null?'':Number(s.players)}" placeholder="0"></div><div class="admin-field full"><button class="admin-btn">SAVE ${key.toUpperCase()} SETTINGS</button> <button type="button" class="admin-btn secondary" data-refresh-server="${key}">TEST LIVE ENDPOINT</button></div></div></form>`;}).join('')}<h3 class="admin-section-title">AUTOMATIC REFRESH</h3><label class="admin-check"><input id="autoRefresh" type="checkbox" checked> Refresh configured endpoints every 60 seconds while this page is open</label><p class="admin-help">For Minecraft, a proxy/backend may be needed if your status provider blocks browser requests. For FiveM, use a small server-side status proxy for reliability. A browser-only website cannot safely hold private server credentials.</p>`;
  }
  bindAdminActions();
}
function bindAdminActions(){
  const eventForm=document.getElementById('eventForm'); if(eventForm) eventForm.addEventListener('submit',e=>{
    e.preventDefault();const f=new FormData(eventForm);data.events.push({id:crypto.randomUUID(),day:String(f.get('day')).padStart(2,'0'),month:String(f.get('month')).toUpperCase(),year:String(f.get('year')),type:String(f.get('type')).toUpperCase(),title:String(f.get('title')).toUpperCase(),description:String(f.get('description')||''),time:String(f.get('time')),game:String(f.get('game')),status:String(f.get('status'))});saveData();renderAll();renderAdmin();showToast('Event added to this browser.');
  });
  const memberForm=document.getElementById('memberForm'); if(memberForm) memberForm.addEventListener('submit',e=>{
    e.preventDefault();const f=new FormData(memberForm);const name=String(f.get('name')).trim().toUpperCase();data.members.push({id:crypto.randomUUID(),name,handle:String(f.get('handle')||''),rank:String(f.get('rank')),game:String(f.get('game')),initials:name.split(/\s+/).map(x=>x[0]).slice(0,2).join('')});data.scores.push({id:crypto.randomUUID(),name,rank:String(f.get('rank')),season:0,alltime:0,initials:name.slice(0,1)});saveData();renderAll();renderAdmin();showToast('Member added. Scores start at zero.');
  });
  document.querySelectorAll('[data-delete-event]').forEach(button=>button.addEventListener('click',()=>{data.events=data.events.filter(x=>x.id!==button.dataset.deleteEvent);saveData();renderAll();renderAdmin();showToast('Event removed.');}));
  document.querySelectorAll('[data-delete-member]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.deleteMember;const member=data.members.find(m=>m.id===id);data.members=data.members.filter(x=>x.id!==id);if(member)data.scores=data.scores.filter(x=>x.name!==member.name);saveData();renderAll();renderAdmin();showToast('Member removed.');}));
  document.querySelectorAll('[data-edit-score]').forEach(button=>button.addEventListener('click',()=>{
    const score=data.scores.find(s=>s.id===button.dataset.editScore);if(!score)return;const season=prompt(`Season points for ${score.name}:`,score.season);if(season===null)return;const alltime=prompt(`All-time points for ${score.name}:`,score.alltime);if(alltime===null)return;const n1=Number(season),n2=Number(alltime);if(!Number.isFinite(n1)||!Number.isFinite(n2)||n1<0||n2<0){showToast('Enter valid non-negative point values.');return;}score.season=Math.floor(n1);score.alltime=Math.floor(n2);saveData();renderAll();renderAdmin();showToast('Leaderboard score updated.');
  }));
  document.querySelectorAll('[data-server-form]').forEach(form=>form.addEventListener('submit',e=>{
    e.preventDefault();const key=form.dataset.serverForm;const f=new FormData(form);const server=data.servers[key];server.address=String(f.get('address')||'').trim();server.endpoint=String(f.get('endpoint')||'').trim();server.manual=String(f.get('manual'));const players=String(f.get('players')||'').trim();server.players=players===''?null:Math.max(0,Number(players));server.source='none';server.online=undefined;saveData();renderAll();renderAdmin();showToast(`${key.toUpperCase()} settings saved.`);
  }));
  document.querySelectorAll('[data-refresh-server]').forEach(button=>button.addEventListener('click',()=>refreshServer(button.dataset.refreshServer,false)));
  document.querySelectorAll('[data-admin-go]').forEach(button=>button.addEventListener('click',()=>{activeAdminTab=button.dataset.adminGo;document.querySelectorAll('[data-admin-tab]').forEach(t=>t.classList.toggle('active',t.dataset.adminTab===activeAdminTab));renderAdmin();}));
  const exportButton=document.getElementById('exportData');if(exportButton)exportButton.addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ravencore-content-backup.json';a.click();URL.revokeObjectURL(url);showToast('Backup exported.');
  });
  const importInput=document.getElementById('importData');if(importInput)importInput.addEventListener('change',async()=>{
    const file=importInput.files&&importInput.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());if(!parsed||!Array.isArray(parsed.members)||!Array.isArray(parsed.events)||!Array.isArray(parsed.scores)||!parsed.servers)throw new Error('Backup shape is invalid.');data={members:parsed.members,events:parsed.events,scores:parsed.scores,servers:{...clone(DEFAULT_DATA.servers),...parsed.servers}};saveData();renderAll();renderAdmin();showToast('Backup imported.');}catch(error){showToast(`Import failed: ${error.message}`);}finally{importInput.value='';}
  });
  const resetButton=document.getElementById('resetData');if(resetButton)resetButton.addEventListener('click',()=>{if(!confirm('Reset all local RAVENCORE content to the starter demo data?'))return;data=clone(DEFAULT_DATA);saveData();renderAll();renderAdmin();showToast('Starter demo data restored.');});
}

renderAll();
refreshAllServers(true);
let autoRefreshTimer=setInterval(()=>{
  const checkbox=document.getElementById('autoRefresh');
  if(!checkbox||checkbox.checked) refreshAllServers(true);
},60000);
window.addEventListener('beforeunload',()=>clearInterval(autoRefreshTimer));
window.RAVENCORE = {refreshAllServers, getLocalData:()=>clone(data)};
