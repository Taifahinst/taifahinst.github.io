/* Arabic Verb Lab — অ্যাকাউন্ট, লগইন ও আনলক (লেজি-লোড; শুরুতে লোড হয় না) */
(function(){
"use strict";
if(window.AVLUI)return;
const NUM="01518918666",WA="8801518918666",PRICE="৩০০/-";
const BANK={name:"SHARIFUL ISLAM",ac:"20501290204648104",br:"New Market Branch, Dhaka",bank:"Islami Bank Bangladesh Limited"};
const BASE=(window.AVL&&window.AVL.base)||"";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $=id=>document.getElementById(id);

/* ---------- Firebase (শুধু দরকার হলে) ---------- */
let fbP=null;
function fb(){return fbP||(fbP=new Promise((res,rej)=>{
  if(window.AVLFB)return res(window.AVLFB);
  const s=document.createElement("script");s.src=BASE+"avlfb.js?v=1";s.async=true;
  s.onload=()=>window.AVLFB?res(window.AVLFB):(fbP=null,rej(new Error("load")));
  s.onerror=()=>{fbP=null;rej(new Error("load"))};document.head.appendChild(s)}))}
function dev(){let d=null;try{d=localStorage.getItem("avlDev")}catch(e){}
  if(!d){d=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,10);try{localStorage.setItem("avlDev",d)}catch(e){}}return d}
function cache(){try{return JSON.parse(localStorage.getItem("avlAcc")||"null")}catch(e){return null}}
function setCache(a){try{a?localStorage.setItem("avlAcc",JSON.stringify(a)):localStorage.removeItem("avlAcc")}catch(e){}}
function waitUser(F){return new Promise(r=>{const u=F.onAuthStateChanged(F.auth,x=>{try{u()}catch(e){}r(x)})})}
async function syncUser(F,user,extra){
  const ref=F.doc(F.db,"users",user.uid);let s=await F.getDoc(ref);let d=s.exists()?s.data():null;
  if(!d){d={name:(extra&&extra.name)||user.displayName||"",phone:(extra&&extra.phone)||"",email:user.email||"",status:"pending",plan:"lifetime",createdAt:F.serverTimestamp(),devices:[dev()]};await F.setDoc(ref,d)}
  else{const ds=d.devices||[];if(!ds.includes(dev())){if(ds.length>=3){try{await F.updateDoc(ref,{tries:(d.tries||0)+1,lastTry:F.serverTimestamp()})}catch(x){}const e=new Error("devfull");e.code="devfull";throw e}
    await F.updateDoc(ref,{devices:F.arrayUnion(dev()),lastSeen:F.serverTimestamp()})}}
  const a={uid:user.uid,email:user.email||"",name:d.name||"",st:d.status||"pending",t:Date.now()};setCache(a);return a}
function errMsg(e){const c=(e&&e.code)||"";
  if(c==="devfull")return "এই অ্যাকাউন্ট ইতিমধ্যে ৩টি ডিভাইসে চালু আছে। নতুন ডিভাইসে চালাতে WhatsApp-এ জানান।";
  if(/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c))return "ইমেইল বা পাসওয়ার্ড মেলেনি।";
  if(/email-already-in-use/.test(c))return "এই ইমেইলে আগেই অ্যাকাউন্ট খোলা আছে — «লগইন» চাপুন।";
  if(/weak-password/.test(c))return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।";
  if(/invalid-email|missing-email/.test(c))return "ইমেইল ঠিকানাটি ঠিক নেই।";
  if(/missing-password/.test(c))return "পাসওয়ার্ড লিখুন।";
  if(/too-many-requests/.test(c))return "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
  if(/network|unavailable|load/.test(c)||(e&&/load|network|fetch/i.test(e.message||"")))return "ইন্টারনেট সংযোগ পাওয়া যায়নি। সংযোগ চালু করে আবার চেষ্টা করুন।";
  if(/permission/.test(c))return "সার্ভার অনুমতি দেয়নি। পরে আবার চেষ্টা করুন।";
  return "কিছু একটা সমস্যা হয়েছে"+(c?" ("+c+")":"")+"। আবার চেষ্টা করুন।"}
function reloadSoon(msg){try{(window.toast||console.log)(msg)}catch(e){}setTimeout(()=>location.reload(),1400)}

