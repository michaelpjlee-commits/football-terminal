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
    mountMany("shop-leagues",["premier-league","scotland"]);
  }
})();
