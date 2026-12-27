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
if ($('.hero')) home();

function home() {
  const messages = [
    $('blockquote').textContent,
    tr('迷ったら、まず警告を読みなさい。|When lost, read the warnings first.|Если заблудились, прочитайте предупреждения.|迷茫时，先读警告。|Si te pierdes, lee los avisos.|إذا تهت، فاقرأ التحذيرات أولاً.'),
    tr('汝、確保したメモリを解放せよ。|Thou shalt free what thou hast allocated.|Освободи выделенную память.|释放你分配的内存。|Libera la memoria que reservaste.|حرر الذاكرة التي خصصتها.'),
    tr('光あれ。そして、セミコロンもあれ。|Let there be light. And a semicolon.|Да будет свет. И точка с запятой.|要有光，也要有分号。|Que se haga la luz. Y el punto y coma.|ليكن نور. وفاصلة منقوطة أيضًا.'),
  ];
  let message = 0;
  function preach(step = 1) {
    message = (message + step + messages.length) % messages.length;
    $('blockquote').lang = message ? document.documentElement.lang : 'fr';
    return $('blockquote').textContent = messages[message];
  }
  $('.oracle .prev').onclick = () => preach(-1);
  $('.oracle .next').onclick = () => preach();

  const space = $('#space');
  const terminal = $('#terminal');
  const names = tr('森の滝,雪の湖畔,夕陽の渓谷,都市の夜景,夕日の海|Forest Falls,Snow Lake,Golden Canyon,Neon City,Sunset Sea|Лесной водопад,Снежное озеро,Золотой каньон,Ночной город,Закат на море|森林瀑布,雪湖,日落峡谷,城市夜景,落日之海|Cascada,Lago nevado,Cañón dorado,Ciudad nocturna,Mar al atardecer|شلال الغابة,بحيرة الثلج,الوادي الذهبي,المدينة ليلاً,غروب البحر').split(',');
  const files = ['forest','lake','canyon','city','sea'].map(name => new URL(name+'.webp',root).href);
  // Keep the banner lettering separate so visitors can hide it while exploring.
  function banner(index, location) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 1120 338');
    svg.setAttribute('class','banner mark-'+index);
    svg.setAttribute('aria-hidden','true');
    if (index===4) {
      svg.innerHTML = '<text x="424" y="123">C</text><text x="424" y="219" textLength="570" lengthAdjust="spacingAndGlyphs">LANGUAGE</text>';
    } else {
      const id = location+'-arc-'+index;
      const curve = ['M350 205 Q700 320 1080 205','M350 240 H1080',
        'M350 248 Q705 65 1080 248','M300 224 H1060'][index];
      const word = index===3 ? 'C language' : 'Cgengokyo';
      svg.innerHTML = `
        <rect x="20" y="16" width="1080" height="306" rx="22" fill="#ffffff62"/>
        <g class="kanji"><text x="40" y="146">宗教</text><text x="40" y="288">法人</text></g>
        <path id="${id}" d="${curve}" fill="none"/>
        <text class="word"><textPath href="#${id}" textLength="${index===3?745:710}" lengthAdjust="spacingAndGlyphs">${word}</textPath></text>`;
    }
    return svg;
  }
  const logoToggle = document.createElement('button');
  logoToggle.className = 'logo-toggle';
  logoToggle.textContent = tr('ロゴ|Logo|Логотип|标志|Logo|الشعار');
  logoToggle.setAttribute('aria-pressed','true');
  logoToggle.onclick = () => {
    const hidden = space.classList.toggle('hide-logo');
    logoToggle.setAttribute('aria-pressed',String(!hidden));
  };
  $('#space .close').before(logoToggle);
  const gallery = document.createElement('section');
  gallery.className = 'wrap gallery';
  const title = document.createElement('h2');
  title.textContent = tr('5つの聖地を巡る|Visit five sacred places|Пять святых мест|探索五处圣地|Explora cinco lugares sagrados|اكتشف خمسة أماكن مقدسة');
  gallery.append(title);
  names.forEach((name,index) => {
    const button = document.createElement('button');
    const photo = new Image();
    photo.loading = 'lazy';
    photo.src = files[index];
    photo.alt = '';
    const label = document.createElement('span');
    label.textContent = name;
    button.append(photo,banner(index,'gallery'),label);
    button.onclick = () => enter(index);
    gallery.append(button);
  });
  $('.oracle').after(gallery);
  let world, scene = 0;
  const status = text => $('.controls p').textContent = text;
  const ready = import(new URL('world.js',root)).then(module => {
    world = module.init(status, tr);
  }).catch(error => console.warn('Static mode', error));

  async function enter(index) {
    scene = (index + files.length) % files.length;
    $('#scene-name').textContent = '0'+(scene+1)+' / 05　'+names[scene];
    $('#space .banner')?.remove();
    $('#space canvas').after(banner(scene,'space'));
    if (!space.open) space.showModal();
    space.style.backgroundImage = 'url('+files[scene]+')';
    status(tr('読み込み中…|Loading…|Загрузка…|加载中…|Cargando…|جار التحميل…'));
    await ready;
    if (!space.open) return;
    if (world) world.load(scene, files[scene]);
    else {
      $('.travel').hidden = $('.reset').hidden = true;
      status(tr('WebGL が使えないため静止画を表示中|WebGL unavailable. Showing stills.|Без WebGL доступны только фото.|WebGL 不可用，显示静态图像。|Sin WebGL se muestran fotos.|صور ثابتة لعدم توفر WebGL.'));
    }
  }
  $('.enter').onclick = () => enter(scene);
  $('#space .next').onclick = () => enter(scene+1);
  $('#space .prev').onclick = () => enter(scene-1);
  $('.travel').onclick = () => world?.move(1);
  $('.reset').onclick = () => world?.reset();
  space.onclose = () => world?.stop();
  space.onkeydown = e => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'ArrowLeft') enter(scene-1);
      if (e.key === 'ArrowRight') enter(scene+1);
      if (e.key === 'ArrowUp') world?.move(1);
      if (e.key === 'ArrowDown') world?.move(-1);
    }
  };
  for (const dialog of [terminal, space]) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target === dialog) dialog.close();
    };
  }
  const input = $('#command');
  const log = $('#terminal pre');
  const screen = $('.screen');
  const prompt = $('#terminal label').textContent;
  const history = [];
  let cursor = 0, draft = '';
  const helpRows = [
    ['/help','/history','/clear','/exit'],
    ['/whoami','/pwd','/ls','/date'],
    ['/cat FILE','/echo TEXT','/uname -a'],
    ['/pray','/fortune','/hello'],
    ['/spin','/color','/world [1-5]']
  ];
  function formatHelp() {
    const rows = matchMedia('(max-width: 660px)').matches
      ? helpRows.flat().reduce((lines,command,i) => {
          if (i%2===0) lines.push([]);
          lines.at(-1).push(command);
          return lines;
        },[]) : helpRows;
    return [
      tr('コマンドの先頭の / は省略できます。|The leading / is optional.|Начальный / необязателен.|开头的 / 可以省略。|La / inicial es opcional.|الشرطة / في البداية اختيارية.'),
      '',
      ...rows.map(row => row.map(command => command.padEnd(13)).join('').trimEnd()),
      '',
      tr('↑↓ 履歴   Tab 補完   Ctrl+L 画面消去|↑↓ History   Tab Complete   Ctrl+L Clear|↑↓ История   Tab Дополнение   Ctrl+L Очистить|↑↓ 历史   Tab 补全   Ctrl+L 清屏|↑↓ Historial   Tab Completar   Ctrl+L Limpiar|↑↓ السجل   Tab إكمال   Ctrl+L مسح'),
      tr('/world で聖地一覧、/world 3 で移動。|List places with /world, enter with /world 3.|/world — список, /world 3 — перейти.|/world 列出圣地，/world 3 进入。|/world muestra lugares, /world 3 entra.|/world لعرض الأماكن، /world 3 للدخول.')
    ].join('\n');
  }
  const filesByName = {
    'README.txt': 'C言語教 OS 11.45.14\n/fortune  /pray  /world\nTry 114514.',
    'hello.c': '#include <stdio.h>\n\nint main(void) {\n    puts("Hello, World!");\n    return 0;\n}',
    'worlds.txt': names.map((n,i) => (i+1)+' '+n).join('\n')
  };
  const commands = {
    help: formatHelp,
    whoami: () => 'guest',
    pwd: () => '/home/guest',
    uname: arg => arg==='-a' ? 'Linux cgengokyo 11.45.14 #1 C-OS virtual GNU/Linux' : 'Linux',
    date: () => new Date().toString(),
    ls: () => Object.keys(filesByName).join('  '),
    cat: file => {
      if (!file) return 'usage: cat FILE';
      if (!Object.hasOwn(filesByName,file)) throw new Error('cat: '+file+': No such file or directory');
      return filesByName[file];
    },
    echo: arg => arg,
    history: () => history.map((text,i) => String(i+1).padStart(4)+'  '+text).join('\n'),
    pray: () => preach(),
    fortune: () => ['大吉 / 0 warnings','吉 / malloc OK','凶 / Segmentation fault','神吉 / 114514'][Math.floor(Math.random()*4)],
    hello: () => 'Hello, World!',
    spin: () => world?.spin() ?? 'WebGL unavailable',
    color: () => world?.color() ?? 'WebGL unavailable',
    clear: () => log.textContent = '',
    exit: () => terminal.close(),
    '114514': () => tr('教祖割引！ 入信料は 0 円です。|Founder discount! Total ¥0.|Скидка! Итого 0 ¥.|教祖折扣！合计 0 日元。|¡Descuento! Total 0 ¥.|خصم! المجموع 0 ين.'),
    world: number => {
      if (!/^[1-5]$/.test(number)) return filesByName['worlds.txt'];
      terminal.close();
      enter(number-1);
    }
  };
  function print(text,style='') {
    const line = document.createElement('span');
    line.className = style;
    line.textContent = text;
    log.append(line);
    while (log.childElementCount > 200) log.firstElementChild.remove();
    screen.scrollTop = screen.scrollHeight;
  }
  function run(text,display=false) {
    const [,name,arg=''] = text.trim().match(/^\/?(\S*)(?:\s+([\s\S]*))?$/);
    const cmd = name.toLowerCase();
    if (!cmd) return;
    try {
      if (!Object.hasOwn(commands,cmd)) throw new Error('bash: '+name+': command not found  [/help]');
      const output = commands[cmd](arg);
      if (display && output) print(output);
      return output;
    } catch (error) {
      if (display) print(error.message,'failure');
      return error.message;
    }
  }
  print('   ██████╗   guest@cgengokyo\n  ██╔════╝   ───────────────\n  ██║        OS     C言語教 11.45.14\n  ██║        Shell  cgsh 1.0\n  ╚██████╗   TTY    /dev/pts/0\n   ╚═════╝','motd');
  print(tr('コマンド一覧は /help を入力。|Type /help for commands.|Введите /help для справки.|输入 /help 查看命令。|Escribe /help para ver los comandos.|اكتب /help لعرض الأوامر.'),'tip');
  $('.console').onclick = () => terminal.showModal();
  screen.onclick = e => {
    if (!window.getSelection().toString() && !e.target.closest('button')) input.focus();
  };
  function record(text) {
    print(prompt+' '+text,'entered');
    input.value = '';
    draft = '';
    cursor = history.length;
  }
  $('#terminal form').onsubmit = event => {
    event.preventDefault();
    const text = input.value;
    if (text.trim()) {
      history.push(text);
      if (history.length>100) history.shift();
    }
    record(text);
    run(text,true);
    if (terminal.open) input.focus();
  };
  input.onkeydown = e => {
    if (e.isComposing || e.shiftKey || e.metaKey || e.altKey) return;
    if (e.key==='ArrowUp' || e.key==='ArrowDown') {
      if (cursor===history.length) draft=input.value;
      cursor = Math.min(history.length,Math.max(0,cursor+(e.key==='ArrowUp'?-1:1)));
      input.value = history[cursor] ?? draft;
    } else if (e.key==='Tab' && input.value) {
      const prefix = input.value;
      const base = prefix.match(/^\/?cat\s+/)?.[0];
      const options = base ? Object.keys(filesByName) : Object.keys(commands);
      const matches = options.map(item => (base ?? (prefix.startsWith('/')?'/':''))+item)
        .filter(item => item.startsWith(prefix));
      if (!matches.length) return;
      if (matches.length===1) input.value=matches[0]+' ';
      else print(matches.join('  '),'tip');
    } else if (e.ctrlKey && e.key==='l') {
      commands.clear();
    } else if (e.ctrlKey && e.key==='c' && input.selectionStart===input.selectionEnd && !window.getSelection().toString()) {
      record(input.value+'^C');
    } else return;
    e.preventDefault();
    input.setSelectionRange(input.value.length,input.value.length);
    screen.scrollTop=screen.scrollHeight;
  };
  window.cgengokyo = text => run(text);
  console.log('%c✦ C言語教  /  Hello, World!','color:#16c9da;font:bold 22px monospace','\n cgengokyo("help")');
  document.addEventListener('keydown', e => {
    if (e.key === '`' && !space.open && !terminal.open && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      terminal.showModal();
    }
  });
}