/* ---------- স্টাইল ---------- */
const CSS=`
#avlsh{position:fixed;inset:0;z-index:99999;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,30,25,.55);font-family:"Noto Sans Bengali",system-ui,sans-serif;animation:avlf .18s ease-out}
@keyframes avlf{from{opacity:0}to{opacity:1}}@keyframes avlu{from{transform:translateY(24px)}to{transform:none}}
#avlsh .avc{background:#fff;color:#1d2b28;width:100%;max-width:460px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:18px 18px 22px;box-shadow:0 -8px 30px rgba(0,0,0,.25);animation:avlu .2s ease-out;-webkit-overflow-scrolling:touch}
@media(min-width:600px){#avlsh{align-items:center}#avlsh .avc{border-radius:20px}}
#avlsh .avh{display:flex;align-items:center;gap:10px;margin-bottom:6px}#avlsh .avh h3{flex:1;margin:0;font-size:19px;color:#2E6B5E}
#avlsh .avx{border:0;background:#F1F3F4;width:34px;height:34px;border-radius:50%;font-size:18px;color:#444;cursor:pointer}
#avlsh .avr{margin:2px 0 12px;color:#55625f;font-size:14px}
#avlsh .avp{background:linear-gradient(135deg,#2E6B5E,#3F6E94);color:#fff;border-radius:16px;padding:14px 16px;display:flex;align-items:center;gap:12px;margin-bottom:12px}
#avlsh .avp b{font-size:30px;line-height:1}#avlsh .avp small{display:block;opacity:.9;font-size:13px}#avlsh .avp .pl{font-size:12px;background:rgba(255,255,255,.18);padding:3px 10px;border-radius:99px;display:inline-block;margin-bottom:6px;white-space:nowrap}#avlsh .avp>div:first-child{flex:none;display:flex;flex-direction:column;align-items:flex-start}
#avlsh ul.avi{margin:0 0 12px;padding:0;list-style:none;display:grid;gap:5px;font-size:14px}#avlsh ul.avi li{padding-left:22px;position:relative}#avlsh ul.avi li:before{content:"✓";position:absolute;left:2px;color:#2E6B5E;font-weight:700}
#avlsh ol.avs{margin:0 0 10px;padding:0;list-style:none;counter-reset:s;display:grid;gap:8px}
#avlsh ol.avs>li{counter-increment:s;background:#EAF4F0;border-radius:14px;padding:10px 12px 10px 44px;position:relative;font-size:14px}
#avlsh ol.avs>li:before{content:counter(s);position:absolute;left:11px;top:10px;width:24px;height:24px;border-radius:50%;background:#2E6B5E;color:#fff;font-size:13px;display:flex;align-items:center;justify-content:center;font-weight:700}
#avlsh ol.avs>li.ok{background:#E4EEF7}#avlsh ol.avs>li.ok:before{content:"✓";background:#3F6E94}
#avlsh .pm{margin-top:9px;border-radius:14px;padding:11px 12px;background:#fff;border:1px solid #C9D1D6;box-shadow:0 2px 8px rgba(20,40,35,.06);position:relative;overflow:hidden}
#avlsh .pm:before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px}
#avlsh .pm.bk:before{background:linear-gradient(#E2136E,#b30f57)}#avlsh .pm.ib:before{background:linear-gradient(#1a7f4b,#0d5a33)}
#avlsh .pmh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:9px}
#avlsh .pmb{font-weight:800;font-size:14px;letter-spacing:.3px;padding:4px 11px;border-radius:99px;color:#fff}
#avlsh .bkb{background:linear-gradient(135deg,#E2136E,#c0105d)}#avlsh .ibb{background:linear-gradient(135deg,#1a7f4b,#0f6238)}
#avlsh .pmt{font-size:12.5px;color:#55625f}
#avlsh .pmr{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#avlsh .pm.bk code{border-color:#E2136E;color:#a10d4f}#avlsh .pm.ib code{border-color:#1a7f4b;color:#0f6238;font-size:15.5px}
#avlsh dl.pmd{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 12px;font-size:14px}
#avlsh dl.pmd>div{min-width:0}#avlsh dl.pmd>div.w{grid-column:1/-1}
#avlsh dl.pmd dt{color:#6b7774;font-size:12px;margin-bottom:1px}#avlsh dl.pmd dd{margin:0;font-weight:600;word-break:break-word;line-height:1.35}
#avlsh .pm code{font:700 17px/1.2 ui-monospace,monospace;background:#fff;border:1px dashed;border-radius:10px;padding:6px 10px;letter-spacing:.5px}
#avlsh .abr{margin-top:9px;background:#FBF6E9;border:1px solid #C8A24A;border-radius:12px;padding:9px 11px;font-size:13px;color:#5d4a14}
#avlsh .sal{background:linear-gradient(135deg,#FBF6E9,#fff);border:1px solid #e7d9b0;border-radius:14px;padding:10px 12px;margin:2px 0 10px;text-align:center}#avlsh .sal .ar{font-family:var(--far,"Amiri"),serif;font-size:20px;color:#2E6B5E;display:block;line-height:1.7}#avlsh .sal p{margin:2px 0 0;font-size:13.5px;color:#4a5552;line-height:1.55}
#avlsh .dua{text-align:center;font-size:13px;color:#6b5a26;margin:10px 4px 0;line-height:1.6}
#avlsh .num{display:flex;align-items:center;gap:8px;margin-top:6px;flex-wrap:wrap}#avlsh .num code{font:700 18px/1.2 ui-monospace,monospace;background:#fff;border:1px dashed #C8A24A;border-radius:10px;padding:6px 10px;letter-spacing:.5px;color:#7a5b12}
#avlsh .avb{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:12px;padding:10px 14px;font:600 14.5px "Noto Sans Bengali",system-ui,sans-serif;cursor:pointer;background:#2E6B5E;color:#fff;text-decoration:none}
#avlsh .avb.sec{background:#fff;color:#2E6B5E;box-shadow:inset 0 0 0 1.5px #2E6B5E}#avlsh .avb.wa{background:#1f9d55}#avlsh .avb.sm{padding:6px 10px;font-size:13px}
#avlsh .avb.full{width:100%;margin-top:8px}#avlsh .avb[disabled]{opacity:.6}
#avlsh label{display:block;font-size:13px;color:#55625f;margin:10px 0 4px}
#avlsh input{width:100%;box-sizing:border-box;border:1.5px solid #C9D1D6;border-radius:12px;padding:11px 12px;font:16px "Noto Sans Bengali",system-ui,sans-serif;background:#fff;color:#1d2b28}
#avlsh input:focus{outline:0;border-color:#2E6B5E;box-shadow:0 0 0 3px #EAF4F0}
#avlsh .ave{background:#FDECEA;color:#9b2c21;border-radius:10px;padding:8px 10px;font-size:13.5px;margin-top:10px}
#avlsh .avn{background:#F1F3F4;border-radius:12px;padding:10px 12px;font-size:13px;color:#4a5552;margin-top:10px}
#avlsh .avl{text-align:center;margin-top:12px;font-size:14px}#avlsh .avl a,#avlsh .lnk{color:#3F6E94;font-weight:600;cursor:pointer;text-decoration:underline;background:none;border:0;font:inherit;padding:0}
#avlsh .st{display:inline-block;border-radius:99px;padding:3px 10px;font-size:13px;font-weight:600}#avlsh .st.active{background:#e3f4ec;color:#1f7a55}#avlsh .st.pending{background:#FBF6E9;color:#8a6a14}#avlsh .st.blocked{background:#FDECEA;color:#9b2c21}
/* নকশা খ — গাঢ় অভিজাত */
#avlsh .avc{background:#173a31;color:#e8efe9}
#avlsh .avh h3{color:#e9d38d}#avlsh .avx{background:rgba(255,255,255,.1);color:#fff}
#avlsh .sal{background:none;border:0;padding:4px 0 6px}#avlsh .sal .ar{color:#e9d38d;font-size:24px}#avlsh .sal p{color:#b9c9c0}
#avlsh .avr{color:#b9c9c0}
#avlsh .avp{background:#1f4a3f;border:1px solid #2f5c50;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:14px}
#avlsh .avp>div:first-child{align-items:center}#avlsh .avp .pl{background:none;color:#b9c9c0;padding:0;margin:0;font-size:12.5px}
#avlsh .avp b{font-size:32px;color:#fff}#avlsh .avp small{color:#d9bb6a;opacity:1}
#avlsh ul.avi li{color:#dfe8e3}#avlsh ul.avi li:before{color:#d9bb6a}
#avlsh ol.avs>li{background:#1f4a3f;color:#dfe8e3;border:1px solid #2a5a4d}#avlsh ol.avs>li:before{background:#d9bb6a;color:#173a31}
#avlsh ol.avs>li.ok{background:#1f4a3f}#avlsh ol.avs>li.ok:before{background:#2f6b5a;color:#e9d38d}
#avlsh ol.avs small,#avlsh .pmt{color:#9fb3a8}
#avlsh .pm{border:0;color:#173a31}#avlsh .pm .pmt{color:#6b756f}#avlsh .pm dl.pmd dt{color:#6b756f}#avlsh .pm dl.pmd dd{color:#173a31}
#avlsh .abr{background:rgba(217,187,106,.1);border-color:#6d5f35;color:#e9d38d}
#avlsh .dua{color:#9fb3a8}
#avlsh .avl,#avlsh .avl a,#avlsh .lnk{color:#e9d38d}
#avlsh .avb{background:#d9bb6a;color:#173a31}#avlsh .avb.sec{background:transparent;color:#e9d38d;box-shadow:inset 0 0 0 1.5px #d9bb6a}
#avlsh .pm .avb.sec{color:#173a31;box-shadow:inset 0 0 0 1.5px #173a31}#avlsh .avb.wa{background:#1f9d55;color:#fff}
#avlsh label{color:#b9c9c0}#avlsh input{border-color:#2f5c50}#avlsh input:focus{border-color:#d9bb6a;box-shadow:0 0 0 3px rgba(217,187,106,.25)}
#avlsh .avn{background:#1f4a3f;color:#c9d6cf}#avlsh .num code{background:#fff}`;
function style(){if($("avlcss"))return;const s=document.createElement("style");s.id="avlcss";s.textContent=CSS;document.head.appendChild(s)}

