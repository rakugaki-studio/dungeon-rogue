setTimeout(function(){
  var root=document.getElementById('root');
  if(root && /読み込み中/.test(root.innerText||'')){
    try{
      if(window.React && window.ReactDOM && typeof App==='function'){
        window.__DUNGEON_REACT_ROOT__ = window.__DUNGEON_REACT_ROOT__ || ReactDOM.createRoot(root);
        window.__DUNGEON_REACT_ROOT__.render(React.createElement(App,null));
      }
    }catch(e){
      root.innerHTML='<div class="loading">起動エラー<small>'+String(e.message||e).replace(/[<>&]/g,'')+'</small></div>';
    }
  }
}, 1800);