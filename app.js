const ministries = [
  {name:"環境省",role:"動物虐待の予防・対応、被害動物の保護",url:"https://www.env.go.jp/moemail/",subject:"動物虐待の予防・早期発見と関係機関連携の強化について",body:"動物虐待を個別事案として処理するだけでなく、予防、通報、被害動物の保護、自治体・警察との連携、SNS上の虐待コンテンツへの対応を含む総合的な仕組みを強化してください。子どもによる加害が疑われる場合も、教育・福祉・心理支援と連携し、再発防止につなげる体制を求めます。"},
  {name:"文部科学省",role:"義務教育・命の教育・情報モラル教育",url:"https://www.mext.go.jp/mail/",subject:"義務教育における命の教育・SNS時代の情報モラル教育の充実について",body:"SNS等を通じて残虐な映像や暴力的コンテンツに容易に接触できる現状を踏まえ、義務教育全体を通じ、動物の痛みや恐怖への理解、命の尊重、虐待動画の視聴・拡散・模倣の危険性、加害行為の責任を学ぶ教育を充実してください。また、兆候を把握した学校が専門機関につなぐ指針と教職員研修を整備してください。"},
  {name:"こども家庭庁",role:"子どもの心理的早期支援・家庭環境への支援",url:"https://www.cfa.go.jp/contact",subject:"動物への加害行為等を示す子どもの早期支援体制の整備について",body:"動物への加害行為や残虐なコンテンツへの強い関心、反復行動等を、単なる問題行動として見過ごさず、子どもの心理・家庭環境等の背景を含めて専門的に評価し、必要な支援につなぐ制度を求めます。学校、児童相談所、自治体、医療・心理専門職、警察、動物保護部門が連携し、継続的な支援と再発防止を行える体制を整備してください。"},
  {name:"厚生労働省",role:"児童精神医療・心理職・専門的支援体制",url:"https://www.mhlw.go.jp/",subject:"子どもの心理評価・児童精神医療と専門的支援体制の整備について",body:"動物への加害行為や暴力的コンテンツへの強い関心、反復行動等が見られる子どもについて、背景要因も含めた専門的な心理評価と、必要に応じた児童精神医療・心理支援につなぐ体制の整備を求めます。学校、自治体、児童相談所、医療機関等が連携し、子どもの権利とプライバシーに配慮しながら、継続的な支援と再発防止を行える仕組みを検討してください。"}
];
const mailList=document.getElementById("mailList");
ministries.forEach((m,i)=>{
  const el=document.createElement("article");el.className="mail-card";
  el.innerHTML=`<h3>${m.name}</h3><p class="mail-role">${m.role}</p><div class="mail-subject"><b>件名：</b>${m.subject}</div><p class="mail-body">${m.body}</p><div class="mail-actions"><button class="small-button copy" type="button">要望文をコピー</button><a class="small-button" href="${m.url}" target="_blank" rel="noopener">公式窓口を開く ↗</a></div>`;
  el.querySelector("button").addEventListener("click",async()=>{
    const text=`件名：${m.subject}\n\n${m.body}`;
    try{await navigator.clipboard.writeText(text);el.querySelector("button").textContent="コピーしました ✓";}
    catch(e){const ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();el.querySelector("button").textContent="コピーしました ✓";}
  });
  mailList.appendChild(el);
});
document.getElementById("year").textContent=new Date().getFullYear();
const menu=document.querySelector(".menu-toggle"),nav=document.querySelector(".site-header nav");
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>nav.classList.remove("open")));

async function loadPublicOpinions(){
  const container=document.getElementById("publicOpinionList");
  if(!container)return;
  try{
    const response=await fetch("/api/opinions",{cache:"no-store"});
    const data=await response.json();
    const opinions=Array.isArray(data.opinions)?data.opinions:[];
    if(!opinions.length){container.innerHTML='<p class="public-opinion-empty">公開された意見はまだありません。</p>';return;}
    container.innerHTML=opinions.map(item=>{
      const date=item.created_at?String(item.created_at).slice(0,10):"";
      const place=item.prefecture?'<span>'+escapeOpinionText(item.prefecture)+'</span>':"";
      return '<article class="public-opinion-card"><p>'+escapeOpinionText(item.opinion)+'</p><div class="public-opinion-meta">'+place+(date?'<time>'+escapeOpinionText(date)+'</time>':"")+'</div></article>';
    }).join("");
  }catch(e){container.innerHTML='<p class="public-opinion-empty">意見を読み込めませんでした。</p>';}
}
function escapeOpinionText(value){
  return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
loadPublicOpinions();

document.getElementById("signForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const form=e.currentTarget,msg=document.getElementById("formMessage"),btn=form.querySelector("button[type=submit]");
  if(!form.reportValidity())return;
  const fd=new FormData(form);
  const payload={
    stance:fd.get("stance"),display_name:fd.get("display_name"),email:fd.get("email"),
    prefecture:fd.get("prefecture"),areas:fd.getAll("areas"),opinion:fd.get("opinion"),
    consent:fd.get("consent")==="on",website:fd.get("website")
  };
  btn.disabled=true;btn.textContent="送信しています…";msg.textContent="";
  try{
    const r=await fetch("/api/submit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const d=await r.json();
    if(!r.ok)throw new Error(d.error||"送信できませんでした。");
    form.reset();msg.textContent="ご協力ありがとうございます。賛同・ご意見を受け付けました。";
  }catch(err){msg.textContent=err.message||"通信に失敗しました。時間をおいて再度お試しください。";}
  finally{btn.disabled=false;btn.textContent="賛同・意見を送信する";}
});