/* ---------- শিট ---------- */
let VIEW="pay",REASON="",MSG="",BUSY=false;
const RS={bab:"এই বাবটি প্রিমিয়াম সংস্করণে রয়েছে।",verb:"এই ফে'লটি প্রিমিয়াম সংস্করণে রয়েছে।",course:"এই কোর্সটি প্রিমিয়াম সংস্করণে রয়েছে।",bidaya:"«ছবি দেখে আরবি শিখি» প্রিমিয়াম সংস্করণে রয়েছে।",book:"ইসম ল্যাবের এই বইটি প্রিমিয়াম সংস্করণে রয়েছে।",word:"এই শব্দটি প্রিমিয়াম সংস্করণে রয়েছে।"};
function open(view,reason){style();VIEW=view||"pay";REASON=reason||"";MSG="";
  let o=$("avlsh");if(!o){o=document.createElement("div");o.id="avlsh";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");document.body.appendChild(o);
    o.addEventListener("click",e=>{if(e.target===o)close()});}
  draw()}
function close(){const o=$("avlsh");if(o)o.remove()}
function waLink(){const c=cache();const t="আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।\nআমি Arabic Verb Lab-এর প্রিমিয়াম সংস্করণ (আজীবন, হাদিয়া মূল্য "+PRICE+") নিতে আগ্রহী।\nইমেইল: "+((c&&c.email)||"")+"\nপেমেন্টের মাধ্যম (bKash / ব্যাংক): \nট্রানজেকশন আইডি: ";
  return "https://wa.me/"+WA+"?text="+encodeURIComponent(t)}
