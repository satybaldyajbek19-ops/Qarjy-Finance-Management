const KEY = "qarjy_finance_v1";
const categories = {
  expense: ["Азық-түлік","Көлік","Тұрғын үй","Денсаулық","Ойын-сауық","Киім","Білім","Басқа"],
  income: ["Жалақы","Қосымша табыс","Сыйақы","Стипендия","Басқа"]
};
const icons = {"Азық-түлік":"🛒","Көлік":"🚕","Тұрғын үй":"🏠","Денсаулық":"💊","Ойын-сауық":"🎮","Киім":"👕","Білім":"📚","Басқа":"✦","Жалақы":"💼","Қосымша табыс":"💻","Сыйақы":"🎁","Стипендия":"🎓"};
const today = new Date();
const dateStr = d => new Date(d).toISOString().slice(0,10);
const daysAgo = n => { const d=new Date(); d.setDate(d.getDate()-n); return dateStr(d); };
const demo = {
  name:"Әділет", budget:250000,
  transactions:[
    {id:1,title:"Айлық жалақы",category:"Жалақы",type:"income",amount:320000,date:daysAgo(1)},
    {id:2,title:"Супермаркет",category:"Азық-түлік",type:"expense",amount:18500,date:daysAgo(1)},
    {id:3,title:"Такси",category:"Көлік",type:"expense",amount:3200,date:daysAgo(2)},
    {id:4,title:"Фриланс жобасы",category:"Қосымша табыс",type:"income",amount:45000,date:daysAgo(3)},
    {id:5,title:"Пәтерақы",category:"Тұрғын үй",type:"expense",amount:85000,date:daysAgo(4)},
    {id:6,title:"Кино",category:"Ойын-сауық",type:"expense",amount:6500,date:daysAgo(5)},
    {id:7,title:"Дәріхана",category:"Денсаулық",type:"expense",amount:4200,date:daysAgo(6)}
  ]
};
let state = load();
let allKazakhUnis = [];

