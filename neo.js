/* ═══════════════ NEO CAD · presentation layer ═══════════════
   The rooms are rendered by the Cupboard CAD engine in embed mode (an <iframe>);
   this file only drives it through postMessage and dresses the page. */
(function(){
  "use strict";
  var $=function(s,r){ return (r||document).querySelector(s); }, $all=function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

  /* ── engine location: local dev server or the public engine ── */
  var ENGINE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "http://localhost:4180/" : "https://devkancheti4-design.github.io/cupboard-cad/";   /* GitHub Pages: always the latest engine, no host badge */
  var ACCESS_CODES = ["NEO-2026","NEOCAD","PRIVATE-PREVIEW"];   /* change these; also accepted as ?key= */

  /* ── access gate ── */
  var gate=$("#gate"), key=(new URLSearchParams(location.search).get("key")||"").trim().toUpperCase();
  function accepted(k){ return ACCESS_CODES.indexOf(k)>=0; }
  function openGate(){ gate.classList.add("off"); document.body.classList.add("in"); startScenes(); }
  $("#gateForm").addEventListener("submit",function(e){
    e.preventDefault(); var v=($("#gateKey").value||"").trim().toUpperCase();
    if(accepted(v)){ try{ localStorage.setItem("neo-key",v); }catch(e2){} openGate(); }
    else { $("#gateMsg").textContent="That code isn't on the list. Request a demo below."; $("#gateKey").focus(); }
  });
  $all("[data-gate-skip]").forEach(function(a){ a.addEventListener("click",function(){ gate.classList.add("off"); startScenes(); }); });

  /* ── cursor + magnetic buttons ── */
  var cur=$("#cursor");
  window.addEventListener("pointermove",function(e){ cur.style.left=e.clientX+"px"; cur.style.top=e.clientY+"px"; cur.classList.remove("hide"); });
  window.addEventListener("pointerleave",function(){ cur.classList.add("hide"); });
  $all("a,button,.rcard,.chip,.tog,.act,input,textarea").forEach(function(el){ el.addEventListener("pointerenter",function(){ cur.classList.add("big"); }); el.addEventListener("pointerleave",function(){ cur.classList.remove("big"); }); });
  $all("iframe").forEach(function(f){ f.addEventListener("pointerenter",function(){ cur.classList.add("hide"); }); f.addEventListener("pointerleave",function(){ cur.classList.remove("hide"); }); });
  $all(".magnetic").forEach(function(b){
    b.addEventListener("pointermove",function(e){ var r=b.getBoundingClientRect(), dx=(e.clientX-(r.left+r.width/2))/r.width, dy=(e.clientY-(r.top+r.height/2))/r.height; b.style.transform="translate("+(dx*10)+"px,"+(dy*8)+"px)"; });
    b.addEventListener("pointerleave",function(){ b.style.transform=""; });
  });

  /* ── nav + reveals + counters ── */
  var nav=$("#nav");
  window.addEventListener("scroll",function(){ nav.classList.toggle("solid",window.scrollY>40); },{passive:true});
  var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }); },{rootMargin:"-8% 0px"});
  $all(".reveal").forEach(function(el){ io.observe(el); });
  var cio=new IntersectionObserver(function(es){ es.forEach(function(en){ if(!en.isIntersecting) return; cio.unobserve(en.target); var el=en.target, to=+el.dataset.count, t0=performance.now();
    (function step(){ var p=Math.min(1,(performance.now()-t0)/1400), e=1-Math.pow(1-p,3); el.textContent=Math.round(to*e).toLocaleString(); if(p<1) requestAnimationFrame(step); })(); }); },{threshold:.5});
  $all("[data-count]").forEach(function(el){ cio.observe(el); });

  /* ── rooms come from rooms.js (design your own there); this list is only a fallback ── */
  var ROOMS=(window.NEO_ROOMS && window.NEO_ROOMS.length)?window.NEO_ROOMS:[
    {id:"master",name:"Master Bedroom",blurb:"Sliding glass wardrobe, floating dresser, TV wall."},
    {id:"guest",name:"Guest Bedroom",blurb:"Four-door walnut wardrobe with loft and a floating vanity."},
    {id:"kids",name:"Kids' Bedroom",blurb:"Pastel wardrobe, open shelving, a compact vanity."},
    {id:"walkin",name:"Walk-in Wardrobe",blurb:"Open oak wardrobe wall, shelving and a lit vanity."},
    {id:"kitchenL",name:"L-shape Kitchen",blurb:"Sage base, oak wall units, oven tower and dishwasher."},
    {id:"island",name:"Island Kitchen",blurb:"Handleless white L with a waterfall island."},
    {id:"galley",name:"Parallel Kitchen",blurb:"Charcoal and walnut galley with loft units."},
    {id:"ukitchen",name:"U-shape Kitchen",blurb:"Macchiato and coffee U with oven tower and lofts."},
    {id:"mediawall",name:"Living Room · Media Wall",blurb:"Fluted walnut wall, smoked-glass towers, 75-inch screen."},
    {id:"lounge",name:"Living Room · Lounge",blurb:"Floating console under a fluted panel, walnut shelving."},
    {id:"dining",name:"Dining Room",blurb:"Buffet with fluted-glass hutch and a sideboard."},
    {id:"dressing",name:"Dressing Room",blurb:"Dressing wall with towers and a smoked-glass wardrobe."},
    {id:"study",name:"Home Office",blurb:"Floating desk with shelves, tall cabinet, open shelving."},
    {id:"foyer",name:"Foyer",blurb:"Shoe cabinet, loft above and a tall walnut cupboard."},
    {id:"bar",name:"Home Bar & Lounge",blurb:"Gloss bar wall with glass display and a marble TV wall."}
  ];
  var FINISHES=(window.NEO_FINISH_LIST && window.NEO_FINISH_LIST.length)?window.NEO_FINISH_LIST:[
    {id:"walnut",name:"Walnut",hex:"#6E4E35"},{id:"oak",name:"Light Oak",hex:"#D9BE97"},{id:"sage",name:"Sage Matte",hex:"#8E9C86"},
    {id:"charcoal",name:"Charcoal Matte",hex:"#3B3D40"},{id:"gloss",name:"Gloss White",hex:"#F4F3EF"},{id:"glass",name:"Fluted Glass · Black",hex:"#2a2a2e"}
  ];
  /* a room with its own units is sent as a definition; a bare id uses the engine's built-in room */
  function roomMsg(id){ var r=ROOMS.filter(function(x){ return x.id===id; })[0]; return (r && r.units && r.units.length)?{cmd:"room",def:r}:{cmd:"room",id:id}; }
  var state={room:"master",finish:"",units:[],doors:false,exploded:false,tour:false};

  /* room rail */
  var rail=$("#roomRail");
  ROOMS.forEach(function(r,i){
    var b=document.createElement("button"); b.className="rcard"; b.type="button";
    b.innerHTML='<div class="img" style="background-image:url(rooms/'+r.id+'.jpg)"><span class="idx mono">'+String(i+1).padStart(2,"0")+'</span></div><div class="body"><h4>'+r.name+'</h4><p>'+r.blurb+'</p></div>';
    b.addEventListener("click",function(){ setRoom(r.id); $("#studio").scrollIntoView({behavior:"smooth",block:"start"}); });
    rail.appendChild(b);
  });
  $all(".rbtn").forEach(function(b){ b.addEventListener("click",function(){ rail.scrollBy({left:(+b.dataset.dir)*rail.clientWidth*0.8,behavior:"smooth"}); }); });

  /* studio chips */
  var roomChips=$("#roomChips"), finishChips=$("#finishChips");
  ROOMS.forEach(function(r){ var c=document.createElement("button"); c.className="chip"+(r.id===state.room?" is-on":""); c.type="button"; c.textContent=r.name; c.dataset.room=r.id; c.addEventListener("click",function(){ setRoom(r.id); }); roomChips.appendChild(c); });
  FINISHES.forEach(function(f){ var c=document.createElement("button"); c.className="chip"; c.type="button"; c.innerHTML='<span class="sw" style="background:'+f.hex+'"></span>'+f.name; c.dataset.finish=f.id; c.addEventListener("click",function(){ setFinish(f.id); }); finishChips.appendChild(c); });
  $("[data-finish='']",finishChips).addEventListener("click",function(){ setFinish(""); });

  /* ── engine frames ── */
  var hero=$("#heroFrame"), studio=$("#studioFrame"), started=false;
  function startScenes(){
    if(started) return; started=true;
    $("#heroFrame").src=ENGINE+"?embed=1&theme=neo&room=master&tour=1&handles=0";
    $("#studioFrame").src=ENGINE+"?embed=1&theme=neo&room="+state.room;
  }
  function send(msg){ try{ studio.contentWindow.postMessage(msg,"*"); }catch(e){} }
  function setRoom(id){
    state.room=id; state.finish=""; state.doors=false; state.exploded=false; state.tour=false;
    $all(".chip",roomChips).forEach(function(c){ c.classList.toggle("is-on",c.dataset.room===id); });
    $all(".chip",finishChips).forEach(function(c){ c.classList.toggle("is-on",c.dataset.finish===""); });
    $all(".act").forEach(function(a){ a.classList.remove("is-on"); });
    var r=ROOMS.filter(function(x){ return x.id===id; })[0]; $("#hudRoom").textContent=(r?r.name:id).toUpperCase(); $("#hudFinish").textContent="AS DESIGNED";
    send(roomMsg(id));
  }
  function setFinish(fid){
    state.finish=fid;
    $all(".chip",finishChips).forEach(function(c){ c.classList.toggle("is-on",c.dataset.finish===fid); });
    var f=FINISHES.filter(function(x){ return x.id===fid; })[0]; $("#hudFinish").textContent=(f?f.name:"As designed").toUpperCase();
    if(fid) send({cmd:"finish",id:fid}); else send(roomMsg(state.room));
  }
  $all(".act").forEach(function(b){
    b.addEventListener("click",function(){
      var a=b.dataset.act;
      if(a==="doors"){ state.doors=!state.doors; b.classList.toggle("is-on",state.doors); send({cmd:"doors",open:state.doors}); }
      if(a==="explode"){ state.exploded=!state.exploded; b.classList.toggle("is-on",state.exploded); send({cmd:"explode",on:state.exploded}); setHint(state.exploded); }
      if(a==="assemble"){ state.exploded=false; $("[data-act='explode']").classList.remove("is-on"); send({cmd:"assemble"}); setHint(false); }
      if(a==="tour"){ state.tour=!state.tour; b.classList.toggle("is-on",state.tour); send({cmd:"tour",on:state.tour}); }
      if(a==="reset"){ state.doors=false; state.exploded=false; state.tour=false; $all(".act").forEach(function(x){ x.classList.remove("is-on"); }); send({cmd:"reset"}); send({cmd:"doors",open:false}); setHint(false); }
    });
  });

  /* ── customer brief → the engine arranges the room ── */
  state.bed=""; state.style="";
  $all("#bedChips .chip").forEach(function(c){ c.addEventListener("click",function(){ state.bed=c.dataset.bed; $all("#bedChips .chip").forEach(function(x){ x.classList.toggle("is-on",x===c); }); }); });
  $all("#styleChips .chip").forEach(function(c){ c.addEventListener("click",function(){ state.style=c.dataset.style; $all("#styleChips .chip").forEach(function(x){ x.classList.toggle("is-on",x===c); }); }); });
  function sendBrief(extra){
    var excl=[]; $all("#unitToggles .tog").forEach(function(t,i){ if(!state.units[i]) excl.push(t.querySelector("span").firstChild.textContent.trim()); });
    var b=Object.assign({bed:state.bed||null,minimal:state.style==="minimal",exclude:excl},extra||{});
    if(b.minimal){ state.finish="white"; $all(".chip",finishChips).forEach(function(c){ c.classList.remove("is-on"); }); $("#hudFinish").textContent="WHITE MATTE · HANDLELESS"; }
    send({cmd:"brief",brief:b});
  }
  $("#arrangeBtn").addEventListener("click",function(){ sendBrief(); });

  /* ── the demo: a scripted customer conversation, played in the studio ── */
  var cap=$("#demoCap"), demoRunning=false;
  function caption(html,ms){ return new Promise(function(res){ cap.innerHTML=html; cap.hidden=false; setTimeout(res,ms); }); }
  function playDemo(){
    if(demoRunning) return; demoRunning=true;
    $("#studio").scrollIntoView({behavior:"smooth",block:"start"});
    (async function(){
      await caption("<b>Customer:</b> “It’s for the kids’ room.”",1200);
      setRoom("kids"); await caption("<b>Neo:</b> Kids' Bedroom — wardrobe, open shelving, study vanity.",2600);
      await caption("<b>Customer:</b> “We need a double bed in there. Keep the cupboards minimal — white, no handles. No TV. No dressing unit.”",3200);
      state.bed="double"; $all("#bedChips .chip").forEach(function(x){ x.classList.toggle("is-on",x.dataset.bed==="double"); });
      state.style="minimal"; $all("#styleChips .chip").forEach(function(x){ x.classList.toggle("is-on",x.dataset.style==="minimal"); });
      sendBrief({bed:"double",minimal:true,exclude:["TV","Dressing","vanity"]});
      await caption("<b>Neo:</b> Bed footprint placed, room grown to fit it, vanity switched off, cupboards in white handleless.",3200);
      send({cmd:"doors",open:true}); state.doors=true; $("[data-act='doors']").classList.add("is-on");
      await caption("<b>Neo:</b> Every door opens. Every shelf is where the cutting list says it is.",2600);
      send({cmd:"doors",open:false}); state.doors=false; $("[data-act='doors']").classList.remove("is-on");
      send({cmd:"tour",on:true}); state.tour=true; $("[data-act='tour']").classList.add("is-on");
      await caption("<b>Neo:</b> This is the model they take home — priced from the same panels the factory will cut.",4200);
      cap.hidden=true; demoRunning=false;
    })();
  }
  $("#playDemo").addEventListener("click",function(e){ e.preventDefault(); playDemo(); });

  /* messages back from the engine: unit list + live stats */
  window.addEventListener("message",function(ev){
    var m=ev.data||{}; if(m.src!=="cupboard-cad") return;
    /* the browser dropped a 3D view to save memory (mostly phones): reload that frame */
    if(m.event==="error"){ [hero,studio].forEach(function(f){ if(f && ev.source===f.contentWindow){ var s=f.src; setTimeout(function(){ f.src=s; },800); } }); return; }
    if(m.event==="select" && ev.source===studio.contentWindow){ showSel(m.item); return; }
    if(m.event==="stats" && ev.source===studio.contentWindow){
      var st=m.stats||{};
      $("#stUnits").textContent=st.units!=null?st.units:"–"; $("#stPanels").textContent=st.panels!=null?st.panels:"–";
      $("#stSft").textContent=st.sft!=null?Math.round(st.sft):"–"; $("#stBoards").textContent=st.boards!=null?st.boards:"–";
      renderUnits(st.pieces||[]);
      var rs=$("#roomSize");
      if(rs){ if(st.roomW){ rs.hidden=false; $("#roomDims").textContent=st.roomW+" × "+st.roomD+" MM"; $("#roomExt").textContent=st.extendable?"DRAG THE BLUE DOTS ON THE FLOOR TO EXTEND THE SPACE — THE FURNITURE STAYS PUT":"FIXED LAYOUT"; } else rs.hidden=true; }
      $("#reqRoom").value=state.room+(st.roomW?" ("+st.roomW+"×"+st.roomD+")":""); $("#reqFinish").value=state.finish||"as designed";
    }
  });
  /* a tapped panel in the exploded view: what it is, its size, its laminate, its edge-banding */
  var selCard=$("#selCard"), hint=$("#sceneHint");
  function showSel(item){
    if(!item){ selCard.hidden=true; return; }
    $("#selUnit").textContent=(item.unit||"UNIT").toUpperCase();
    $("#selPart").textContent=item.part||"Panel";
    $("#selDims").textContent=[item.w,item.h,item.d].filter(function(v){ return v>0; }).join(" × ")+" MM";
    var lamEl=$("#selLam"), sw=$("#selSw");
    if(item.laminate){ lamEl.hidden=false; sw.style.background=item.laminate.hex; $("#selLamName").textContent=item.laminate.code+" · "+item.laminate.name; }
    else lamEl.hidden=true;
    $("#selEdges").textContent=item.edges!=null?("PVC EDGE BAND ON "+item.edges+" EDGE"+(item.edges===1?"":"S")+(item.grain?" · "+item.grain.toUpperCase()+" GRAIN":"")):"";
    selCard.hidden=false;
  }
  function setHint(exploded){ hint.textContent=exploded?"TAKEN APART — TAP ANY PANEL TO SEE WHAT IT IS · DRAG TO ORBIT 360°":"DRAG TO ORBIT 360° · SCROLL TO ZOOM · TAP A DOOR TO OPEN IT"; if(!exploded) showSel(null); }
  function renderUnits(pieces){
    var box=$("#unitToggles"); box.innerHTML="";
    state.units=pieces.map(function(p){ return p.on; });
    pieces.forEach(function(p,i){
      var row=document.createElement("div"); row.className="urow";
      var t=document.createElement("button"); t.type="button"; t.className="tog"+(p.on?" is-on":" off");
      t.innerHTML='<span>'+p.label+'<span class="sub">'+(p.preset||"")+' · '+p.panels+' panels</span></span><span class="sw"></span>';
      t.addEventListener("click",function(){ state.units[i]=!state.units[i]; send({cmd:"units",on:state.units}); });
      row.appendChild(t);
      /* every design is replaceable: any other catalogue style of the same size */
      if(p.styles && p.styles.length){
        var sel=document.createElement("select"); sel.className="restyle"; sel.setAttribute("aria-label","Replace design for "+p.label);
        var o0=document.createElement("option"); o0.value=""; o0.textContent="Replace design…"; sel.appendChild(o0);
        p.styles.forEach(function(s){ var o=document.createElement("option"); o.value=s; o.textContent=s; if(s===p.style) o.selected=true; sel.appendChild(o); });
        sel.addEventListener("change",function(){ if(sel.value) send({cmd:"restyle",index:i,style:sel.value}); });
        row.appendChild(sel);
      }
      box.appendChild(row);
    });
  }

  /* request form: Netlify Forms. On Netlify itself it posts to "/"; on any other host (GitHub Pages)
     it posts natively to the Netlify site's endpoint through a hidden frame, which needs no CORS. */
  var FORM_ENDPOINT="https://neo-cad-preview.netlify.app/";
  $("#reqForm").addEventListener("submit",function(e){
    var f=e.target;
    if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){ e.preventDefault(); $("#reqMsg").textContent="Form posts through Netlify Forms once hosted."; return; }
    if(/netlify\.app$/.test(location.hostname)){
      e.preventDefault(); var data=new FormData(f);
      fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(data).toString()})
        .then(function(r){ $("#reqMsg").textContent=r.ok?"Received. We'll reply within a working day.":"Couldn't send — email us instead."; if(r.ok) f.reset(); })
        .catch(function(){ $("#reqMsg").textContent="Couldn't send — email us instead."; });
      return;
    }
    f.action=FORM_ENDPOINT; f.target="reqSink";                         /* native submit, response lands in the hidden frame */
    setTimeout(function(){ $("#reqMsg").textContent="Received. We'll reply within a working day."; f.reset(); },900);
  });
  $("#priceBtn").addEventListener("click",function(){ $("#reqRoom").value=state.room; $("#reqFinish").value=state.finish||"as designed"; });

  /* returning visitors and ?key= links skip the gate — checked last, once everything above exists */
  try{ if(accepted(key)) localStorage.setItem("neo-key",key); if(accepted((localStorage.getItem("neo-key")||"").toUpperCase())) openGate(); }catch(e){}
})();