function head(t){return `<div class="avh"><h3>${t}</h3><button class="avx" data-a="x" aria-label="বন্ধ করুন">✕</button></div>`}
function err(){return MSG?`<div class="ave">${esc(MSG)}</div>`:""}
function vPay(){const c=cache();const acc=!!c,st=c&&c.st;
  if(st==="blocked")return head("অ্যাকাউন্ট বন্ধ আছে")+`<p class="avr">আপনার অ্যাকাউন্টটি বর্তমানে বন্ধ। বিস্তারিত জানতে WhatsApp-এ যোগাযোগ করুন।</p><a class="avb wa full" href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp-এ যোগাযোগ</a><div class="avl"><button class="lnk" data-a="me">অ্যাকাউন্ট</button></div>`;
  return head(st==="pending"?"আপনার অনুরোধ পৌঁছেছে":"প্রিমিয়াম সংস্করণ")+`<div class="sal"><span class="ar">السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ</span><p>${st==="pending"?"হাদিয়া পাঠিয়ে WhatsApp-এ জানালেই ইনশাআল্লাহ অল্প সময়ের মধ্যে আপনার অ্যাকাউন্ট প্রিমিয়াম হয়ে যাবে।":"আরবি শেখার এই সফরে আপনাকে আন্তরিক স্বাগতম। প্রিমিয়াম সংস্করণে পুরো অ্যাপটি আপনার জন্য খুলে যাবে।"}</p></div>`+
  `<p class="avr">${esc(RS[REASON]||"")} ফ্রি সংস্করণে বাবে ফাতাহা, বাবে নাসারা ও ইসম ল্যাবের ১ম বই খোলা রয়েছে।</p>
  <div class="avp"><div><span class="pl">আজীবন · হাদিয়া মূল্য</span><b>${PRICE}</b></div><small>একবারই · ৩টি ডিভাইসে চলবে · ভবিষ্যতের সব আপডেট অন্তর্ভুক্ত</small></div>
  <ul class="avi"><li>২০টি বাবের সব ফে'ল, তাসরীফ ও অনুশীলন</li><li>মদীনা রিডার, ছবি দেখে আরবি শিখি, কুরআনের ফে'ল, সীরাত ও ফিকহ</li><li>ইসম ল্যাবের সব বই — মদীনা, ফিকহ ও সীরাতের পরিভাষাসহ</li><li>সব কোর্সে টেস্ট, কুইজ ও রিভিশন</li></ul>
  <ol class="avs">
   <li class="${acc?"ok":""}"><b>অ্যাকাউন্ট খুলুন</b>${acc?`<div>${esc(c.email)}</div>`:`<div class="num"><button class="avb sm" data-a="signup">অ্যাকাউন্ট খুলুন</button><button class="avb sm sec" data-a="login">লগইন</button></div>`}</li>
   <li><b>হাদিয়া মূল্য (${PRICE}) পাঠান — যেকোনো একটি মাধ্যমে</b>
    <div class="pm bk"><div class="pmh"><span class="pmb bkb">bKash</span><span class="pmt">Send Money · পার্সোনাল</span></div>
     <div class="pmr"><code>${NUM}</code><button class="avb sm sec" data-a="copy" data-v="${NUM}">কপি</button></div></div>
    <div class="pm ib"><div class="pmh"><span class="pmb ibb">ইসলামী ব্যাংক</span><span class="pmt">ব্যাংক ট্রান্সফার</span></div>
     <dl class="pmd"><div class="w"><dt>অ্যাকাউন্ট নম্বর</dt><dd class="pmr"><code>${BANK.ac}</code><button class="avb sm sec" data-a="copy" data-v="${BANK.ac}">কপি</button></dd></div>
     <div class="w"><dt>অ্যাকাউন্টের নাম</dt><dd>${BANK.name}</dd></div>
     <div><dt>ব্যাংক</dt><dd>${BANK.bank}</dd></div><div><dt>শাখা</dt><dd>${BANK.br}</dd></div></dl></div>
    <div class="abr"><b>দেশের বাইরে থাকেন?</b> WhatsApp-এ যোগাযোগ করুন — আপনার দেশ থেকে পেমেন্টের সহজ উপায় জানিয়ে দেওয়া হবে।</div></li>
   <li><b>WhatsApp-এ জানান</b><div>আপনার ইমেইল ও ট্রানজেকশন আইডি (বা পেমেন্টের স্ক্রিনশট) পাঠান।</div><div class="num"><a class="avb sm wa" href="${waLink()}" target="_blank" rel="noopener">WhatsApp-এ মেসেজ পাঠান</a></div></li>
   <li><b>অনুমোদন হলেই প্রিমিয়াম চালু</b><div>ইনশাআল্লাহ সাধারণত কয়েক ঘণ্টার মধ্যে।</div>${acc?`<div class="num"><button class="avb sm sec" data-a="check" ${BUSY?"disabled":""}>${BUSY?"যাচাই হচ্ছে…":"অবস্থা যাচাই করুন"}</button></div>`:""}</li>
  </ol><p class="dua">জাযাকুমুল্লাহু খাইরান। আপনার হাদিয়া এই কাজকে চালু রাখতে ও আরও সমৃদ্ধ করতে সাহায্য করবে।</p>${err()}${acc?`<div class="avl"><button class="lnk" data-a="me">অ্যাকাউন্ট</button></div>`:""}`}
