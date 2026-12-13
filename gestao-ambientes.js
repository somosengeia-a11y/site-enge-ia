(() => {
  const frame = document.querySelector('.gestao-central-inner > iframe');
  if (!frame) return;
  const bar = document.createElement('div');
  bar.className = 'gestao-ambientes';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Escolha o ambiente 3D');
  frame.before(bar);
  function connect() {
    const doc = frame.contentDocument;
    const original = doc?.querySelector('.intro');
    const choices = [...(original?.querySelectorAll('[data-environment]') || [])];
    if (!choices.length || original.hidden) return;
    const loading = doc.querySelector('#loading');
    if (loading && !loading.classList.contains('hidden')) {
      const observer = new MutationObserver(() => {
        observer.disconnect();
        connect();
      });
      observer.observe(loading, {attributes:true, attributeFilter:['class']});
      return;
    }
    const buttons = choices.map(choice => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = choice.textContent;
      button.addEventListener('click', () => {
        choice.click();
        sync();
      });
      return button;
    });
    function sync() {
      choices.forEach((choice,i) => buttons[i].setAttribute('aria-pressed',choice.getAttribute('aria-pressed')));
    }
    sync();
    bar.replaceChildren(...buttons);
    original.hidden = true;
  }
  frame.addEventListener('load',connect);
  connect();
})();
