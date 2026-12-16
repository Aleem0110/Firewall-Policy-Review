// Deterministic first-match policy simulator. No network or device APIs.
function createModel(D){
  const columns=['id','source','destination','service','action','logging','review_by','label'];
  const clean=r=>Object.fromEntries(columns.map(k=>[k,r[k]]).concat([['enabled',r.enabled!==false]]));
  const base=D.baseline.map(clean);
  const ds=Object.keys(D.zones);
  const targets=ds.concat(['@External','@Internal','*']);
  const services=D.services.concat('*');
  const fallback={id:'Implicit',action:'DENY',logging:'N/A',label:'Implicit deny'};
  const key=f=>f.join('|');
  const intents=new Set(D.intent.map(key));
  const expected=f=>intents.has(key(f))?'ALLOW':'DENY';
  const all=[];
  for(const s of D.sources)for(const d of ds)for(const v of D.services)all.push([s,d,v]);
  function validate(list){
    if(!Array.isArray(list)||list.length>300)throw Error('Expected up to 300 policies.');
    const ids=new Set();
    return list.map(r=>{
      if(!r||!/^P[0-9]{3,6}$/.test(r.id)||ids.has(r.id)||typeof r.id!=='string'||
         !D.sources.includes(r.source)||!targets.includes(r.destination)||!services.includes(r.service)||
         !['ALLOW','DENY'].includes(r.action)||!['On','Off'].includes(r.logging)||
         typeof r.label!=='string'||!r.label.trim()||r.label.length>64||typeof r.enabled!=='boolean'||
         typeof r.review_by!=='string'||!/^(-|\d{4}-\d{2}-\d{2})$/.test(r.review_by))throw Error('Invalid or duplicate rule in backup.');
      ids.add(r.id);return clean(r)
    })
  }
  function matches(r,[s,d,v]){
    return r.enabled&&r.source===s&&(r.destination===d||r.destination==='*'||r.destination==='@'+D.zones[d])&&(r.service==='*'||r.service===v)
  }
  function find(list,f){return list.find(r=>matches(r,f))||fallback}
  function review(list){
    const stats={},map=new Map(),issues=[],seen=new Map();
    for(const [i,r] of list.entries()){
      const sig=[r.source,r.destination,r.service,r.action,r.logging,r.review_by].join('|');
      stats[r.id]={seq:i+1,wins:0,match:0,extra:0,missing:0,duplicate:r.enabled&&seen.get(sig),overdue:r.enabled&&r.review_by!=='-'&&r.review_by<'2026-12-16'};
      if(r.enabled)seen.set(sig,r.id)
    }
    const groups={};
    for(const s of D.sources)groups[s]=list.filter(r=>r.enabled&&r.source===s);
    let extra=0,missing=0,logging=0;
    for(const f of all){
      const rows=groups[f[0]].filter(r=>matches(r,f));
      for(const row of rows)stats[row.id].match++;
      const winner=rows[0]||fallback,st=stats[winner.id];
      if(st)st.wins++;
      const mismatch=winner.action!==expected(f);
      const logGap=winner.logging==='Off'&&winner.action==='ALLOW';
      if(mismatch){
        if(winner.action==='ALLOW'){extra++;st.extra++}
        else{missing++;if(st)st.missing++}
      }
      if(logGap)logging++;
      const o={winner,flow:f,expected:expected(f),ok:!mismatch&&!logGap};
      map.set(key(f),o);if(!o.ok)issues.push(o)
    }
    return {list,stats,map,extra,missing,logging,issues,get:f=>map.get(key(f)),zero:list.filter(r=>r.enabled&&!stats[r.id].wins).length}
  }
  const original=review(base);
  const labs=[
    {title:'Guest isolation',type:'Segmentation',ids:['P001','P002'],sources:['UDR-Guest'],goal:'Keep guests on public web and DNS. Block all internal services, including Payroll.',checks:[['UDR-Guest','Payroll','HTTPS'],['UDR-Guest','ERP','HTTPS'],['UDR-Guest','Web','HTTPS'],['UDR-Guest','GuestDNS','DNS']],why:'P001 permits every internal HTTPS destination before P002 can deny Payroll. Moving P002 first fixes only Payroll.',guard:'Keep the explicit Payroll deny P002.'},
    {title:'Vendor VPN',type:'Least privilege',ids:['P003','P200'],sources:['VPN-Vendor'],goal:'Allow the vendor to open the support portal over HTTPS only. Protect files and payroll.',checks:[['VPN-Vendor','Files','SMB'],['VPN-Vendor','Portal','HTTPS'],['VPN-Vendor','Payroll','HTTPS']],why:'P003 grants 110 combinations. Keep the specific portal grant P200 so vendor support can continue.',guard:'Keep the portal permit P200.'},
    {title:'Payroll logging',type:'Visibility',ids:['P112'],sources:['UDR-Finance'],goal:'Allow Finance to reach Payroll over HTTPS and record the decision in Forward Traffic.',checks:[['UDR-Finance','Payroll','HTTPS'],['UDR-Finance','Payroll','HTTP'],['UDR-Finance','Files','SMB']],why:'Access is already correct. Enable logging on P112, then run a lookup with Generate traffic to create a simulated log.',guard:'Keep P112 as the logged payroll permit.'},
    {title:'Device security',type:'Management & egress',ids:['P004','P005','P006'],sources:['AMD-Cameras','JPR-Office','UDR-Support'],goal:'Restrict cameras to recording and time sync. Keep SSH for Support and block office access to the bastion. Retire Telnet.',checks:[['AMD-Cameras','Web','HTTPS'],['AMD-Cameras','Recorder','RTSP'],['AMD-Cameras','Clock','NTP'],['JPR-Office','Bastion','SSH'],['UDR-Support','Bastion','Telnet'],['UDR-Support','Bastion','SSH']],why:'Review P004 for broad camera egress, P005 for an office SSH exception and P006 for an obsolete service. Retain the standard support path.',guard:'Retain camera and support services.'},
    {title:'Policy cleanup',type:'Lifecycle review',ids:['P007','P008','P901','P195','P101'],sources:['AMD-Office','JPR-Production','UDR-Office'],goal:'End temporary payroll access, narrow ERP to HTTPS and remove the duplicate DNS rule. Keep approved services available.',checks:[['AMD-Office','Payroll','HTTPS'],['JPR-Production','ERP','HTTP'],['JPR-Production','ERP','HTTPS'],['UDR-Office','Resolver','DNS']],why:'P007 passed its review date. P008 shadows P195. P901 duplicates P101 and has zero wins, so traffic checks alone cannot detect its removal.',guard:'Keep P101 and P195. Remove P901 and clear expired grants.'}
  ];
  const recommended=[['P001'],['P003'],['P112'],['P004','P005','P006'],['P007','P008','P901']];
  function progress(a,i){
    const l=labs[i],fail=a.issues.filter(x=>l.sources.includes(x.flow[0])).length;
    const rows=a.list.filter(r=>l.sources.includes(r.source));
    const win=k=>l.checks[k] && a.get(l.checks[k]).winner.id;
    const anchor=[win(0)==='P002',win(1)==='P200',win(0)==='P112',true,win(3)==='P101'&&win(2)==='P195'&&!a.stats.P901][i];
    const hygiene=rows.every(r=>!r.enabled||(!a.stats[r.id].overdue&&!a.stats[r.id].duplicate&&a.stats[r.id].wins>0));
    const total=l.sources.length*ds.length*D.services.length;
    return {total,fail,pass:total-fail,anchor,hygiene,done:!fail&&anchor&&hygiene}
  }
  function fix(list,id){
    if(id==='P112')return list.map(r=>r.id===id?{...r,logging:'On'}:r);
    return list.filter(r=>r.id!==id)
  }
  function move(list,id,to){
    const copy=list.slice(),pos=copy.findIndex(r=>r.id===id);
    if(pos<0)throw Error('Policy not found.');
    copy.splice(Math.max(0,Math.min(to,copy.length-1)),0,copy.splice(pos,1)[0]);return copy
  }
  return {columns,base,ds,targets,services,all,expected,clean,validate,matches,find,review,original,labs,recommended,progress,fix,move}
}