function vSignup(){return head("নতুন অ্যাকাউন্ট")+`<p class="avr">অ্যাকাউন্ট খোলা সম্পূর্ণ ফ্রি। হাদিয়া পাঠানোর পর এই অ্যাকাউন্টটিই প্রিমিয়াম করা হবে।</p>
  <form data-f="signup"><label>আপনার নাম</label><input name="name" autocomplete="name" required maxlength="60">
  <label>WhatsApp নম্বর</label><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="01XXXXXXXXX" maxlength="20">
  <label>ইমেইল</label><input name="email" type="email" autocomplete="email" required>
  <label>পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label><input name="pw" type="password" autocomplete="new-password" required minlength="6">
  ${err()}<button class="avb full" ${BUSY?"disabled":""}>${BUSY?"অপেক্ষা করুন…":"অ্যাকাউন্ট খুলুন"}</button></form>
  <div class="avl">আগেই অ্যাকাউন্ট আছে? <button class="lnk" data-a="login">লগইন করুন</button></div>`}
function vLogin(){return head("লগইন")+`<form data-f="login"><label>ইমেইল</label><input name="email" type="email" autocomplete="email" required>
  <label>পাসওয়ার্ড</label><input name="pw" type="password" autocomplete="current-password" required>
  ${err()}<button class="avb full" ${BUSY?"disabled":""}>${BUSY?"অপেক্ষা করুন…":"লগইন"}</button></form>
  <div class="avl"><button class="lnk" data-a="reset">পাসওয়ার্ড ভুলে গেছেন?</button> · <button class="lnk" data-a="signup">নতুন অ্যাকাউন্ট</button></div>`}
