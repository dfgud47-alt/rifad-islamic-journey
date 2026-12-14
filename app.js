const KEY="rifad.v1";
const $=id=>document.getElementById(id);
const today=()=>new Date().toISOString().slice(0,10);
const emptyState=()=>({books:[{id:"book-opening",name:"فتح المجيد على شرح كتاب التوحيد",author:"",total:500,read:0,description:"",created:today(),logs:[]}],quran:{total:604,daily:10,start:today(),deadline:"",logs:[]}});
let state=loadState(), bookFilter="reading";
function loadState(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&Array.isArray(s.books)&&s.quran?s:emptyState()}catch{return emptyState()}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function pct(a,b){return b?Math.min(100,Math.round(a/b*100)):0}
function totalBookPages(){return state.books.reduce((n,b)=>n+b.read,0)}
function completedBooks(){return state.books.filter(b=>b.read>=b.total).length}
function bookDays(){return new Set(state.books.flatMap(b=>b.logs.map(l=>l.date))).size}
function quranRead(){return state.quran.logs.reduce((n,l)=>n+l.pages,0)}
function quranPlanProgress(){return pct(quranRead(),state.quran.total)}
function showTab(name){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.go)));
document.querySelectorAll("[data-book-filter]").forEach(b=>b.addEventListener("click",()=>{bookFilter=b.dataset.bookFilter;document.querySelectorAll("[data-book-filter]").forEach(x=>x.classList.toggle("active",x===b));renderBooks()}));
$("todayLabel").textContent=new Intl.DateTimeFormat("ar",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
$("readDate").value=today();$("quranDate").value=today();
function render(){renderHome();renderBooks();renderQuran();renderHistory()}
function renderHome(){
 $("statCompleted").textContent=completedBooks();$("statPages").textContent=totalBookPages();$("statDays").textContent=bookDays();$("statQuran").textContent=quranPlanProgress()+"%";
 const current=state.books.find(b=>b.read<b.total);
 $("homeBookTitle").textContent=current?current.name:"أتممتِ الكتب المضافة";
 $("homeBookPercent").textContent=current?pct(current.read,current.total)+"%":"100%";
 $("homeBookBar").style.width=(current?pct(current.read,current.total):100)+"%";
 $("homeBookMeta").textContent=current?`${current.read} من ${current.total} صفحة · تبقى ${Math.max(0,current.total-current.read)} صفحة`:"أضيفي كتاباً جديداً لمواصلة الرحلة.";
 const q=state.quran; $("homeQuranSummary").textContent=`قرأتِ ${quranRead()} صفحة من أصل ${q.total} صفحة في خطتك. الهدف اليومي: ${q.daily} صفحات.`;
}
function renderBooks(){
 const list=$("booksList"),books=state.books.filter(b=>bookFilter==="completed"?b.read>=b.total:b.read<b.total);
 if(!books.length){list.innerHTML=`<div class="empty">${bookFilter==="completed"?"سيظهر هنا كل كتاب تُتمّين قراءته. رفّك ينتظر إنجازاتك الأولى.":"لا توجد كتب قيد القراءة حالياً. أضيفي كتاباً وابدئي ولو بصفحة واحدة."}</div>`;return}
 list.innerHTML=books.map(b=>{const p=pct(b.read,b.total);return `<article class="book-card"><div class="book-top"><div><div class="book-title">${esc(b.name)}</div><div class="book-author">${esc(b.author||"")}</div></div><span class="gold-tag">${p}%</span></div><div class="progress-track"><span style="width:${p}%"></span></div><div class="book-pages">${b.read} / ${b.total} صفحة · ${Math.max(0,b.total-b.read)} صفحة متبقية</div>${b.description?`<p class="muted small">${esc(b.description)}</p>`:""}<div class="book-actions">${b.read<b.total?`<button class="mini-btn gold" data-log="${b.id}">＋ تسجيل قراءة</button>`:"<span class='gold-tag'>اكتمل الكتاب ✓</span>"}<button class="mini-btn" data-edit="${b.id}">تعديل</button><button class="mini-btn" data-history="${b.id}">السجل</button></div></article>`}).join("");
 list.querySelectorAll("[data-log]").forEach(x=>x.onclick=()=>openReading(x.dataset.log));
 list.querySelectorAll("[data-edit]").forEach(x=>x.onclick=()=>editBook(x.dataset.edit));
 list.querySelectorAll("[data-history]").forEach(x=>x.onclick=()=>{showTab("records");$("bookHistory").scrollIntoView({behavior:"smooth"})});
}
$("addBookBtn").onclick=()=>openBookForm();
$("closeBookForm").onclick=()=>$("bookFormPanel").classList.add("hidden");
function openBookForm(b=null){$("bookFormPanel").classList.remove("hidden");$("bookFormTitle").textContent=b?"تعديل بيانات الكتاب":"إضافة كتاب";$("bookId").value=b?.id||"";$("bookName").value=b?.name||"";$("bookAuthor").value=b?.author||"";$("bookTotal").value=b?.total||"";$("bookDescription").value=b?.description||"";$("bookFormPanel").scrollIntoView({behavior:"smooth"})}
function editBook(id){openBookForm(state.books.find(b=>b.id===id))}
$("bookForm").onsubmit=e=>{e.preventDefault();const id=$("bookId").value;const old=state.books.find(b=>b.id===id);const total=+$("bookTotal").value;if(old){old.name=$("bookName").value.trim();old.author=$("bookAuthor").value.trim();old.total=total;old.description=$("bookDescription").value.trim()}else{state.books.push({id:crypto.randomUUID(),name:$("bookName").value.trim(),author:$("bookAuthor").value.trim(),total,read:0,description:$("bookDescription").value.trim(),created:today(),logs:[]})}$("bookFormPanel").classList.add("hidden");save();toast("حُفظت بيانات الكتاب")}
function openReading(id){$("readingFormPanel").classList.remove("hidden");$("readingBookId").value=id;$("readPages").value="";$("readDate").value=today();$("readNote").value="";$("readingFormPanel").scrollIntoView({behavior:"smooth"})}
$("closeReadingForm").onclick=()=>$("readingFormPanel").classList.add("hidden");
$("readingForm").onsubmit=e=>{e.preventDefault();const b=state.books.find(x=>x.id===$("readingBookId").value);const pages=+$("readPages").value;if(!b||pages<1)return;const date=$("readDate").value;if(!date)return;const remaining=b.total-b.read;if(pages>remaining&&!confirm(`هذا التسجيل يتجاوز الصفحات المتبقية (${remaining}). هل تسجلين ${pages} صفحة كما هي؟`))return;b.logs.push({id:crypto.randomUUID(),date,pages,note:$("readNote").value.trim()});b.read+=pages;$("readingFormPanel").classList.add("hidden");save();toast(b.read>=b.total?"ما شاء الله! اكتمل الكتاب وأضيف إلى رف الإنجاز.":"تم تسجيل قراءتك، بارك الله في وقتك.")};
function renderQuran(){
 const q=state.quran,p=quranPlanProgress();$("quranPlanDisplay").innerHTML=`<div class="today-quran">الخطة: ${q.total} صفحة · الهدف اليومي: ${q.daily} صفحات<br>بداية الخطة: ${q.start||"غير محددة"} ${q.deadline?`· الموعد المستهدف: ${q.deadline}`:""}</div>`;
 $("quranProgressBar").style.width=p+"%";$("quranProgressText").textContent=`أُنجز ${quranRead()} صفحة من ${q.total} (${p}%). المتبقي ${Math.max(0,q.total-quranRead())} صفحة.`;
 $("quranTotal").value=q.total;$("quranDaily").value=q.daily;$("quranStart").value=q.start||today();$("quranDeadline").value=q.deadline||"";
 const days=Math.max(1,Math.ceil((new Date(q.deadline||today())-new Date(today()))/86400000)+1);
 const remaining=Math.max(0,q.total-quranRead());const needed=Math.ceil(remaining/days);
 $("recoveryBox").textContent=remaining===0?"أتممتِ مقدار الخطة المسجل، تقبّل الله منك. يمكنك بدء خطة جديدة أو زيادة هدف المراجعة.":`المتبقي ${remaining} صفحة. ${q.deadline?`إذا رغبتِ في الإتمام قبل الموعد المحدد، فالمتوسط التقريبي ${needed} صفحة يومياً خلال الأيام المتبقية.`:"يمكنك توزيع الصفحات المتبقية على الأيام القادمة، أو تعديل هدفك اليومي بما يلائم وقتك."} لا تضاعفي الورد دفعة واحدة لمجرد يوم فائت؛ اختاري مقداراً تستطيعين الثبات عليه.`;
}
$("editQuranPlan").onclick=()=>{$("quranPlanForm").classList.toggle("hidden")};
$("quranPlanForm").onsubmit=e=>{e.preventDefault();state.quran.total=+$("quranTotal").value;state.quran.daily=+$("quranDaily").value;state.quran.start=$("quranStart").value;state.quran.deadline=$("quranDeadline").value; $("quranPlanForm").classList.add("hidden");save();toast("تم حفظ خطة الورد")};
$("quranLogForm").onsubmit=e=>{e.preventDefault();const pages=+$("quranRead").value,date=$("quranDate").value;if(pages<1||!date)return;state.quran.logs.push({id:crypto.randomUUID(),date,pages,note:$("quranNote").value.trim()});$("quranRead").value="";$("quranNote").value="";save();toast("تم تسجيل الورد، زادك الله هدى وثباتاً.")};
function renderHistory(){
 const bl=state.books.flatMap(b=>b.logs.map(l=>({...l,book:b.name}))).sort((a,b)=>b.date.localeCompare(a.date));
 $("bookHistory").innerHTML=bl.length?bl.map(l=>`<div class="history-item"><strong>${esc(l.book)} — ${l.pages} صفحة</strong><small>${l.date}${l.note?" · "+esc(l.note):""}</small></div>`).join():"<div class='empty'>لم تسجّلي قراءة بعد.</div>";
 const q=[...state.quran.logs].sort((a,b)=>b.date.localeCompare(a.date));
 $("quranHistory").innerHTML=q.length?q.map(l=>`<div class="history-item"><strong>${l.pages} صفحة من القرآن</strong><small>${l.date}${l.note?" · "+esc(l.note):""}</small></div>`).join():"<div class='empty'>لم تسجّلي ورداً بعد.</div>";
}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`rifad-backup-${today()}.json`;a.click();URL.revokeObjectURL(a.href);toast("تم تجهيز النسخة الاحتياطية")}
$("exportBtn").onclick=exportData;$("exportBtn2").onclick=exportData;
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.books)||!data.quran)throw Error();if(!confirm("سيتم استبدال البيانات الحالية بالنسخة المستوردة. هل تتابعين؟"))return;state=data;save();toast("تم استيراد بياناتك بنجاح")}catch{toast("تعذر قراءة الملف. اختاري نسخة رِفاد صحيحة.")}e.target.value=""};
render();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));