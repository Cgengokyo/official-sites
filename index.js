const $ = selector => document.querySelector(selector);
const root = new URL('.', document.currentScript.src);
const menu = $('.menu');
function toggleMenu(open) {
  $('#nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
document.addEventListener('click', event => {
  toggleMenu(menu.contains(event.target) && menu.getAttribute('aria-expanded') === 'false');
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav.open')) {
    toggleMenu(false);
    menu.focus();
  }
});
if ($('#path')) $('#path').textContent = location.pathname;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('sw-cgengokyo.js', root)).catch(console.warn);
}

if ($('#hero-image')) {
  startSlideshow($('#hero-image'));
  setupDevTools();
}

function startSlideshow(first) {
  const frame = first.parentElement;
  const slides = [first];
  // The old sixth URL repeated the second banner.
  for (const file of ['FSNqyKZ.png','yUpZk3W.png','XyPN5B3.png','ZD02dK2.png']) {
    const image = new Image();
    image.referrerPolicy = 'no-referrer';
    image.alt = 'C言語教';
    image.src = 'https://i.imgur.com/'+file;
    slides.push(image);
  }

  let current = -1;
  function advance() {
    for (let step=1;step<=slides.length;step++) {
      const index = (current+step)%slides.length;
      const slide = slides[index];
      if (!slide.naturalWidth || !slide.complete) continue;
      current=index;
      frame.replaceChildren(slide);
      slide.id='hero-image';
      frame.hidden=false;
      break;
    }
  }
  function showFirstAvailable() {
    if (current===-1 && first.complete) advance();
  }
  for (const slide of slides) {
    slide.addEventListener('load',showFirstAvailable,{once:true});
  }
  first.addEventListener('error',showFirstAvailable,{once:true});
  showFirstAvailable();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (!document.hidden && !reduced.matches) advance();
  },5000);
}

// DevTools formats individual log entries. Its input is JavaScript.
function setupDevTools() {
  const style = 'background:#000;color:#ff545e;font: bold 14px monospace;padding:5px 10px';
  const history = [];
  const files = {
    'hello.c':'#include <stdio.h>\nint main(void) { puts("Hello, World!"); return 0; }',
    'README.txt': 'Welcome to our F**kin\' Site!\nいつでも入信お待ちしております。今なら入会金・年会費が￥114514!'
  };
  const commands = {
    help: () => 'cgengokyo("/help")\n/help   /whoami   /pwd   /ls   /cat hello.c\n/uname  /date     /echo  /history   /hello',
    whoami: () => 'guest',
    pwd: () => '/home/guest',
    ls: () => Object.keys(files).join('  '),
    cat: file => Object.hasOwn(files,file) ? files[file] : 'cat: '+file+': No such file or directory',
    uname: () => 'C言語教 OS 11.45.14',
    date: () => new Date().toString(),
    echo: arg => arg,
    hello: () => 'Hello, World!',
    history: () => history.map((line,i) => (i+1)+'  '+line).join('\n')
  };
  window.cgengokyo = (text='/help') => {
    const line=String(text).trim();
    const [name,...args]=line.replace(/^\//,'').split(/\s+/);
    history.push(line);
    if (history.length>50) history.shift();
    const result=Object.hasOwn(commands,name) ? commands[name](args.join(' ')) : name+': command not found';
    console.log('%cguest@cgengokyo:~$ %s\n%s',style,line,result);
  };
  console.log('%c%s\n%s',style,files['README.txt'],'guest@cgengokyo:~$ cgengokyo("/help")');
}
