(() => {
  const $=id=>document.getElementById(id);
  $('mix-info').onclick=()=>$('mix-dialog').showModal();
  $('clear-local').onclick=()=>{
    if(liveRoom.connected||$('game-screen').classList.contains('active'))return alert(slText("Sluit eerst het spel en de kamer."));
    if(!confirm(slText("Favorieten en instellingen wissen? Slokzi begint opnieuw.")))return;
    try{
      for(const key of Object.keys(localStorage))if(/^(?:slokzi|slokkie)[.-]/.test(key))localStorage.removeItem(key);
      location.reload();
    }catch{$('clear-local').textContent=slText("Opslag is hier niet beschikbaar");}
  };
  const native=window.Capacitor?.isNativePlatform?.();
  const App=window.Capacitor?.Plugins?.App;
  if(native&&App)App.addListener('backButton',()=>{
    const dialog=document.querySelector('dialog[open]');
    if(dialog?.classList.contains('end-stage'))return dialog.querySelector('.end-other')?.click();
    if(dialog)return dialog.close();
    const pop=document.querySelector(':popover-open');
    if(pop)return pop.hidePopover();
    const modal=[...document.querySelectorAll('.modal-backdrop.open')].at(-1);
    if(modal){
      if(modal.id==='guest-join-profile-modal')return $('cancel-guest-join').click();
      if(modal.id==='qr-modal')return window.closeQrModal();
      if(modal.id==='players-modal')return closePlayersModal();
      if(!['goose-action-modal','room-board-notice'].includes(modal.id))modal.classList.remove('open');
      return;
    }
    const active=document.querySelector('.screen.active')?.id;
    if(active==='game-screen')return (roomSession.isHost?$('game-back-btn'):$('game-leave-room-btn')).click();
    if(active==='setup-screen')return $('setup-back-btn').click();
    if(active==='hub-screen'&&!liveRoom.connected)return showScreen('splash-screen');
    App.minimizeApp();
  });
})();
