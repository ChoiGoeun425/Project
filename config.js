
/* config.js (hotfix) */
(function(){
  try {
    const stored = localStorage.getItem('API_BASE');
    const isFile = location.protocol === 'file:';
    const fallback = isFile ? 'http://127.0.0.1:8000' : location.origin;
    window.API_BASE = stored || fallback;
    console.log('[config] API_BASE =', window.API_BASE);
  } catch(e){
    window.API_BASE = 'http://127.0.0.1:8000';
  }
})();
