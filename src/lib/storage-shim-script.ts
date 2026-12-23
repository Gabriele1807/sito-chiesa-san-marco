/**
 * Con i cookie bloccati il browser fa fallire anche solo la lettura di
 * `window.localStorage`, e il sito intero finiva in «This page couldn't load».
 * Script inline, primo nel layout: in quel caso mette al suo posto una memoria
 * che dura quanto la pagina.
 */
export const STORAGE_SHIM_SCRIPT = `["localStorage","sessionStorage"].forEach(function(n){try{window[n].length}catch(e){var m=new Map();Object.defineProperty(window,n,{configurable:true,value:{getItem:function(k){return m.has(k)?m.get(k):null},setItem:function(k,v){m.set(k,String(v))},removeItem:function(k){m.delete(k)},clear:function(){m.clear()},key:function(i){return Array.from(m.keys())[i]??null},get length(){return m.size}}})}})`;
