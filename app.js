(function(){
"use strict";
var SAMPLES={
 weak:{title:"The Locked Room Murder Nobody Solved",thumb:"LOCKED ROOM",payoff:"The key on the floor was planted after the door was sealed.",
  opening:"Hey guys welcome back to the channel. In today's video we're going to talk about something really interesting. Before we start, make sure to subscribe and check the link in the description. This video is sponsored by a VPN service, use code mystery10. So anyway, let's get into it. There was a man found in a room in 1932. The door was locked from inside. Police never explained how the killer left."},
 strong:{title:"The Locked Room Murder Nobody Solved",thumb:"LOCKED ROOM",payoff:"The key on the floor was planted after the door was sealed.",
  opening:"A man was found dead in a room locked from the inside — so how did the killer leave? In 1932 police broke down the door of the locked room and found no window open. It was a murder nobody solved. The only clue was a key on the floor. Here is what investigators missed."}
};
function $(id){return document.getElementById(id);}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");}
function load(name){var s=SAMPLES[name];$("title").value=s.title;$("thumb").value=s.thumb;$("opening").value=s.opening;$("payoff").value=s.payoff;run();}
function run(){
 var r=window.HookLab.audit({title:$("title").value,thumbnailText:$("thumb").value,opening:$("opening").value,payoff:$("payoff").value});
 var h='<div class="summary"><span class="badge pass">'+r.counts.pass+' pass</span><span class="badge warn">'+r.counts.warn+' warn</span><span class="badge fail">'+r.counts.fail+' fail</span><span class="badge" style="background:#232936;color:#cfd6e4">hook lands '+(r.hookTime||"—")+'</span><span class="badge" style="background:#232936;color:#cfd6e4">'+(r.timestamped?"timestamped":"estimated @150wpm")+' · '+r.duration+'</span></div>';
 r.checks.forEach(function(c){
  h+='<div class="check"><h3>'+esc(c.label)+' <span class="badge '+c.status+'">'+c.status+'</span></h3><div>'+esc(c.note)+'</div>';
  c.evidence.forEach(function(e){h+='<div class="ev"><span class="ts">'+esc(e.time)+'</span> “'+esc(e.quote)+'”</div>';});
  h+='</div>';
 });
 h+='<h2>Rewritten openings (your own material, reordered)</h2>';
 r.rewrites.forEach(function(rw){h+='<div class="rw"><strong>'+esc(rw.name)+'</strong><div class="hint">'+esc(rw.note)+'</div><p>'+esc(rw.sentences.join(" "))+'</p></div>';});
 h+='<h2>Do not publish until</h2><ul>';r.checklist.forEach(function(c){h+='<li>'+esc(c)+'</li>';});h+='</ul>';
 $("out").innerHTML=h;
}
$("auditBtn").addEventListener("click",run);
$("weakBtn").addEventListener("click",function(){load("weak");});
$("strongBtn").addEventListener("click",function(){load("strong");});
["title","thumb","opening","payoff"].forEach(function(id){$(id).addEventListener("input",run);});
load("weak");
})();
