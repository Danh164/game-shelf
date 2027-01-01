import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';

if (Capacitor.isNativePlatform()) {
  document.documentElement.classList.add('app-native');
  const icons = {
    all:'<path d="M3 8a4 4 0 0 1 4-3h10a4 4 0 0 1 4 3l2 8a3 3 0 0 1-5 3l-3-3H9l-3 3a3 3 0 0 1-5-3z"/><path d="M7 8v6m-3-3h6m6-1h.01m3 3h.01"/>',
    favorites:'<path d="M20.8 8.6c0 4.5-8.8 10-8.8 10S3.2 13.1 3.2 8.6A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.8 1.8z"/>',
    recent:'<path d="M3 12a9 9 0 1 1 3 6.7M3 12V5m0 7h7m2-5v5l4 2"/>'
  };
  document.querySelectorAll('.tabs-mobile [data-filter]').forEach(button=>{
    const label=button.textContent;
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[button.dataset.filter]+'</svg><span>'+label+'</span>';
  });
  const notice=document.createElement('div');
  notice.className='native-network';notice.setAttribute('role','status');
  notice.textContent='Không có mạng. Kết nối Internet để mở các game online.';
  document.querySelector('.topbar').after(notice);
  function refreshNetwork(){notice.hidden=navigator.onLine;}
  refreshNetwork();window.addEventListener('online',refreshNetwork);window.addEventListener('offline',refreshNetwork);

  // Use native system-bar control instead of browser fullscreen inside the WebView.
  let barsQueue=Promise.resolve();
  let lastImmersive=null;
  function syncBars(){
    const active=!player.hidden&&player.classList.contains('is-immersive');
    if(active===lastImmersive)return;
    lastImmersive=active;
    barsQueue=barsQueue.catch(()=>{}).then(async()=>{
      if(active)await SystemBars.hide();
      else {await SystemBars.show();await SystemBars.setStyle({style:SystemBarsStyle.Dark});}
    }).catch(error=>console.warn('System bars:',error));
  }
  playerFull.removeEventListener('click',toggleFullscreen);
  playerFull.addEventListener('click',()=>{
    if(!playingGame)return;
    immersiveFallback=!immersiveFallback;updateFullscreen();syncBars();
  });
  new MutationObserver(syncBars).observe(player,{attributes:true,attributeFilter:['class','hidden']});
  syncBars();

  // Only our locally bundled shell has the native bridge; external URLs stay outside it.
  document.querySelector('#player-external').addEventListener('click',event=>{
    event.preventDefault();
    if(playingGame)Browser.open({url:playingGame.url}).catch(()=>console.warn('Cannot open game in system browser'));
  });
  if(Capacitor.getPlatform()==='android'){
    App.addListener('backButton',()=>{
      if(playingGame){
        if(player.classList.contains('is-immersive')){immersiveFallback=false;updateFullscreen();syncBars();}
        else closeGame();
        return;
      }
      const search=document.querySelector('#search');
      if(filter!=='all'||genre!=='all'||search.value){filter='all';genre='all';search.value='';render();window.scrollTo(0,0);return;}
      App.minimizeApp().catch(()=>{});
    }).catch(error=>console.warn('Android back:',error));
  }
}
