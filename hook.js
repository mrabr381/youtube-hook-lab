// Hook Lab — deterministic opening audit. Pure logic, no network.
// Rubric language only: flags risk, never predicts audience behaviour.
(function (root) {
  "use strict";
  var WPS = 150 / 60; // 150 wpm = 2.5 words/sec
  var STOP = new Set(("the a an and or of to in on for with is are was were be been it its this that these those i you he she we they my your his her our their me him them us what why how when where who which nobody no not never dont cant").split(" "));
  var FILLER = ["welcome back","welcome to the channel","hey guys","hello everyone","in today's video","in todays video","in this video we","before we start","before we begin","before we get started","let's get into it","lets get into it","make sure to subscribe","don't forget to subscribe","thanks for watching","as always","so anyway","without further ado"];
  var SPONSOR = ["sponsored by","this video is sponsored","thanks to our sponsor","our sponsor","use code","promo code","link in the description","check the link","subscribe","hit the bell","smash that like"];
  var TENSION = ["why","how did","how could","what if","secret","nobody","never explained","no one","mystery","hidden","impossible","but ","yet ","until","turns out","missed","wrong"];
  var PAYOFF_MARK = ["here's","here is","it turns out","the answer","because","found","discovered","revealed","the clue","evidence","in fact"];

  function words(t){ return (String(t||"").toLowerCase().match(/[a-z0-9']+/g)||[]); }
  function fmt(sec){ sec=Math.max(0,Math.round(sec)); var m=Math.floor(sec/60), s=sec%60; return m+":"+(s<10?"0":"")+s; }
  function keywords(text){ var seen=new Set(), out=[]; words(text).forEach(function(w){ var c=w.replace(/'/g,""); if(c.length>=3 && !STOP.has(c) && !seen.has(c)){seen.add(c);out.push(c);} }); return out; }
  function splitSentences(text){ var m=String(text||"").match(/[^.!?\n]+[.!?]+|[^.!?\n]+$/g)||[]; return m.map(function(s){return s.trim();}).filter(Boolean); }

  function parseTranscript(text){
    var lines=String(text||"").split(/\n+/).map(function(l){return l.trim();}).filter(Boolean);
    var sentences=[], clock=0, timestamped=false;
    lines.forEach(function(line){
      var m=line.match(/^\[?(\d{1,2}):(\d{2})\]?\s*[-–—]?\s*(.*)$/);
      var base=clock, body=line;
      if(m){ timestamped=true; base=(+m[1])*60+(+m[2]); body=m[3]; }
      var offset=0;
      splitSentences(body).forEach(function(s){
        var n=words(s).length; if(!n) return;
        var start=base+offset/WPS;
        sentences.push({text:s, start:start, end:start+n/WPS, wordCount:n, estimated:!timestamped});
        offset+=n;
      });
      clock=base+offset/WPS;
    });
    return {sentences:sentences, timestamped:timestamped, duration:clock};
  }

  function hasAny(text, phrases){ var t=" "+String(text).toLowerCase()+" "; return phrases.filter(function(p){ return t.indexOf(p)>-1; }); }
  function density(sent, kws){ if(!sent.wordCount) return 0; var w=words(sent.text); var hit=w.filter(function(x){return kws.indexOf(x.replace(/'/g,""))>-1;}).length; return hit/sent.wordCount; }

  function audit(input){
    input=input||{};
    var title=input.title||"", thumb=input.thumbnailText||"", payoff=input.payoff||"";
    var parsed=parseTranscript(input.opening||"");
    var sents=parsed.sentences;
    var kws=keywords(title+" "+thumb);
    var payoffKws=keywords(payoff);
    var allText=sents.map(function(s){return s.text;}).join(" ");
    var allWords=new Set(words(allText).map(function(w){return w.replace(/'/g,"");}));

    // hook lands = first sentence naming a packaging keyword or asking a question
    var hookIdx=-1;
    for(var i=0;i<sents.length;i++){ var w=words(sents[i].text); if(sents[i].text.indexOf("?")>-1 || w.some(function(x){return kws.indexOf(x.replace(/'/g,""))>-1;})){ hookIdx=i; break; } }
    var hookTime = hookIdx>-1 ? sents[hookIdx].start : null;

    // 1 promise alignment
    var present=kws.filter(function(k){return allWords.has(k);});
    var missing=kws.filter(function(k){return !allWords.has(k);});
    var firstKwTime=null, firstKwSent=null;
    sents.forEach(function(s){ if(firstKwTime!==null) return; var w=words(s.text); var hit=w.filter(function(x){return kws.indexOf(x.replace(/'/g,""))>-1;}); if(hit.length){ firstKwTime=s.start; firstKwSent=s; } });
    var ratio = kws.length? present.length/kws.length : 0;
    var c1status = (kws.length===0) ? "warn" : (ratio>=0.5 && firstKwTime!==null && firstKwTime<=10) ? "pass" : (present.length>0) ? "warn" : "fail";
    var c1={id:"promise", label:"Promise alignment", status:c1status,
      note: kws.length===0 ? "No usable keywords in the title/thumbnail text." :
        present.length===0 ? "Risk: none of the packaging keywords ("+kws.join(", ")+") appear in the opening." :
        "Packaging keywords named: "+present.join(", ")+". Core subject first named at "+fmt(firstKwTime)+"." + (missing.length? " Not named: "+missing.join(", ")+"." : ""),
      evidence: firstKwSent? [{quote:firstKwSent.text, time:fmt(firstKwSent.start)}]:[]};

    // 2 slow setup
    var fillerHits=[];
    sents.forEach(function(s,idx){ var f=hasAny(s.text,FILLER); if(f.length && (hookIdx===-1 || idx<hookIdx || idx===hookIdx && f.length)) fillerHits.push({quote:s.text,time:fmt(s.start),phrases:f,beforeHook: hookIdx===-1||idx<hookIdx}); });
    var fillerBefore=fillerHits.filter(function(h){return h.beforeHook;});
    var c2={id:"setup", label:"Slow setup", status: fillerBefore.length? "fail" : (fillerHits.length? "warn":"pass"),
      note: fillerBefore.length? "Risk: greeting/intro filler runs before the hook lands ("+fillerBefore.map(function(h){return h.time;}).join(", ")+")." : fillerHits.length? "Filler phrases present, but after the hook lands." : "No greeting/intro filler before the hook.",
      evidence: fillerHits.map(function(h){return {quote:h.quote,time:h.time};})};

    // 3 curiosity gap in first 15s
    var gapSent=null;
    sents.forEach(function(s){ if(gapSent||s.start>15) return; if(hasAny(s.text,SPONSOR).length) return; if(s.text.indexOf("?")>-1 || hasAny(s.text,TENSION).length) gapSent=s; });
    var c3={id:"curiosity", label:"Curiosity gap (first 15s)", status: gapSent? "pass":"fail",
      note: gapSent? "An open question/tension is set up at "+fmt(gapSent.start)+"." : "Risk: no open question or tension marker in the first 15 seconds.",
      evidence: gapSent? [{quote:gapSent.text,time:fmt(gapSent.start)}]:[]};

    // 4 payoff timing
    var payoffSent=null;
    sents.forEach(function(s){ if(payoffSent) return; if(hasAny(s.text,SPONSOR).length) return; var digit=/\b\d+\b/.test(s.text); var mark=hasAny(s.text,PAYOFF_MARK).length>0; var pk=payoffKws.length && words(s.text).some(function(x){return payoffKws.indexOf(x.replace(/'/g,""))>-1;}); if(digit||mark||pk) payoffSent=s; });
    var c4status = !payoffSent? "fail" : payoffSent.start<=20? "pass" : payoffSent.start<=40? "warn":"fail";
    var c4={id:"payoff", label:"Payoff timing", status:c4status,
      note: payoffSent? "First concrete payoff/fact lands at "+fmt(payoffSent.start)+"." : "Risk: no concrete fact or payoff marker found in the opening.",
      evidence: payoffSent? [{quote:payoffSent.text,time:fmt(payoffSent.start)}]:[]};

    // 5 sponsor / CTA first
    var sponsorHits=[];
    sents.forEach(function(s,idx){ var f=hasAny(s.text,SPONSOR); if(f.length) sponsorHits.push({quote:s.text,time:fmt(s.start),beforeHook: hookIdx===-1||idx<hookIdx, early:s.start<=15}); });
    var sponsorEarly=sponsorHits.filter(function(h){return h.beforeHook||h.early;});
    var c5={id:"sponsor", label:"Sponsor / CTA placement", status: sponsorEarly.length? "fail" : (sponsorHits.length? "warn":"pass"),
      note: sponsorEarly.length? "Risk: sponsor/CTA material appears before the hook lands ("+sponsorEarly.map(function(h){return h.time;}).join(", ")+")." : sponsorHits.length? "Sponsor/CTA present, but after the hook." : "No sponsor/CTA material in the opening.",
      evidence: sponsorHits.map(function(h){return {quote:h.quote,time:h.time};})};

    // 6 dead setup
    var dead=[];
    sents.forEach(function(s,idx){ if(hookIdx>-1 && idx>=hookIdx) return; if(s.wordCount>=6 && density(s,kws)<0.1 && !hasAny(s.text,SPONSOR).length) dead.push({quote:s.text,time:fmt(s.start)}); });
    var c6={id:"dead", label:"Dead setup", status: dead.length>=2? "fail" : dead.length===1? "warn":"pass",
      note: dead.length? "Risk: "+dead.length+" sentence(s) before the hook carry almost no packaging keywords." : "No low-information sentences before the hook.",
      evidence: dead};

    var checks=[c1,c2,c3,c4,c5,c6];
    var counts={pass:0,warn:0,fail:0}; checks.forEach(function(c){counts[c.status]++;});

    // rewrites: reorder/tighten ONLY the creator's own sentences (+ payoff line if given)
    var payoffLine = payoff? splitSentences(payoff) : [];
    function isFiller(s){ return hasAny(s.text,FILLER).length>0; }
    function isSponsor(s){ return hasAny(s.text,SPONSOR).length>0; }
    var clean=sents.filter(function(s){return !isFiller(s)&&!isSponsor(s);});
    var question=clean.filter(function(s){return s.text.indexOf("?")>-1;})[0]||clean.filter(function(s){return hasAny(s.text,TENSION).length;})[0]||null;
    var kwSent=clean.filter(function(s){return words(s.text).some(function(x){return kws.indexOf(x.replace(/'/g,""))>-1;});})[0]||null;
    var payoffS = payoffSent && clean.indexOf(payoffSent)>-1 ? payoffSent : (clean.filter(function(s){return /\d/.test(s.text);})[0]||null);
    function build(order, extraPayoff){
      var seen=new Set(), out=[];
      order.forEach(function(s){ if(s && !seen.has(s.text)){seen.add(s.text); out.push(s.text);} });
      if(extraPayoff) payoffLine.forEach(function(p){ if(!seen.has(p)){seen.add(p); out.push(p);} });
      clean.forEach(function(s){ if(!seen.has(s.text)){seen.add(s.text); out.push(s.text);} });
      return out;
    }
    var rewrites=[
      {name:"Payoff first", note:"Reordering of your own sentences: concrete fact (and your stated payoff) moved to the front.", sentences: build([payoffS, question||kwSent], true)},
      {name:"Question first", note:"Reordering of your own sentences: open question/tension leads, then subject, then fact.", sentences: build([question, kwSent, payoffS], false)},
      {name:"Tight cut", note:"Your own sentences with filler/sponsor lines removed, original order kept.", sentences: build([], false)}
    ].filter(function(r){return r.sentences.length>0;});

    var checklist=[];
    if(c1.status!=="pass") checklist.push("Name the title's core subject in the first 10 seconds.");
    if(c2.status!=="pass") checklist.push("Cut or move greeting/intro filler to after the hook.");
    if(c3.status!=="pass") checklist.push("Open a question or tension within the first 15 seconds.");
    if(c4.status!=="pass") checklist.push("Deliver one concrete fact/payoff earlier in the opening.");
    if(c5.status!=="pass") checklist.push("Move sponsor/CTA material to after the hook lands.");
    if(c6.status!=="pass") checklist.push("Remove low-information setup sentences before the hook.");
    if(!checklist.length) checklist.push("No blocking flags — still re-read the opening aloud once before publishing.");

    return {checks:checks, counts:counts, hookTime: hookTime===null?null:fmt(hookTime), keywords:kws,
      sentences:sents.map(function(s){return {text:s.text,time:fmt(s.start),start:s.start};}),
      timestamped:parsed.timestamped, duration:fmt(parsed.duration), rewrites:rewrites, checklist:checklist};
  }

  var api={audit:audit, parseTranscript:parseTranscript, keywords:keywords, fmt:fmt, splitSentences:splitSentences};
  if(typeof module!=="undefined" && module.exports) module.exports=api;
  root.HookLab=api;
})(typeof window!=="undefined"?window:globalThis);
