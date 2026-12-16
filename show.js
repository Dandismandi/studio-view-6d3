'use strict';
(async()=>{const fragment=location.hash.slice(1), status=document.querySelector('#status'), options=document.querySelector('#options');
if(!/^[A-Za-z0-9_-]{43}$/.test(fragment))return;
try {
  if(!globalThis.crypto?.subtle)throw new Error('Unsupported browser');
  status.textContent='Проверяю доступ…';
  const raw=Uint8Array.from(atob(fragment.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
  const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
  async function decrypt(name){const r=await fetch('./'+name+'.bin',{credentials:'omit'});if(!r.ok)throw Error('Missing');const b=new Uint8Array(await r.arrayBuffer());return new TextDecoder('utf-8',{fatal:true}).decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12)))}
  if(await decrypt('access')!=='view-v1')throw Error('Invalid');
  status.textContent='Выберите вариант. Можно открыть карточки, поиск и форму заявки.';
  options.hidden=false;
  for(const button of options.querySelectorAll('button'))button.onclick=async()=>{const controls=[...options.querySelectorAll('button')];controls.forEach(b=>b.disabled=true);status.textContent='Загружаю макет…';try{const doc=await decrypt(button.dataset.show);if(!doc.startsWith('<!doctype html>'))throw Error('Invalid');document.open();document.write(doc);document.close()}catch{controls.forEach(b=>b.disabled=false);status.textContent='Не удалось загрузить макет. Попробуйте ещё раз или откройте ссылку в Safari или Chrome.'}};
}catch{status.textContent='Макет закрыт. Проверьте, что ссылка скопирована целиком, и попробуйте открыть её в Safari или Chrome.'}
})();