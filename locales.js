// Columns follow the language menu: Japanese, English, Russian, Chinese, Spanish, Arabic.
const languages = {ja:'日本語',en:'English',ru:'Русский',zh:'简体中文',es:'Español',ar:'العربية'};
const url = new URL(location.href);
const requested = url.searchParams.get('lang');
const locale = Object.hasOwn(languages,requested) ? requested : document.documentElement.lang;
const column = Object.keys(languages).indexOf(locale);
const tr = row => row.split('|')[column];
const directory = new URL('.',document.currentScript.src);
const path = url.pathname.slice(directory.pathname.length);
const isHome = Boolean(document.querySelector('.hero'));

function languageURL(lang) {
  const link = isHome ? new URL(lang==='en'?'en-US/':'./',directory) : new URL(location.href);
  link.hash = location.hash;
  link.searchParams.delete('lang');
  if (lang!=='ja' && !(lang==='en' && isHome)) link.searchParams.set('lang',lang);
  return link;
}

document.documentElement.lang = locale;
document.documentElement.dir = locale==='ar'?'rtl':'ltr';
const picker = document.querySelector('.lang');
const select = document.createElement('select');
select.setAttribute('aria-label',tr('言語|Language|Язык|语言|Idioma|اللغة'));
for (const [lang,label] of Object.entries(languages)) {
  const option = new Option(label,lang,false,lang===locale);
  option.lang = lang;
  select.add(option);
}
select.onchange = () => location.assign(languageURL(select.value));
const languageLabel = document.createElement('label');
languageLabel.className='lang';
languageLabel.append(picker.firstElementChild,locale.toUpperCase(),select);
picker.replaceWith(languageLabel);
for (const a of document.querySelectorAll('a[href]')) {
  if (a.origin!==location.origin || a.hash && a.pathname===location.pathname) continue;
  if (locale!=='ja') {
    const target = new URL(a.href);
    if (locale==='en' && target.pathname===directory.pathname+'index.html') target.pathname=directory.pathname+'en-US/';
    else target.searchParams.set('lang',locale);
    a.href=target;
  }
}