function load(){try{return JSON.parse(localStorage.getItem(KEY))||structuredClone(demo)}catch{return structuredClone(demo)}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function money(n){return new Intl.NumberFormat("kk-KZ",{maximumFractionDigits:0}).format(Math.round(n||0))+" ₸"}
function fmtDate(s){return new Date(s+"T00:00:00").toLocaleDateString("kk-KZ",{day:"2-digit",month:"short",year:"numeric"})}
function monthTx(){const m=new Date().toISOString().slice(0,7);return state.transactions.filter(t=>t.date.startsWith(m))}
function sums(list){return {income:list.filter(t=>t.type==="income").reduce((a,t)=>a+t.amount,0),expense:list.filter(t=>t.type==="expense").reduce((a,t)=>a+t.amount,0)}}
function toast(msg){const el=document.getElementById("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2300)}
function nav(page){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  const titles={
    dashboard:`Қайырлы күн, ${state.name}! 👋`,
    transactions:"Операциялар",
    budgets:"Бюджет жоспары",
    analytics:"Статистика",
    universities:"Қазақстан университеттері",
    settings:"Баптаулар"
  };
  document.getElementById("pageTitle").textContent=titles[page]||"Qarjy";
  document.getElementById("sidebar").classList.remove("open");
  render();
}
function render(){
 const all=sums(state.transactions), month=monthTx(), ms=sums(month), balance=all.income-all.expense;
 document.getElementById("profileName").textContent=state.name;document.querySelector(".avatar").textContent=state.name.slice(0,1).toUpperCase();document.querySelector(".small.avatar").textContent=state.name.slice(0,1).toUpperCase();
 document.getElementById("totalBalance").textContent=money(balance);document.getElementById("totalIncome").textContent=money(all.income);document.getElementById("totalExpense").textContent=money(all.expense);
 document.getElementById("balanceChange").textContent=all.income?Math.round(balance/all.income*100)+"%":"0%";
 const used=ms.expense, limit=state.budget, pct=limit?Math.min(100,used/limit*100):0;
 document.getElementById("budgetUsed").textContent=money(used);document.getElementById("budgetLimit").textContent=money(limit)+" лимит";document.getElementById("budgetProgress").style.width=pct+"%";document.getElementById("budgetPercent").textContent=Math.round(pct)+"% пайдаланылды";document.getElementById("budgetRemain").textContent=money(Math.max(0,limit-used))+" қалды";
 const byCat=groupExpenses(month);document.getElementById("miniCategories").innerHTML=Object.entries(byCat).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([c,v])=>`<div class="mini-cat"><span class="cat-icon">${icons[c]||"✦"}</span><span>${c}</span><b>${money(v)}</b></div>`).join("")||'<div class="muted">Әзірге шығын жоқ</div>';
 const sorted=[...state.transactions].sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
 document.getElementById("recentRows").innerHTML=sorted.slice(0,5).map(rowHTML).join("")||'<tr><td colspan="4">Операциялар әлі жоқ</td></tr>';
 renderAllRows();renderBudget(byCat,used,limit);renderAnalytics();drawChart();
}
function rowHTML(t,full=false){return `<tr><td><div class="operation"><span class="operation-icon">${icons[t.category]||"✦"}</span>${escapeHTML(t.title)}</div></td><td>${t.category}</td><td>${fmtDate(t.date)}</td>${full?`<td><span class="type-pill ${t.type}">${t.type==="income"?"Кіріс":"Шығыс"}</span></td>`:""}<td class="amount ${t.type}">${t.type==="income"?"+":"−"} ${money(t.amount)}</td>${full?`<td><button class="text-btn delete-tx" data-id="${t.id}" title="Жою">Жою</button></td>`:""}</tr>`}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderAllRows(){const q=document.getElementById("searchTransactions").value.toLowerCase(),type=document.getElementById("typeFilter").value,cat=document.getElementById("categoryFilter").value;const list=[...state.transactions].sort((a,b)=>b.date.localeCompare(a.date)).filter(t=>(!q||t.title.toLowerCase().includes(q)||t.category.toLowerCase().includes(q))&&(type==="all"||t.type===type)&&(cat==="all"||t.category===cat));document.getElementById("allRows").innerHTML=list.map(t=>rowHTML(t,true)).join("");document.getElementById("emptyTransactions").classList.toggle("hidden",list.length>0)}
function groupExpenses(list){return list.filter(t=>t.type==="expense").reduce((o,t)=>(o[t.category]=(o[t.category]||0)+t.amount,o),{})}
function renderBudget(byCat,used,limit){document.getElementById("budgetPageLimit").textContent=money(limit);document.getElementById("budgetPageUsed").textContent=money(used);document.getElementById("budgetPageLeft").textContent=money(Math.max(0,limit-used));const entries=Object.entries(byCat).sort((a,b)=>b[1]-a[1]);document.getElementById("budgetCategoryList").innerHTML=entries.map(([c,v])=>{const share=used?v/used*100:0;return `<div><div class="budget-item-head"><span>${icons[c]||"✦"} &nbsp;${c}</span><b>${money(v)} <small>/ ${Math.round(share)}%</small></b></div><div class="budget-track"><span style="width:${share}%"></span></div><div class="budget-item-foot"><span>Жалпы шығынның ${Math.round(share)}%-ы</span><span>${money(v)}</span></div></div>`}).join("")||'<div class="muted">Бұл айда шығын тіркелмеген.</div>'}
function renderAnalytics(){const list=document.getElementById("analyticsPeriod").value==="all"?state.transactions:monthTx(),s=sums(list),save=s.income-s.expense,groups=groupExpenses(list),total=s.expense;document.getElementById("analyticsIncome").textContent=money(s.income);document.getElementById("analyticsExpense").textContent=money(s.expense);document.getElementById("analyticsSaving").textContent=money(save);document.getElementById("averageExpense").textContent=money(list.filter(t=>t.type==="expense").length?total/list.filter(t=>t.type==="expense").length:0);document.getElementById("transactionCount").textContent=list.length;document.getElementById("categoryStats").innerHTML=Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div class="category-stat"><span class="cat-icon">${icons[c]||"✦"}</span><span>${c}</span><b>${money(v)}</b><div class="bar"><span style="width:${total?v/total*100:0}%"></span></div></div>`).join("")||'<div class="muted">Статистика үшін операция қосыңыз.</div>';document.getElementById("insightTitle").textContent=save>=0?"Жақсы нәтиже!":"Шығынды бақылаңыз";document.getElementById("insightText").textContent=save>=0?`Кірісіңіз шығыстан ${money(save)} артық.`:`Шығын кірістен ${money(Math.abs(save))} көп. Бюджет лимитін қарап шығыңыз.`}
function drawChart(){const canvas=document.getElementById("cashChart");if(!canvas)return;const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;canvas.width=rect.width*dpr;canvas.height=rect.height*dpr;const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);const w=rect.width,h=rect.height;ctx.clearRect(0,0,w,h);const period=document.getElementById("chartPeriod").value;let labels=[],inc=[],exp=[];if(period==="week"){for(let i=6;i>=0;i--){const d=daysAgo(i);labels.push(new Date(d+"T00:00:00").toLocaleDateString("kk-KZ",{weekday:"short"}));const a=state.transactions.filter(t=>t.date===d);inc.push(sums(a).income);exp.push(sums(a).expense)}}else{for(let i=5;i>=0;i--){const d=new Date();d.setMonth(d.getMonth()-i);const key=d.toISOString().slice(0,7);labels.push(d.toLocaleDateString("kk-KZ",{month:"short"}));const a=state.transactions.filter(t=>t.date.startsWith(key));inc.push(sums(a).income);exp.push(sums(a).expense)}}const max=Math.max(1,...inc,...exp)*1.15,left=8,right=8,top=12,bottom=28,chartH=h-top-bottom,step=(w-left-right)/labels.length;ctx.font="10px Inter";ctx.textAlign="center";for(let j=0;j<4;j++){let y=top+chartH*j/3;ctx.strokeStyle="#eff1f6";ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke()}labels.forEach((l,i)=>{const x=left+step*i+step/2,bw=Math.min(13,step*.23),a=inc[i]/max*chartH,b=exp[i]/max*chartH;ctx.fillStyle="#5367f2";roundRect(ctx,x-bw-2,top+chartH-a,bw,a,4);ctx.fillStyle="#b9aaf5";roundRect(ctx,x+2,top+chartH-b,bw,b,4);ctx.fillStyle="#9ba1b1";ctx.fillText(l,x,h-7)})}
function roundRect(ctx,x,y,w,h,r){if(h<1)return;ctx.beginPath();ctx.roundRect(x,y,w,h>r*2?h:r*2,[r,r,0,0]);ctx.fill()}
function fillCategories(){const select=document.getElementById("txCategory");const type=document.querySelector('input[name="type"]:checked').value;select.innerHTML=categories[type].map(c=>`<option>${c}</option>`).join("")}
function openModal(id){document.getElementById(id).classList.remove("hidden")}
function closeModal(el){el.classList.add("hidden")}

document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>{
  if(b.dataset.page) nav(b.dataset.page);
}));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>nav(b.dataset.goto)));
document.getElementById("mobileMenu").onclick=()=>document.getElementById("sidebar").classList.toggle("open");
document.getElementById("addTransactionBtn").onclick=()=>{document.getElementById("transactionForm").reset();document.getElementById("txDate").value=dateStr(new Date());fillCategories();openModal("transactionModal")};
document.querySelectorAll('input[name="type"]').forEach(r=>r.addEventListener("change",fillCategories));
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal(b.closest(".modal-backdrop")));
document.querySelectorAll(".modal-backdrop").forEach(b=>b.addEventListener("click",e=>{if(e.target===b)closeModal(b)}));
document.getElementById("transactionForm").onsubmit=e=>{e.preventDefault();const type=document.querySelector('input[name="type"]:checked').value;state.transactions.push({id:Date.now(),title:document.getElementById("txTitle").value.trim(),amount:Number(document.getElementById("txAmount").value),category:document.getElementById("txCategory").value,type,date:document.getElementById("txDate").value});save();closeModal(document.getElementById("transactionModal"));render();toast("Операция сәтті сақталды")};
document.getElementById("editBudgetBtn").onclick=()=>{document.getElementById("budgetInput").value=state.budget;openModal("budgetModal")};
document.getElementById("budgetForm").onsubmit=e=>{e.preventDefault();state.budget=Number(document.getElementById("budgetInput").value);save();closeModal(document.getElementById("budgetModal"));render();toast("Бюджет лимиті жаңартылды")};
["searchTransactions","typeFilter","categoryFilter"].forEach(id=>document.getElementById(id).addEventListener("input",renderAllRows));
document.getElementById("allRows").addEventListener("click",e=>{const b=e.target.closest(".delete-tx");if(b&&confirm("Операцияны жоясыз ба?")){state.transactions=state.transactions.filter(t=>t.id!==Number(b.dataset.id));save();render();toast("Операция жойылды")}});
document.getElementById("chartPeriod").onchange=drawChart;document.getElementById("analyticsPeriod").onchange=renderAnalytics;
document.getElementById("saveSettings").onclick=()=>{state.name=document.getElementById("nameSetting").value.trim()||"Қолданушы";save();render();toast("Профиль сақталды")};
document.getElementById("nameSetting").value=state.name;
document.getElementById("resetData").onclick=()=>{if(confirm("Барлық өзгерістер өшіріліп, демо деректер қалпына келтіріледі. Жалғастырасыз ба?")){state=structuredClone(demo);save();document.getElementById("nameSetting").value=state.name;render();toast("Демо деректер қалпына келтірілді")}};
document.getElementById("logoutBtn").onclick=()=>toast("Бұл демо-нұсқада аккаунттан шығу функциясы қарастырылмаған");
document.getElementById("todayLabel").textContent=new Date().toLocaleDateString("kk-KZ",{day:"numeric",month:"long",year:"numeric"});
document.getElementById("categoryFilter").innerHTML='<option value="all">Барлық санат</option>'+[...new Set([...categories.expense,...categories.income])].map(c=>`<option>${c}</option>`).join("");

function renderUniversities(list) {
  const ul = document.getElementById("universities-list");
  const status = document.getElementById("uniStatus");
  if (!ul) return;

  if (!list.length) {
    ul.innerHTML = "";
    if (status) status.textContent = "Университет табылмады.";
    return;
  }

  if (status) status.textContent = `Табылған университеттер саны: ${list.length}`;
  ul.innerHTML = list.map((uni) => {
    const site = uni.web_pages && uni.web_pages[0] ? uni.web_pages[0] : "#";
    return `<li><strong>${escapeHTML(uni.name)}</strong> — <a href="${escapeHTML(site)}" target="_blank" rel="noopener">${escapeHTML(site)}</a></li>`;
  }).join("");
}

async function loadUniversitiesFromApi() {
  const status = document.getElementById("uniStatus");
  try {
    const response = await fetch("https://universities.hipolabs.com/search?country=Kazakhstan");
    if (!response.ok) throw new Error("API жауабы қате");
    allKazakhUnis = await response.json();
    renderUniversities(allKazakhUnis);
  } catch (error) {
    if (status) status.textContent = "Деректерді жүктеу кезінде қате шықты.";
    console.error(error);
  }
}

const uniSearch = document.getElementById("uniSearchInput");
if (uniSearch) {
  uniSearch.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    const filtered = allKazakhUnis.filter((u) => u.name.toLowerCase().includes(q));
    renderUniversities(filtered);
  });
}

fillCategories();
render();
loadUniversitiesFromApi();
window.addEventListener("resize", drawChart);