function vReset(){return head("পাসওয়ার্ড রিসেট")+`<form data-f="reset"><p class="avr">আপনার ইমেইলে পাসওয়ার্ড বদলানোর লিংক পাঠানো হবে।</p><label>ইমেইল</label><input name="email" type="email" autocomplete="email" required>
  ${err()}<button class="avb full" ${BUSY?"disabled":""}>লিংক পাঠান</button></form><div class="avl"><button class="lnk" data-a="login">লগইনে ফিরুন</button></div>`}
function vMe(){const c=cache();if(!c)return vLogin();const L={active:"★ প্রিমিয়াম সদস্য",pending:"অনুমোদনের অপেক্ষায়",blocked:"বন্ধ"};
  return head("আমার অ্যাকাউন্ট")+`<p><b>${esc(c.name||"")}</b><br>${esc(c.email)}</p><p><span class="st ${esc(c.st)}">${L[c.st]||esc(c.st)}</span></p>
  ${c.st!=="active"?`<button class="avb full" data-a="pay">আনলক করার নিয়ম দেখুন</button>`:""}
  <div class="avn">এই অ্যাকাউন্ট সর্বোচ্চ ৩টি ডিভাইসে চালানো যায়। ডিভাইস বদলাতে চাইলে WhatsApp-এ (${NUM}) জানান।</div>
  ${err()}<button class="avb sec full" data-a="logout">লগআউট</button>`}
function draw(){const o=$("avlsh");if(!o)return;
  const html=({pay:vPay,signup:vSignup,login:vLogin,reset:vReset,me:vMe,info:()=>head("জানানো হলো")+`<p class="avr">${esc(MSG)}</p><button class="avb full" data-a="login">ঠিক আছে</button>`})[VIEW]||vPay;
  const keep={};o.querySelectorAll("input").forEach(i=>keep[i.name]=i.value);
  o.innerHTML=`<div class="avc">${VIEW==="info"?html():html()}</div>`;
  o.querySelectorAll("input").forEach(i=>{if(keep[i.name]!=null)i.value=keep[i.name]});
  o.querySelectorAll("[data-a]").forEach(b=>b.addEventListener("click",act));
  const f=o.querySelector("form");if(f)f.addEventListener("submit",sub)}
function go(v){VIEW=v;MSG="";draw()}
async function copyNum(btn){const V=btn.dataset.v||NUM;let ok=false;try{await navigator.clipboard.writeText(V);ok=true}catch(e){}
  if(!ok){try{const t=document.createElement("textarea");t.value=V;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();ok=document.execCommand("copy");t.remove()}catch(e){}}
  btn.textContent=ok?"কপি ✓":"লিখে নিন"}