function label(selector,row) {
  const el = document.querySelector(selector);
  if (!el) return;
  const node = [...el.childNodes].find(n=>n.nodeType===3 && n.textContent.trim());
  if (node) node.textContent=tr(row);
}
function aria(selector,row) {
  for (const el of document.querySelectorAll(selector)) el.setAttribute('aria-label',tr(row));
}
label('nav a:first-child','ホーム|Home|Главная|首页|Inicio|الرئيسية');
label('nav a:nth-child(2)','教祖のお言葉|Teachings|Учение|教诲|Enseñanzas|التعاليم');
label('nav a:nth-child(3)','教団概要|About|О нас|关于我们|Nosotros|من نحن');
label('nav a:nth-child(4)','お知らせ|News|Новости|公告|Noticias|الأخبار');
label('nav a:nth-child(5)','利用規約|Terms|Правила|使用条款|Términos|الشروط');
label('.enroll','入信する|Join|Вступить|加入|Unirse|انضم');
aria('.menu','メニュー|Menu|Меню|菜单|Menú|القائمة');
label('.container>a.primary','ホームへ戻る|Home|На главную|返回首页|Inicio|الرئيسية');
if (isHome) {
  const title = tr('C言語の/光/が、/あなたを導く。|The /light/ of C/will guide you.|/Свет/ языка C/укажет путь.|C语言之/光//为你指路。|La /luz/ de C/te guiará.|/نور/ لغة C/يرشدك');
  const [before,highlight,after,line] = title.split('/');
  const span = document.createElement('span');
  span.textContent=highlight;
  document.querySelector('.hero h1').replaceChildren(before,span,after,document.createElement('br'),line);
  document.title = 'C言語教 ┃ '+title.replaceAll('/',' ');
  label('.intro p','神を信ずる貴方を救う宗教団体です。|We bring salvation to those who believe in God.|Мы несём спасение тем, кто верит в Бога.|我们为信仰神的人带来救赎。|Ofrecemos la salvación a quienes creen en Dios.|نحن جماعة دينية تقدم الخلاص لمن يؤمن بالله.');
  label('.enter','3D空間に入る|Enter 3D|Мир 3D|进入3D空间|Entrar en 3D|عالم ثلاثي الأبعاد');
  label('.console','コンソール|Console|Консоль|控制台|Consola|وحدة التحكم');
  label('.hint','ドラッグで回転|Drag to rotate|Вращайте мышью|拖动旋转|Arrastra para girar|اسحب للتدوير');
  label('.oracle h2','教祖のお言葉|Words from the Founder|Слова основателя|教祖的话|Palabras del fundador|كلمات المؤسس');
  label('.notice','※ 本サイトはフィクションです。実在の人物・団体とは一切関係ありません。|This site is fictional and unrelated to real people or organizations.|Все персонажи и организации вымышлены.|本站纯属虚构，与真实人物或团体无关。|Este sitio es ficticio y no está relacionado con personas ni entidades reales.|هذا الموقع خيالي ولا يرتبط بأي أشخاص أو مؤسسات حقيقية.');
  label('.info h2','教団概要|About us|О нас|关于我们|Nosotros|من نحن');
  label('dt','聖地|Holy land|Святое место|圣地|Lugar sagrado|الأرض المقدسة');
  label('dd a','ベーリング海 ↗|Bering Sea ↗|Берингово море ↗|白令海 ↗|Mar de Bering ↗|بحر بيرنغ ↗');
  label('dt:nth-of-type(2)','電話番号|Phone|Телефон|电话|Teléfono|الهاتف');
  label('dt:nth-of-type(3)','メール|Email|Почта|邮箱|Correo|البريد الإلكتروني');
  label('summary','持続可能な開発目標（SDGs）への貢献|Sustainable Development Goals|Цели устойчивого развития|可持续发展目标|Objetivos de Desarrollo Sostenible|أهداف التنمية المستدامة');
  label('details p','私たちC言語教は、持続可能な開発目標（SDGs）を支援しています。|We support the Sustainable Development Goals.|Мы поддерживаем цели устойчивого развития.|我们支持可持续发展目标。|Apoyamos los Objetivos de Desarrollo Sostenible.|نحن ندعم أهداف التنمية المستدامة.');
  label('.info .btn','お問い合わせ ↗|Contact us ↗|Связаться ↗|联系我们 ↗|Contacto ↗|اتصل بنا ↗');
  label('.join h2','さあ、あなたも光の一部へ。|Become a part of the light.|Станьте частью света.|成为光的一部分。|Forma parte de la luz.|كن جزءًا من النور.');
  label('.join a','今すぐ入信する|Join now|Вступить сейчас|现在加入|Únete ahora|انضم الآن');
  label('.travel','前進|Forward|Вперёд|前进|Avanzar|تقدّم');
  label('.reset','視点リセット|Reset view|Сброс|重置视角|Restablecer|إعادة ضبط');
  aria('.close','閉じる|Close|Закрыть|关闭|Cerrar|إغلاق');
  aria('.prev','前へ|Previous|Назад|上一个|Anterior|السابق');
  aria('.next','次へ|Next|Далее|下一个|Siguiente|التالي');
  aria('.seal','ドラッグで回転、タップで色を変更|Drag to rotate, tap to change color|Вращайте или нажмите для смены цвета|拖动旋转，点击换色|Arrastra para girar, toca para cambiar el color|اسحب للتدوير واضغط لتغيير اللون');
  aria('#space','3D空間|3D world|Мир 3D|3D空间|Mundo 3D|عالم ثلاثي الأبعاد');
  aria('#terminal','コンソール|Console|Консоль|控制台|Consola|وحدة التحكم');
}

