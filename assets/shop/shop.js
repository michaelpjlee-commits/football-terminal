/* Football Terminal shop panel · by @tamerton. Data: /data/shop.json */
(function(){
  "use strict";
  var DATA=null, P=null, SRC="/data/shop.json";
  var TYPE={book:"BOOK",calendar:"CALENDAR 2027",gift:"OFFICIAL",shirt:"RETRO SHIRT",print:"PRINT"};
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function load(){ if(!P) P=fetch(SRC,{cache:"no-cache"}).then(function(r){return r.json();}).then(function(d){DATA=d;return d;}).catch(function(){return null;}); return P; }
  function find(key){
    if(!DATA||!key) return null; var q=String(key).toLowerCase(), S=DATA.shops||{};
    for(var k in S){ var c=S[k]; if(k===q||(c.aliases||[]).some(function(a){return String(a).toLowerCase()===q;})) return [k,c]; }
    return null;
  }
  function link(asin){ return "https://www.amazon.co.uk/dp/"+encodeURIComponent(asin)+"?tag="+encodeURIComponent((DATA&&DATA.tag)||"tamertonshop-21"); }
  function card(it,i){
    var t=it.type||"book";
    return '<a class="tshop-card t-'+esc(t)+'" href="'+link(it.asin)+'" target="_blank" rel="sponsored nofollow noopener" style="--i:'+i+'">'+
      '<span class="tshop-cover"><img src="'+esc(it.img)+'" alt="'+esc(it.title)+' cover" loading="lazy" width="160" height="240"></span>'+
      '<span class="tshop-tag">'+esc(TYPE[t]||t.toUpperCase())+'</span>'+
      '<span class="tshop-title">'+esc(it.title)+'</span>'+
      (it.by?'<span class="tshop-by">'+esc(it.by)+'</span>':'')+
      '<span class="tshop-hook">'+esc(it.hook||"")+'</span>'+
      '<span class="tshop-cta">VIEW ON AMAZON <b>&#9656;</b></span></a>';
  }
  function html(k,c,o){
    o=o||{}; var items=c.items||[]; if(!items.length) return "";
    var nb=items.filter(function(i){return i.type==="book";}).length;
    return '<section class="tshop" id="shop-'+esc(k)+'" data-shop="'+esc(k)+'">'+
      '<div class="tshop-head"><span class="tshop-sig">&#9635; SHOP</span><h2>'+esc(o.title||(c.name+(c.scope==="league"?" shelf":" shop")))+'</h2>'+
      '<span class="tshop-meta">'+items.length+' PICKS &middot; '+nb+' BOOKS'+(o.hub?'':' &middot; <a href="/shop.html">ALL SHOPS &#9656;</a>')+'</span></div>'+
      '<div class="tshop-grid">'+items.map(card).join("")+'</div>'+
      '<p class="tshop-disc">As an Amazon Associate, @tamerton earns from qualifying purchases.</p></section>';
  }
  function el_(e){ return typeof e==="string"?document.getElementById(e):e; }
  function mount(e,key,fb,o){ e=el_(e); if(!e) return P||load(); return load().then(function(){ var f=find(key)||find(fb); var want=f?f[0]:""; if(e.getAttribute("data-on")===want) return; e.setAttribute("data-on",want); e.innerHTML=f?html(f[0],f[1],o):""; }); }
  function mountMany(e,keys,o){ e=el_(e); if(!e) return; return load().then(function(){ e.innerHTML=keys.map(function(k){var f=find(k);return f?html(f[0],f[1],o):"";}).join(""); }); }
  window.TamShop={load:load,find:find,html:html,mount:mount,mountMany:mountMany,data:function(){return DATA;}};

  /* Terminal hooks: refresh the club shop whenever a club view re-renders. */
  function val(id){ var s=document.getElementById(id); return s&&s.value; }
  function lsGet(k){ try{return localStorage.getItem(k);}catch(e){return null;} }
  function hashTeam(re){ var m=location.hash.match(re); return m?decodeURIComponent(m[1]):null; }
  function sq(){ mount("shop-squads", val("teampick")||hashTeam(/^#squads\/([^\/]+)/)||lsGet("foot-term-team")||"Liverpool","premier-league"); }
  function sp(){ mount("shop-spfl", val("spflpick")||hashTeam(/^#(?:spfl|scotland)\/([^\/]+)/)||lsGet("foot-term-spfl")||"Celtic","scotland"); }
  function st(){ var k="lfc"; try{ if(typeof stClub==="function") k=stClub(); }catch(e){} mount("shop-sentiment",k,"premier-league"); }
  function hook(name,fn){ var o=window[name]; if(typeof o!=="function") return; window[name]=function(){ var r=o.apply(this,arguments); try{fn();}catch(e){} return r; }; }
  if(document.getElementById("shop-squads")){
    hook("renderSquad",sq); hook("renderSpfl",sp); hook("renderSentiment",st);
    sq(); sp(); st();
    mount("shop-overview","premier-league",null,{title:"Premier League shelf"});
    leagueShops();
    hook("renderLeagues",leagueShops);
  }

  /* Leagues tab: Premier League and Scotland shelves, plus the EFL division shelves for any of those divisions shown on the tab. */
  function leagueShops(){
    var slot=document.getElementById("shop-leagues"); if(!slot) return;
    var keys=["premier-league"], grid=document.getElementById("lif-grid");
    [["eng.2","championship"],["eng.3","league-one"],["eng.4","league-two"]].forEach(function(p){
      if(grid && grid.querySelector('[id="lif-'+p[0].replace(".","-")+'"]')) keys.push(p[1]);
    });
    keys.push("scotland");
    var sig=keys.join(","); if(slot.getAttribute("data-shelves")===sig) return;
    slot.setAttribute("data-shelves",sig);
    mountMany(slot,keys);
  }

  /* Site-wide shop links · by @tamerton.
     Every page that loads this file gets the standout SHOP button in its header/top bar.
     Article, match-report and head-to-head pages also get a compact shop strip at the end of the content. */
  var BAG='<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false"><path d="M6 8h12l1 12H5L6 8z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function navBtn(){
    var a=document.createElement("a");
    a.className="tshop-nav"; a.href="/shop.html"; a.setAttribute("aria-label","Shop");
    a.innerHTML=BAG+'<span>SHOP</span>';
    if(/^\/shop(\.html)?$/.test(location.pathname)) a.setAttribute("aria-current","page");
    return a;
  }
  function addNav(){
    if(document.querySelector(".tshop-nav")) return;
    var links=[].slice.call(document.querySelectorAll('a[href="/shop.html"],a[href="shop.html"],a[href="/shop"]'));
    var plain=links.filter(function(a){return !a.closest(".tshop") && !a.closest(".tshop-strip") && !a.closest("footer");})[0];
    if(plain){ plain.parentNode.replaceChild(navBtn(),plain); return; }
    var btn=navBtn(), host=null;
    var hdr=document.querySelector("body > header");
    if(hdr){
      host=hdr.querySelector(".status")||hdr.querySelector("nav.links")||hdr;
      if(host===hdr){ btn.style.marginLeft="auto"; }
      host.appendChild(btn); return;
    }
    var top=document.querySelector(".top");
    if(top){ top.appendChild(document.createTextNode(" \u00a0/\u00a0 ")); top.appendChild(btn); return; }
    var p=document.body.firstElementChild;
    if(p && p.tagName==="P" && p.querySelector("a")){ p.appendChild(document.createTextNode(" / ")); p.appendChild(btn); return; }
    btn.classList.add("tshop-nav-float"); document.body.appendChild(btn);
  }

  /* Which shelf suits this page? */
  var SCOT=["celtic","rangers","hearts","hibernian","hibs","aberdeen","dundee","falkirk","motherwell","kilmarnock","st-mirren","st mirren","livingston"];
  function slugTeams(){
    var f=location.pathname.split("/").pop().replace(/\.html$/,"").replace(/^\d{4}-\d{2}-\d{2}-/,"");
    var i=f.indexOf("-v-"); if(i<0) return [];
    return [f.slice(0,i),f.slice(i+3)];
  }
  function isScottish(teams){
    var lab=(document.querySelector("header small")||{}).textContent||"";
    var k=(document.querySelector(".kicker")||{}).textContent||"";
    if(/scott|spfl/i.test(lab+" "+k)) return true;
    return teams.some(function(t){return SCOT.indexOf(t)>=0;});
  }
  function pickShelves(){
    var path=location.pathname, teams=slugTeams(), keys=[], S=(DATA&&DATA.shops)||{};
    if(/^\/(reports|h2h)\//.test(path)){
      teams.forEach(function(t){ var f=find(t.replace(/-/g," "))||find(t); if(f && S[f[0]].scope!=="league" && keys.indexOf(f[0])<0) keys.push(f[0]); });
      if(keys.length>=1) return [keys[0]];
      return [isScottish(teams)?"scotland":"premier-league"];
    }
    /* articles: use the kicker and headline only, so a league-wide piece stays on the league shelf */
    var head=""; ["h1",".kicker"].forEach(function(q){ var e=document.querySelector(q); if(e) head+=" "+e.textContent; });
    head=" "+head.toLowerCase().replace(/[^a-z0-9]+/g," ")+" ";
    /* Collect every club name/alias found (whole words), then drop any match that sits
       inside a longer match, so "Dundee United" beats "Dundee" and "United", and "Hull City" beats "City". */
    var found=[];
    for(var k in S){ if(S[k].scope==="league") continue;
      var names=[k.replace(/-/g," "),S[k].name].concat(S[k].aliases||[]);
      names.forEach(function(nm){
        var n=String(nm).toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); if(n.length<=2) return;
        var needle=" "+n+" ", at=head.indexOf(needle);
        while(at>=0){ found.push({k:k,s:at+1,e:at+1+n.length,len:n.length}); at=head.indexOf(needle,at+1); }
      });
    }
    var hit=[];
    found.forEach(function(m){
      var inside=found.some(function(o){ return o.len>m.len && o.s<=m.s && o.e>=m.e; });
      if(!inside && hit.indexOf(m.k)<0) hit.push(m.k);
    });
    if(/\bman utd\b|\bmanchester united\b/.test(head) && S["man-united"] && hit.indexOf("man-united")<0) hit.push("man-united");
    if(hit.length>=1 && hit.length<=2 && !/school reports|all 20|every club/.test(head)) return [hit[0]];
    return [/scott|spfl/.test(head)?"scotland":"premier-league"];
  }
  function miniCard(it,i){
    var t=it.type||"book";
    return '<a class="tshop-card tshop-mini t-'+esc(t)+'" href="'+link(it.asin)+'" target="_blank" rel="sponsored nofollow noopener" style="--i:'+i+'">'+
      '<span class="tshop-cover"><img src="'+esc(it.img)+'" alt="'+esc(it.title)+' cover" loading="lazy" width="120" height="180"></span>'+
      '<span class="tshop-tag">'+esc(TYPE[t]||t.toUpperCase())+'</span>'+
      '<span class="tshop-title">'+esc(it.title)+'</span></a>';
  }
  function addStrip(){
    var path=location.pathname;
    if(!/^\/(articles|reports|h2h)\//.test(path) || /\/articles\/(index\.html)?$/.test(path)) return;
    if(document.querySelector(".tshop-strip")) return;
    load().then(function(){
      if(!DATA) return;
      var keys=pickShelves().filter(function(k){return find(k);});
      if(!keys.length) keys=[find("premier-league")?"premier-league":Object.keys(DATA.shops)[0]];
      var f=find(keys[0]); if(!f) return; var c=f[1], items=(c.items||[]).slice(0,4);
      if(!items.length) return;
      var league=c.scope==="league";
      var title=league?(c.name+" shelf"):(c.name+" shop");
      var sec=document.createElement("section");
      sec.className="tshop tshop-strip"; sec.setAttribute("data-shop",f[0]);
      sec.innerHTML='<div class="tshop-head"><span class="tshop-sig">&#9635; SHOP</span><h2>'+esc(title)+'</h2>'+
        '<span class="tshop-meta"><a class="tshop-visit" href="/shop.html#shop-'+esc(f[0])+'">VISIT THE SHOP &#9656;</a></span></div>'+
        '<div class="tshop-grid tshop-strip-grid">'+items.map(miniCard).join("")+'</div>'+
        '<p class="tshop-disc">As an Amazon Associate, @tamerton earns from qualifying purchases.</p>';
      var mfoot=document.querySelector(".mfoot");
      if(mfoot){ mfoot.parentNode.insertBefore(sec,mfoot); return; }
      var art=document.querySelector("article");
      if(art){ var ft=art.querySelector("footer"); if(ft) art.insertBefore(sec,ft); else art.appendChild(sec); return; }
      var main=document.querySelector("main"); (main||document.body).appendChild(sec);
    });
  }
  function boot(){ try{ addNav(); }catch(e){} try{ addStrip(); }catch(e){} }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
})();
