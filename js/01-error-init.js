window.__DUNGEON_START_ERRORS__=[];
window.addEventListener('error', function(e){
  window.__DUNGEON_START_ERRORS__.push(String(e.message||e.error||'unknown'));
  setTimeout(function(){
    var root=document.getElementById('root');
    if(root && /読み込み中/.test(root.innerText||'')){
      root.innerHTML='<div class="loading">起動エラー<small>'+window.__DUNGEON_START_ERRORS__.slice(-1)[0].replace(/[<>&]/g,'')+'</small></div>';
    }
  }, 300);
});