if (!isHome && locale!=='ja') {
  const main = document.querySelector('main');
  const substitute = (selector, rows) => {
    const elements = main.querySelectorAll(selector);
    rows.forEach((row,i) => elements[i].textContent=tr('|'+row));
  };
  if (path==='terms.html') {
    substitute('h1',['Terms of use|Условия использования|使用条款|Términos de uso|شروط الاستخدام']);
    substitute('h2',[
      '1. Scope|1. Применение|1. 适用范围|1. Ámbito|1. النطاق',
      '2. Service and liability|2. Услуги и ответственность|2. 服务和免责|2. Servicio y responsabilidad|2. الخدمة والمسؤولية',
      '3. Payments (important)|3. Оплата (важно)|3. 付款（重要）|3. Pagos (importante)|3. الدفع (مهم)',
      '4. Privacy|4. Конфиденциальность|4. 隐私|4. Privacidad|4. الخصوصية',
      '5. Prohibited conduct|5. Запреты|5. 禁止行为|5. Prohibiciones|5. المحظورات',
      '6. Changes|6. Изменения|6. 条款变更|6. Cambios|6. التعديلات',
      '7. Law and jurisdiction|7. Применимое право и подсудность|7. 法律和管辖|7. Ley y jurisdicción|7. القانون والاختصاص'
    ]);
    substitute('.section-content p:not(:has(strong)),strong',[
      'Use of this site requires acceptance of these terms.|Пользуясь сайтом, вы соглашаетесь с этими условиями.|使用本网站须同意本条款。|El uso del sitio implica aceptar estos términos.|يتطلب استخدام هذا الموقع قبول هذه الشروط.',
      'This site provides information about C言語教.|Сайт рассказывает о C言語教.|本站提供有关C言語教的信息。|El sitio ofrece información sobre C言語教.|يقدم الموقع معلومات عن C言語教.',
      'The operator assumes no liability for damages arising from use of this site.|Администрация не отвечает за ущерб от использования сайта.|运营方不对使用本站产生的损失负责。|La administración no asume responsabilidad por daños derivados del uso del sitio.|لا يتحمل المشغل مسؤولية الأضرار الناجمة عن استخدام الموقع.',
      'Everything here is fictional. No payment is required.|Всё вымышлено. Платить не нужно.|本页纯属虚构，无需付款。|Todo es ficticio. No se requiere ningún pago.|كل المحتوى خيالي ولا يلزم دفع أي مبلغ.',
      'Personal data helps us respond to inquiries and improve services. See the separate privacy policy for details.|Личные данные используются для ответов и улучшения услуг. Подробности в политике конфиденциальности.|个人信息用于回复咨询和改进服务，详情见隐私政策。|Usamos datos personales para responder consultas y mejorar servicios. Consulta la política de privacidad.|نستخدم البيانات الشخصية للرد على الاستفسارات وتحسين الخدمات. راجع سياسة الخصوصية.',
      'Examples of prohibited actions|Запрещается, например|禁止行为包括|Ejemplos de acciones prohibidas|من أمثلة الأفعال المحظورة',
      'These terms may change without notice. Important changes will be announced here.|Условия могут меняться без предупреждения. Важные изменения публикуются на сайте.|条款可能随时修改，重大变更将在本站公告。|Los términos pueden cambiar sin aviso. Anunciaremos aquí los cambios importantes.|قد تتغير الشروط دون إشعار وسنعلن التغييرات المهمة هنا.',
      'Japanese law applies. The Tokyo District Court has first-instance jurisdiction.|Действует право Японии. Первая инстанция — Токийский окружной суд.|适用日本法律，由东京地方法院一审管辖。|Rige la ley japonesa. El Tribunal de Distrito de Tokio tiene jurisdicción en primera instancia.|يسري القانون الياباني وتختص محكمة طوكيو الجزئية بالنظر في النزاعات ابتدائيًا.'
    ]);
    substitute('li',[
      'Misuse or disruption|Злоупотребление и помехи работе|滥用或干扰服务|Uso indebido o interrupción|إساءة الاستخدام أو تعطيل الخدمة',
      'Infringing rights, including copyright|Нарушение прав, включая авторские|侵犯版权等权利|Infringir derechos de terceros|انتهاك حقوق الآخرين',
      'Illegal acts or encouraging them|Нарушение закона или подстрекательство|违法或鼓励违法|Actos ilegales o su incitación|مخالفة القانون أو التحريض عليها'
    ]);
  }
  if (path==='notification.html') {
    substitute('h1',['News|Новости|公告|Noticias|الأخبار']);
    for (const el of main.querySelectorAll('.category')) el.textContent=main.querySelector('h1').textContent;
    substitute('.title',[
      'Follow our new Instagram account!|Подпишитесь на наш новый Instagram!|关注我们的新 Instagram 账号！|¡Sigue nuestra nueva cuenta de Instagram!|تابعوا حسابنا الجديد على إنستغرام!',
      'The site has a new design. Some sections are under construction.|Мы обновили сайт. Некоторые разделы ещё в работе.|网站已改版，部分区域仍在建设中。|Hemos renovado el sitio. Algunas secciones siguen en obras.|جددنا الموقع وبعض الأقسام قيد الإنشاء.',
      'We lost access to this Instagram account and created a new one.|Мы потеряли доступ к этому аккаунту и создали новый.|旧账号无法登录，已创建新账号。|Perdimos acceso a esta cuenta y creamos otra.|فقدنا الوصول إلى هذا الحساب وأنشأنا حسابًا جديدًا.',
      'Join us on LINE!|Мы в LINE!|添加我们的 LINE！|¡Únete a LINE!|انضم إلينا على LINE!',
      'Our site is live!|Сайт открыт!|网站上线了！|¡Lanzamos el sitio!|أطلقنا الموقع!'
    ]);
  }
  if (path==='invoice.html') {
    substitute('h1',['Welcome aboard!|Добро пожаловать!|欢迎加入！|¡Te damos la bienvenida!|أهلًا بك!']);
    substitute('strong',[
      'This is a parody. No actual registration or payment.|Это пародия. Регистрации и платежей нет.|仅为虚构体验，不会实际注册或收费。|Esto es una parodia. No hay registro ni pago real.|هذه محاكاة ساخرة، لا تسجيل أو دفع فعلي.',
      'Total ¥0|Итого 0 ¥|合计 0 日元|Total 0 ¥|المجموع 0 ين'
    ]);
    substitute('h2',['Joining fee ¥114,514|Взнос 114 514 ¥|入会费 114,514 日元|Cuota 114 514 ¥|رسوم الانضمام 114٬514 ين']);
    substitute('p',[
      'You received a fictional invoice.|Вам пришёл вымышленный счёт.|你收到了一张虚构账单。|Recibiste una factura ficticia.|وصلتك فاتورة خيالية.',
      'Fictional bank, Yakusa branch|Вымышленный банк, отделение Якуса|虚构银行 八草支行|Banco ficticio, sucursal de Yakusa|بنك خيالي، فرع ياكوسا',
      'Fictional discount −¥114,514|Скидка −114 514 ¥|虚构优惠 −114,514 日元|Descuento ficticio −114 514 ¥|خصم خيالي −114٬514 ين',
      'Unexpected bills may be scams. Do not rush to pay. Talk to someone you trust.|Неожиданный счёт может быть обманом. Не спешите платить. Посоветуйтесь с близкими.|突然的账单可能是诈骗，不要急于支付，请咨询可信赖的人。|Una factura inesperada puede ser una estafa. Antes de pagar, habla con alguien de confianza.|قد تكون الفاتورة المفاجئة احتيالًا. لا تتسرع بالدفع واستشر شخصًا تثق به.'
    ]);
    label('.container div>a','お問い合わせ|Contact ↗|Связаться ↗|联系我们 ↗|Contacto ↗|اتصل بنا ↗');
  }
  if (path==='inquiry.html') {
    substitute('h1',['Contact|Связаться|联系我们|Contacto|اتصل بنا']);
    label('.container div>a','|Open Google Forms ↗|Открыть Google Forms ↗|打开 Google 表单 ↗|Abrir Google Forms ↗|افتح نماذج Google ↗');
  }
  if (path==='offline.html') {
    substitute('h1',['Offline|Нет сети|离线|Sin conexión|غير متصل']);
    label('.container div','|Check your connection and try again.|Проверьте соединение и повторите попытку.|请检查网络连接并重试。|Comprueba la conexión e inténtalo otra vez.|تحقق من اتصالك وأعد المحاولة.');
  }
  if (document.querySelector('#path')) label('.container div','|Page not found|Страница не найдена|未找到页面|Página no encontrada|الصفحة غير موجودة');
  document.title=main.querySelector('h1').textContent+' ┃ C言語教';
}
