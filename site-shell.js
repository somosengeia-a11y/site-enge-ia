const menu = document.querySelector('.site-header .menu-toggle');
const nav = document.querySelector('.site-header #main-navigation');

if (menu && nav) {
  const menuLabel = menu.querySelector('.sr-only');
  function setOpen(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (menuLabel) menuLabel.textContent = open ? 'Fechar menu' : 'Abrir menu';
  }
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menu.focus();
    }
  });
  document.addEventListener('click',event=>{
    if (!nav.contains(event.target) && !menu.contains(event.target)) setOpen(false);
  });
  document.addEventListener('focusin',event=>{
    if (!nav.contains(event.target) && !menu.contains(event.target)) setOpen(false);
  });
}

if(document.querySelector('main#inicio')){
  const followOldSection=()=>{
    if(location.hash==='#contato'||location.hash==='#equipe'){
      location.replace(location.hash.slice(1)+'.html'+location.search);
    }
  };
  followOldSection();
  window.addEventListener('hashchange',followOldSection);
}
