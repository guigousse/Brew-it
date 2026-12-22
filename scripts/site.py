#!/usr/bin/env python3
"""Site public de Brew It, en 4 langues : présentation, confidentialité, assistance et mentions légales.

    python3 scripts/site.py   →  site/index.html, site/privacy.html, site/legal.html

Hébergé tel quel (Vercel, `vercel.json` à la racine : dossier `site/`, aucune compilation). Chaque page contient les quatre
langues ; `site.js` montre celle du visiteur, ou celle de l'adresse (#fr, #en, #es, #zh). Sans JavaScript, tout s'affiche.
À relire dès que le jeu change ce qu'il fait des données.
"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parents[1] / 'site'
WHO = 'Guillaume Fenard'
MAIL = 'pepite.admin@gmail.com'
M = f'<a href="mailto:{MAIL}?subject=Brew%20It">{MAIL}</a>'
G = lambda t: f'<a href="https://policies.google.com/privacy">{t}</a>'
A = lambda t: f'<a href="https://www.apple.com/legal/privacy/">{t}</a>'
GADDR = 'Google Ireland Limited, Gordon House, Barrow Street, Dublin 4'
LANGS = {'fr': 'Français', 'en': 'English', 'es': 'Español', 'zh': '中文'}

PRIVACY = {
'fr': ('Politique de confidentialité', 'Mise à jour : 22 décembre 2026', [
 ('En bref', 'Ta partie reste sur ton iPhone. Pas de compte, pas de serveur, pas de mesure d’audience. Seules les publicités facultatives, fournies par Google, collectent des données.'),
 ('Ta partie', 'Ta progression et tes réglages sont enregistrés sur ton appareil. Nous n’y avons pas accès. Ils peuvent être inclus dans la sauvegarde iCloud ou ordinateur de ton iPhone, gérée par Apple.'),
 ('Publicités', f'Le jeu propose des vidéos récompensées, uniquement quand tu choisis d’en regarder une. Elles sont fournies par Google AdMob. Une vidéo est chargée à l’avance : Google peut donc recevoir des données même si tu n’en regardes aucune. Il s’agit notamment de ton adresse IP (qui donne une position approximative), d’identifiants de l’appareil, d’interactions avec les publicités et de données de diagnostic. L’identifiant publicitaire n’est transmis que si tu autorises le suivi dans la fenêtre d’iOS. Voir la {G("politique de confidentialité de Google")}.'),
 ('Tes choix', 'Là où la loi l’exige, un formulaire te demande ton accord avant toute publicité. Tu peux changer d’avis dans Options → Confidentialité des pubs. L’autorisation de suivi se modifie dans Réglages → Confidentialité et sécurité → Suivi. Refuser n’empêche pas de jouer, mais certains bonus vidéo peuvent être indisponibles.'),
 ('Achats', f'Les achats de diamants sont facultatifs et traités par Apple. Nous ne recevons ni ton nom ni tes données bancaires. Voir la {A("politique de confidentialité d’Apple")}.'),
 ('Rappels', 'Les rappels sont programmés sur ton iPhone, avec ton accord, sans passer par un serveur. Tu peux les couper dans les options du jeu.'),
 ('Âge', 'Brew It parle de fabrication de bière. Le jeu est destiné aux adultes, à partir de 18 ans, et ne s’adresse pas aux enfants.'),
 ('Effacer tes données', 'Supprimer l’application efface la partie enregistrée sur l’appareil. « Nouvelle partie », dans les options, remplace ta brasserie par une nouvelle. Pour les données traitées par Google, utilise les choix ci-dessus ou les outils de Google.'),
 ('Tes droits', f'Si tu nous écris, nous utilisons ton message et ton adresse uniquement pour te répondre. Tu peux demander à consulter, corriger ou effacer ces données, et déposer une réclamation auprès de ton autorité de protection des données (en France, la CNIL).'),
 ('Contact', f'Éditeur et responsable du traitement : {WHO}. {M}')]),
'en': ('Privacy policy', 'Last updated: December 22, 2026', [
 ('In short', 'Your game stays on your iPhone. No account, no server, no analytics. Only the optional ads, provided by Google, collect data.'),
 ('Your game', 'Your progress and settings are stored on your device. We cannot access them. They may be included in your iPhone’s iCloud or computer backup, which Apple manages.'),
 ('Ads', f'The game offers rewarded videos, shown only when you choose to watch one. They are provided by Google AdMob. A video is loaded in advance, so Google may receive data even if you never watch one. This includes your IP address (which gives an approximate location), device identifiers, ad interactions and diagnostic data. The advertising identifier is only shared if you allow tracking in the iOS prompt. See {G("Google’s privacy policy")}.'),
 ('Your choices', 'Where the law requires it, a form asks for your consent before any ad. You can change your mind in Options → Ad privacy. Tracking permission can be changed in Settings → Privacy & Security → Tracking. You can still play if you refuse, but some video bonuses may be unavailable.'),
 ('Purchases', f'Gem purchases are optional and processed by Apple. We receive neither your name nor your payment details. See {A("Apple’s privacy policy")}.'),
 ('Reminders', 'Reminders are scheduled on your iPhone, with your permission, without going through a server. You can turn them off in the game options.'),
 ('Age', 'Brew It is about brewing beer. The game is intended for adults aged 18 and over and is not directed at children.'),
 ('Deleting your data', 'Deleting the app erases the game saved on the device. “New game”, in the options, replaces your brewery with a new one. For data processed by Google, use the choices above or Google’s own tools.'),
 ('Your rights', 'If you write to us, we use your message and address only to reply. You can ask to see, correct or delete this data, and lodge a complaint with your data protection authority.'),
 ('Contact', f'Publisher and data controller: {WHO}. {M}')]),
'es': ('Política de privacidad', 'Última actualización: 22 de diciembre de 2026', [
 ('En resumen', 'Tu partida se queda en tu iPhone. Sin cuenta, sin servidor, sin medición de audiencia. Solo los anuncios opcionales, proporcionados por Google, recogen datos.'),
 ('Tu partida', 'Tu progreso y tus ajustes se guardan en tu dispositivo. No tenemos acceso a ellos. Pueden incluirse en la copia de seguridad de tu iPhone en iCloud o en un ordenador, gestionada por Apple.'),
 ('Anuncios', f'El juego ofrece vídeos con recompensa, solo cuando eliges ver uno. Los proporciona Google AdMob. Un vídeo se carga por adelantado, así que Google puede recibir datos aunque no veas ninguno. Entre ellos, tu dirección IP (que da una ubicación aproximada), identificadores del dispositivo, interacciones con los anuncios y datos de diagnóstico. El identificador publicitario solo se comparte si autorizas el seguimiento en el aviso de iOS. Consulta la {G("política de privacidad de Google")}.'),
 ('Tus opciones', 'Donde la ley lo exige, un formulario pide tu consentimiento antes de cualquier anuncio. Puedes cambiar de opinión en Opciones → Privacidad de los anuncios. El permiso de seguimiento se cambia en Ajustes → Privacidad y seguridad → Rastreo. Si lo rechazas puedes seguir jugando, pero algunos bonus de vídeo pueden no estar disponibles.'),
 ('Compras', f'Las compras de diamantes son opcionales y las procesa Apple. No recibimos ni tu nombre ni tus datos bancarios. Consulta la {A("política de privacidad de Apple")}.'),
 ('Recordatorios', 'Los recordatorios se programan en tu iPhone, con tu permiso, sin pasar por un servidor. Puedes desactivarlos en las opciones del juego.'),
 ('Edad', 'Brew It trata sobre la elaboración de cerveza. El juego está destinado a adultos, a partir de 18 años, y no está dirigido a niños.'),
 ('Borrar tus datos', 'Al eliminar la aplicación se borra la partida guardada en el dispositivo. La opción de nueva partida sustituye tu cervecería por otra nueva. Para los datos tratados por Google, usa las opciones anteriores o las herramientas de Google.'),
 ('Tus derechos', 'Si nos escribes, usamos tu mensaje y tu dirección solo para responderte. Puedes pedir consultar, corregir o borrar esos datos, y presentar una reclamación ante tu autoridad de protección de datos.'),
 ('Contacto', f'Editor y responsable del tratamiento: {WHO}. {M}')]),
'zh': ('隐私政策', '更新日期：2026年12月22日', [
 ('简而言之', '你的游戏进度只保存在你的 iPhone 上。无需账号，没有服务器，也没有数据统计。只有由 Google 提供的可选广告会收集数据。'),
 ('游戏进度', '你的进度和设置保存在你的设备上，我们无法访问。它们可能包含在由 Apple 管理的 iPhone iCloud 备份或电脑备份中。'),
 ('广告', f'游戏提供奖励视频，只有在你选择观看时才会播放。广告由 Google AdMob 提供。视频会提前加载，因此即使你从未观看，Google 也可能收到数据，包括你的 IP 地址（可推断大致位置）、设备标识符、广告互动和诊断数据。只有当你在 iOS 弹窗中允许跟踪时，才会提供广告标识符。请参阅 {G("Google 隐私政策")}。'),
 ('你的选择', '在法律要求的地区，显示广告前会先征求你的同意。你可以在“设置 → 广告隐私设置”中更改选择。跟踪权限可在 iPhone 的“设置 → 隐私与安全性 → 跟踪”中修改。拒绝后仍可继续游戏，但部分视频奖励可能无法使用。'),
 ('购买', f'钻石购买是可选的，由 Apple 处理。我们不会收到你的姓名或付款信息。请参阅 {A("Apple 隐私政策")}。'),
 ('提醒', '经你允许后，提醒会在你的 iPhone 上本地安排，不经过服务器。你可以在游戏设置中关闭。'),
 ('年龄', 'Brew It 以酿造啤酒为主题，适合 18 岁及以上的成年人，不面向儿童。'),
 ('删除数据', '删除应用会清除设备上保存的游戏。在设置中开始新游戏会用新的酒厂取代原来的酒厂。对于 Google 处理的数据，请使用上述选项或 Google 提供的工具。'),
 ('你的权利', '如果你写信给我们，你的邮件和地址仅用于回复。你可以要求查看、更正或删除这些数据，也可以向当地数据保护机构投诉。'),
 ('联系方式', f'发行者及数据控制者：{WHO}。{M}')]),
}
SUPPORT = {
'fr': ('Assistance et mentions légales', 'Brew It, jeu de gestion de brasserie pour iPhone', [
 ('Besoin d’aide ?', f'Écris-nous à {M}. Indique le modèle de ton iPhone et ce qui s’est passé.'),
 ('Achats et remboursements', 'Les achats sont encaissés par Apple. Les remboursements se demandent sur <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>. Les diamants sont liés à la partie de l’appareil : ils sont perdus si tu supprimes l’application sans sauvegarde de ton iPhone.'),
 ('Éditeur', f'Brew It est édité par {WHO}, éditeur individuel et directeur de la publication.'),
 ('Hébergement', 'Page hébergée par Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, États-Unis.'),
 ('Publicités', f'Google AdMob ({GADDR}, Irlande).'),
 ('Confidentialité', '<a href="/privacy#fr">Politique de confidentialité</a>')]),
'en': ('Support and legal notice', 'Brew It, a brewery management game for iPhone', [
 ('Need help?', f'Write to us at {M}. Tell us your iPhone model and what happened.'),
 ('Purchases and refunds', 'Purchases are charged by Apple. Refunds are requested at <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>. Gems belong to the game saved on the device: they are lost if you delete the app without an iPhone backup.'),
 ('Publisher', f'Brew It is published by {WHO}, an individual publisher.'),
 ('Hosting', 'Page hosted by Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA.'),
 ('Ads', f'Google AdMob ({GADDR}, Ireland).'),
 ('Privacy', '<a href="/privacy#en">Privacy policy</a>')]),
'es': ('Ayuda y aviso legal', 'Brew It, juego de gestión de una cervecería para iPhone', [
 ('¿Necesitas ayuda?', f'Escríbenos a {M}. Indica el modelo de tu iPhone y qué ha pasado.'),
 ('Compras y reembolsos', 'Apple cobra las compras. Los reembolsos se solicitan en <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>. Los diamantes pertenecen a la partida del dispositivo: se pierden si eliminas la aplicación sin copia de seguridad del iPhone.'),
 ('Editor', f'Brew It está editado por {WHO}, editor individual.'),
 ('Alojamiento', 'Página alojada por Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, EE. UU.'),
 ('Anuncios', f'Google AdMob ({GADDR}, Irlanda).'),
 ('Privacidad', '<a href="/privacy#es">Política de privacidad</a>')]),
'zh': ('帮助与法律声明', 'Brew It，iPhone 酒厂经营游戏', [
 ('需要帮助？', f'请发送邮件至 {M}，并告诉我们你的 iPhone 型号和遇到的问题。'),
 ('购买与退款', '购买由 Apple 收款。退款请前往 <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a> 申请。钻石属于设备上的游戏存档：如果没有 iPhone 备份就删除应用，钻石将会丢失。'),
 ('发行者', f'Brew It 由个人发行者 {WHO} 发行。'),
 ('托管', '本页面由 Vercel Inc. 托管，地址：340 S Lemon Ave #4133, Walnut, CA 91789, USA。'),
 ('广告', f'Google AdMob（{GADDR}, Ireland）。'),
 ('隐私', '<a href="/privacy#zh">隐私政策</a>')]),
}
HOME = {
'fr': dict(title='Construis ta brasserie, une bière à la fois', lead='Un jeu de gestion tranquille, tout en pixels. Brasse, règle tes machines, ouvre ton bar et fais connaître tes bières.',
  soon='Bientôt sur l’App Store', note='Pour iPhone. Gratuit, avec des pubs et des achats facultatifs.', shot='Atelier de la brasserie dans Brew It',
  feats=[('conditioning', 'Brasse à ta façon', 'Du concassage à l’embouteillage, règle chaque machine. Goûte tes essais et affine tes recettes : une bière mieux réglée se vend plus cher.'),
         ('range', 'Crée ta gamme', 'Blonde, IPA, brune, triple… Donne un nom à chaque bière et dessine son étiquette.'),
         ('bar', 'Remplis ton bar', 'Branche tes fûts, organise des soirées et livre les commandes. Tes brassins avancent même quand l’app est fermée.')],
  privacy='Politique de confidentialité', legal='Mentions légales', help='Aide et contact', home='Accueil', lang='Langue'),
'en': dict(title='Build your brewery, one beer at a time', lead='A relaxed management game, all in pixels. Brew, tune your machines, open your bar and make a name for your beers.',
  soon='Coming soon to the App Store', note='For iPhone. Free, with optional ads and purchases.', shot='The brewery workshop in Brew It',
  feats=[('conditioning', 'Brew it your way', 'From milling to bottling, set every machine. Taste your trials and refine your recipes: a better-tuned beer sells for more.'),
         ('range', 'Create your range', 'Blonde, IPA, brown, tripel… Name each beer and design its label.'),
         ('bar', 'Fill your bar', 'Tap your kegs, host events and deliver orders. Your brews keep going even when the app is closed.')],
  privacy='Privacy policy', legal='Legal notice', help='Help and contact', home='Home', lang='Language'),
'es': dict(title='Construye tu cervecería, cerveza a cerveza', lead='Un juego de gestión tranquilo, todo en píxeles. Elabora, ajusta tus máquinas, abre tu bar y da a conocer tus cervezas.',
  soon='Próximamente en el App Store', note='Para iPhone. Gratis, con anuncios y compras opcionales.', shot='El taller de la cervecería en Brew It',
  feats=[('conditioning', 'Elabora a tu manera', 'De la molienda al embotellado, ajusta cada máquina. Prueba tus ensayos y afina tus recetas: una cerveza mejor ajustada se vende más cara.'),
         ('range', 'Crea tu gama', 'Rubia, IPA, negra, triple… Ponle nombre a cada cerveza y diseña su etiqueta.'),
         ('bar', 'Llena tu bar', 'Conecta tus barriles, organiza eventos y entrega pedidos. Tus lotes avanzan incluso con la app cerrada.')],
  privacy='Política de privacidad', legal='Aviso legal', help='Ayuda y contacto', home='Inicio', lang='Idioma'),
'zh': dict(title='一款一款啤酒，建起你的酒厂', lead='轻松的像素风经营游戏。酿酒、调校机器、开设酒吧，让你的啤酒声名远扬。',
  soon='即将登陆 App Store', note='适用于 iPhone。免费游玩，广告和购买均为可选。', shot='Brew It 中的酿造间',
  feats=[('conditioning', '按你的方式酿造', '从粉碎到装瓶，亲手设置每台机器。品尝试酿、改良配方：调校得越好，啤酒卖得越贵。'),
         ('range', '打造你的产品线', '金色艾尔、IPA、棕色艾尔、三料……为每款啤酒取名并设计酒标。'),
         ('bar', '让酒吧热闹起来', '接上酒桶、举办活动、完成订单。即使关闭应用，酿造也会继续。')],
  privacy='隐私政策', legal='法律声明', help='帮助与联系', home='首页', lang='语言'),
}

def section(k, inner, cls=''):
    return f'<div class="lang {cls}" id="{k}" lang="{"zh-Hans" if k == "zh" else k}">\n{inner}\n{footer(k)}\n</div>\n'

def footer(k):
    t = HOME[k]
    langs = ''.join(f'<a href="#{x}" lang="{"zh-Hans" if x == "zh" else x}"{" aria-current=true" if x == k else ""}>{n}</a>' for x, n in LANGS.items())
    return f'''<footer>
<nav class="links"><a href="/privacy#{k}">{t['privacy']}</a><a href="/legal#{k}">{t['legal']}</a><a href="mailto:{MAIL}?subject=Brew%20It">{t['help']}</a></nav>
<nav class="langs" aria-label="{t['lang']}">{langs}</nav>
<p>© 2026 {WHO}</p>
</footer>'''

def header(k):
    return f'<header><a class="brand" href="/#{k}"><img src="/icon.png" alt="" width="40" height="40">Brew It</a></header>'

def home(k):
    t = HOME[k]
    img = lambda n, alt, lazy=' loading="lazy"': f'<img class="phone" src="/img/{n}-{k}.webp" alt="{alt}" width="393" height="852"{lazy}>'
    feats = ''.join(f'<section class="feat"><div><h2>{h}</h2><p>{p}</p></div>{img(n, h)}</section>\n' for n, h, p in t['feats'])
    # l'image du haut est différée aussi : quatre langues, une seule affichée
    return section(k, f'''{header(k)}
<main>
<section class="hero"><div><h1>{t['title']}</h1><p class="lead">{t['lead']}</p><p class="soon">{t['soon']}</p><p class="note">{t['note']}</p></div>
{img('workshop', t['shot'])}</section>
{feats}</main>''', 'home')

def text(k, content):
    title, sub, items = content[k]
    body = ''.join(f'<h2>{a}</h2>\n<p>{b}</p>\n' for a, b in items)
    return section(k, f'{header(k)}\n<main class="text">\n<h1>{title}</h1>\n<p class="note">{sub}</p>\n{body}</main>')

def page(title, desc, body):
    return f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#1a1018">
<link rel="icon" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="stylesheet" href="/site.css">
<script src="/site.js"></script>
</head>
<body>
{body}</body>
</html>
'''

each = lambda f: ''.join(f(k) for k in LANGS)
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'index.html').write_text(page('Brew It', HOME['fr']['lead'], each(home)))
(OUT / 'privacy.html').write_text(page('Brew It · Privacy', PRIVACY['fr'][0], each(lambda k: text(k, PRIVACY))))
(OUT / 'legal.html').write_text(page('Brew It · Legal', SUPPORT['fr'][0], each(lambda k: text(k, SUPPORT))))