async function act(e){const a=e.currentTarget.dataset.a;
  if(a==="x")return close();if(a==="copy")return copyNum(e.currentTarget);
  if(["signup","login","reset","me","pay"].includes(a))return go(a);
  if(a==="check"){BUSY=true;MSG="";draw();try{const F=await fb();const u=await waitUser(F);if(!u){setCache(null);BUSY=false;return go("login")}
      const c0=cache(),a2=await syncUser(F,u);BUSY=false;if(a2.st==="active"&&!(window.AVL&&AVL.paid))return reloadSoon("আলহামদুলিল্লাহ! প্রিমিয়াম চালু হয়েছে — পুরো অ্যাপ খুলছে");MSG=a2.st==="pending"?"এখনো অনুমোদন হয়নি। হাদিয়া পাঠিয়ে WhatsApp-এ জানিয়ে থাকলে একটু পরে আবার দেখুন।":"";draw()}
    catch(x){BUSY=false;MSG=errMsg(x);draw()}return}
  if(a==="logout"){try{const F=await fb();await F.signOut(F.auth)}catch(x){}const was=window.AVL&&AVL.paid;setCache(null);close();if(was)reloadSoon("লগআউট হয়েছে");else try{window.toast&&toast("লগআউট হয়েছে")}catch(x){}}}
async function sub(e){e.preventDefault();if(BUSY)return;const f=e.currentTarget,v=n=>(f.elements[n]&&f.elements[n].value||"").trim(),kind=f.dataset.f;
  BUSY=true;MSG="";draw();
  try{const F=await fb();
    if(kind==="reset"){await F.sendPasswordResetEmail(F.auth,v("email"));BUSY=false;VIEW="info";MSG="পাসওয়ার্ড বদলানোর লিংক আপনার ইমেইলে পাঠানো হয়েছে (স্প্যাম ফোল্ডারও দেখুন)।";return draw()}
    let cred;
    if(kind==="signup"){if(!v("name"))throw{code:"x-name"};cred=await F.createUserWithEmailAndPassword(F.auth,v("email"),f.elements.pw.value);
      try{await F.updateProfile(cred.user,{displayName:v("name")})}catch(x){}}
    else cred=await F.signInWithEmailAndPassword(F.auth,v("email"),f.elements.pw.value);
    const a=await syncUser(F,cred.user,{name:v("name"),phone:v("phone")});BUSY=false;
    if(a.st==="active")return reloadSoon("আলহামদুলিল্লাহ! প্রিমিয়াম সংস্করণ চালু হচ্ছে");
    VIEW="pay";draw();try{window.AVL&&AVL.onChange&&AVL.onChange()}catch(x){}}
  catch(x){BUSY=false;if(x&&x.code==="devfull"){try{const F=await fb();await F.signOut(F.auth)}catch(y){}setCache(null)}
    MSG=x&&x.code==="x-name"?"আপনার নাম লিখুন।":errMsg(x);draw()}}

/* ---------- শুরুতে নীরবে অবস্থা যাচাই (শুধু লগইন করা থাকলে) ---------- */
async function refresh(){const c=cache();if(!c)return;let F;try{F=await fb()}catch(e){return}
  const u=await waitUser(F);
  if(!u){setCache(null);if(window.AVL&&AVL.paid)reloadSoon("লগআউট হয়েছে");else try{AVL.onChange&&AVL.onChange()}catch(e){}return}
  try{const a=await syncUser(F,u);const paid=!!(window.AVL&&AVL.paid);
    if((a.st==="active")!==paid)reloadSoon(a.st==="active"?"আলহামদুলিল্লাহ! আপনার অ্যাকাউন্ট প্রিমিয়াম হয়েছে — পুরো অ্যাপ খুলছে":"অ্যাকাউন্টের অবস্থা বদলেছে");
    else try{AVL.onChange&&AVL.onChange()}catch(e){}}
  catch(e){if(e&&e.code==="devfull"){try{await F.signOut(F.auth)}catch(x){}setCache(null);open("info");MSG=errMsg(e);VIEW="info";draw();if(window.AVL&&AVL.paid)setTimeout(()=>location.reload(),6000)}}}

window.AVLUI={open,close,refresh,fb};
})();
