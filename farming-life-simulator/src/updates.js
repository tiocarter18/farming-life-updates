// Native Android updater UI. All network and installation operations occur in the
// signed Android wrapper, never through remote JavaScript or a web page.
let update={currentVersion:'0.18.0',stage:'idle',status:'Inicializando...',available:false,busy:false,notifications:false,server:''};
let dismissed=0,panel=null;
const $=id=>document.getElementById(id);
function native(){return window.CarterUpdates||null;}
function action(name){try{const n=native();if(n&&typeof n[name]==='function')n[name]();else if(!n)update.status='O instalador de atualizações está disponível apenas no APK Android.';}catch(e){update.status='Não foi possível executar esta ação.';}render();}
function receive(payload){if(typeof payload==='string'){try{payload=JSON.parse(payload);}catch{return;}}if(!payload||typeof payload!=='object')return;update={...update,...payload};render();}
function button(label,fn,cls='secondary'){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=fn;return b;}
function installAction(){if(update.stage==='ready')action('install');else if(update.available&&!update.busy)action('download');else action('check');}
function render(){
 const box=$('updateBanner'),show=!!update.available&&dismissed!==update.versionCode;
 if(box){box.hidden=!show;const label=$('updateBannerLabel'),description=$('updateBannerDetail'),btn=$('updateBannerAction');
  label.textContent=update.stage==='ready'?'Atualização pronta para instalar':'Nova versão '+(update.version||'')+' disponível';
  description.textContent=update.stage==='downloading'?'Baixando... '+(update.progress||0)+'%':update.stage==='verifying'?'Verificando assinatura…':update.stage==='ready'?'APK conferido. Confirme no Android.':'Toque para baixar a atualização.';
  btn.textContent=update.stage==='ready'?'Instalar':update.stage==='downloading'?'Baixando…':update.stage==='verifying'?'Verificando…':'Baixar';
  btn.disabled=!!update.busy;
 }
 if(!panel||!panel.isConnected)return;
 panel.querySelector('.update-current').textContent='Versão instalada: '+(update.currentVersion||'0.18.0');
 panel.querySelector('.update-server').textContent=update.server?update.server:'Servidor ainda não configurado';
 panel.querySelector('.update-status').textContent=!native()?'Abra o APK Android para usar as atualizações.':update.status;
 const note=panel.querySelector('.update-notes');note.textContent=update.available&&update.notes?'Novidades: '+update.notes:'';note.hidden=!note.textContent;
 const primary=panel.querySelector('.update-primary');primary.textContent=update.stage==='ready'?'Instalar atualização':update.stage==='downloading'?'Baixando '+(update.progress||0)+'%':update.stage==='verifying'?'Verificando APK…':update.available?'Baixar versão '+update.version:'Verificar atualizações';primary.disabled=!native()||update.busy;
 panel.querySelector('.update-config').disabled=!native()||update.busy;
 const notify=panel.querySelector('.update-notify');notify.textContent=update.notifications?'Notificações ativadas':'Ativar notificações';notify.disabled=!native();
 const prog=panel.querySelector('.update-progress');prog.hidden=update.stage!=='downloading'&&update.stage!=='verifying';prog.value=update.stage==='verifying'?100:Math.max(0,Math.min(100,update.progress||0));
}
function pull(){try{const n=native();if(n&&typeof n.getState==='function')receive(n.getState());else render();}catch{}}
export const updateUI={
 init(){window.CarterUpdateUI={receive};$('updateBannerAction').onclick=installAction;$('updateBannerClose').onclick=()=>{dismissed=update.versionCode;render();};pull();setInterval(pull,5000);},
 mount(parent){
  panel=document.createElement('section');panel.className='update-settings';
  const title=document.createElement('b');title.textContent='Atualizações do jogo';
  const version=document.createElement('p');version.className='update-current';
  const server=document.createElement('p');server.className='update-server';
  const status=document.createElement('p');status.className='update-status';
  const notes=document.createElement('p');notes.className='update-notes';notes.hidden=true;
  const progress=document.createElement('progress');progress.className='update-progress';progress.max=100;progress.value=0;progress.hidden=true;
  const primary=button('Verificar atualizações',installAction,'green update-primary');
  const config=button('Configurar servidor Vercel',()=>action('configure'),'secondary update-config');
  const notify=button('Ativar notificações',()=>action('notifications'),'secondary update-notify');
  panel.append(title,version,server,status,notes,progress,primary,config,notify);
  parent.append(panel);pull();render();
 }
};
