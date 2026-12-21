#!/usr/bin/env python3
"""Pages publiques de Brew It (confidentialité, assistance et mentions légales), en 4 langues.

    python3 scripts/legal-pages.py   →  site/brew-it/privacy.html et site/brew-it/index.html

Prévues pour le site de l'éditeur (celui de Broc, Vercel, `cleanUrls`) : /brew-it et /brew-it/privacy.
Son app-ads.txt, à la racine, porte déjà le même compte AdMob. À relire dès que le jeu change ce qu'il fait des données.
"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parents[1] / 'site' / 'brew-it'
WHO = 'Guillaume Fenard'
MAIL = 'broc.le.jeu@gmail.com'
M = f'<a href="mailto:{MAIL}?subject=Brew%20It">{MAIL}</a>'
G = lambda t: f'<a href="https://policies.google.com/privacy">{t}</a>'
A = lambda t: f'<a href="https://www.apple.com/legal/privacy/">{t}</a>'
GADDR = 'Google Ireland Limited, Gordon House, Barrow Street, Dublin 4'
LANGS = {'fr': 'Français', 'en': 'English', 'es': 'Español', 'zh': '中文'}

PRIVACY = {
'fr': ('Politique de confidentialité', 'Mise à jour : 21 décembre 2026', [
 ('En bref', 'Ta partie reste sur ton iPhone. Pas de compte, pas de serveur, pas de mesure d’audience. Seules les publicités facultatives, fournies par Google, collectent des données.'),
 ('Ta partie', 'Ta progression et tes réglages sont enregistrés sur ton appareil. Nous n’y avons pas accès. Ils peuvent être inclus dans la sauvegarde iCloud ou ordinateur de ton iPhone, gérée par Apple.'),
 ('Publicités', f'Le jeu propose des vidéos récompensées, uniquement quand tu choisis d’en regarder une. Elles sont fournies par Google AdMob. Une vidéo est chargée à l’avance : Google peut donc recevoir des données même si tu n’en regardes aucune. Il s’agit notamment de ton adresse IP (qui donne une position approximative), d’identifiants de l’appareil, d’interactions avec les publicités et de données de diagnostic. L’identifiant publicitaire n’est transmis que si tu autorises le suivi dans la fenêtre d’iOS. Voir la {G("politique de confidentialité de Google")}.'),
 ('Tes choix', 'Là où la loi l’exige, un formulaire te demande ton accord avant toute publicité. Tu peux changer d’avis dans Options → Confidentialité des pubs. L’autorisation de suivi se modifie dans Réglages → Confidentialité et sécurité → Suivi. Refuser n’empêche pas de jouer, mais certains bonus vidéo peuvent être indisponibles.'),
 ('Achats', f'Les achats de diamants sont facultatifs et traités par Apple. Nous ne recevons ni ton nom ni tes données bancaires. Voir la {A("politique de confidentialité d’Apple")}.'),
 ('Rappels', 'Les rappels sont programmés sur ton iPhone, avec ton accord, sans passer par un serveur. Tu peux les couper dans les options du jeu.'),
 ('Enfants', 'Brew It parle de fabrication de bière et ne s’adresse pas aux enfants.'),
 ('Effacer tes données', 'Supprimer l’application efface la partie enregistrée sur l’appareil. « Nouvelle partie », dans les options, remplace ta brasserie par une nouvelle. Pour les données traitées par Google, utilise les choix ci-dessus ou les outils de Google.'),
 ('Tes droits', f'Si tu nous écris, nous utilisons ton message et ton adresse uniquement pour te répondre. Tu peux demander à consulter, corriger ou effacer ces données, et déposer une réclamation auprès de ton autorité de protection des données (en France, la CNIL).'),
 ('Contact', f'Éditeur et responsable du traitement : {WHO}. {M}')]),
'en': ('Privacy policy', 'Last updated: December 21, 2026', [
 ('In short', 'Your game stays on your iPhone. No account, no server, no analytics. Only the optional ads, provided by Google, collect data.'),
 ('Your game', 'Your progress and settings are stored on your device. We cannot access them. They may be included in your iPhone’s iCloud or computer backup, which Apple manages.'),
 ('Ads', f'The game offers rewarded videos, shown only when you choose to watch one. They are provided by Google AdMob. A video is loaded in advance, so Google may receive data even if you never watch one. This includes your IP address (which gives an approximate location), device identifiers, ad interactions and diagnostic data. The advertising identifier is only shared if you allow tracking in the iOS prompt. See {G("Google’s privacy policy")}.'),
 ('Your choices', 'Where the law requires it, a form asks for your consent before any ad. You can change your mind in Options → Ad privacy. Tracking permission can be changed in Settings → Privacy & Security → Tracking. You can still play if you refuse, but some video bonuses may be unavailable.'),
 ('Purchases', f'Gem purchases are optional and processed by Apple. We receive neither your name nor your payment details. See {A("Apple’s privacy policy")}.'),
 ('Reminders', 'Reminders are scheduled on your iPhone, with your permission, without going through a server. You can turn them off in the game options.'),
 ('Children', 'Brew It is about brewing beer and is not directed at children.'),
 ('Deleting your data', 'Deleting the app erases the game saved on the device. “New game”, in the options, replaces your brewery with a new one. For data processed by Google, use the choices above or Google’s own tools.'),
 ('Your rights', 'If you write to us, we use your message and address only to reply. You can ask to see, correct or delete this data, and lodge a complaint with your data protection authority.'),
 ('Contact', f'Publisher and data controller: {WHO}. {M}')]),
'es': ('Política de privacidad', 'Última actualización: 21 de diciembre de 2026', [
 ('En resumen', 'Tu partida se queda en tu iPhone. Sin cuenta, sin servidor, sin medición de audiencia. Solo los anuncios opcionales, proporcionados por Google, recogen datos.'),
 ('Tu partida', 'Tu progreso y tus ajustes se guardan en tu dispositivo. No tenemos acceso a ellos. Pueden incluirse en la copia de seguridad de tu iPhone en iCloud o en un ordenador, gestionada por Apple.'),
 ('Anuncios', f'El juego ofrece vídeos con recompensa, solo cuando eliges ver uno. Los proporciona Google AdMob. Un vídeo se carga por adelantado, así que Google puede recibir datos aunque no veas ninguno. Entre ellos, tu dirección IP (que da una ubicación aproximada), identificadores del dispositivo, interacciones con los anuncios y datos de diagnóstico. El identificador publicitario solo se comparte si autorizas el seguimiento en el aviso de iOS. Consulta la {G("política de privacidad de Google")}.'),
 ('Tus opciones', 'Donde la ley lo exige, un formulario pide tu consentimiento antes de cualquier anuncio. Puedes cambiar de opinión en Opciones → Privacidad de los anuncios. El permiso de seguimiento se cambia en Ajustes → Privacidad y seguridad → Rastreo. Si lo rechazas puedes seguir jugando, pero algunos bonus de vídeo pueden no estar disponibles.'),
 ('Compras', f'Las compras de diamantes son opcionales y las procesa Apple. No recibimos ni tu nombre ni tus datos bancarios. Consulta la {A("política de privacidad de Apple")}.'),
 ('Recordatorios', 'Los recordatorios se programan en tu iPhone, con tu permiso, sin pasar por un servidor. Puedes desactivarlos en las opciones del juego.'),
 ('Menores', 'Brew It trata sobre la elaboración de cerveza y no está dirigido a niños.'),
 ('Borrar tus datos', 'Al eliminar la aplicación se borra la partida guardada en el dispositivo. La opción de nueva partida sustituye tu cervecería por otra nueva. Para los datos tratados por Google, usa las opciones anteriores o las herramientas de Google.'),
 ('Tus derechos', 'Si nos escribes, usamos tu mensaje y tu dirección solo para responderte. Puedes pedir consultar, corregir o borrar esos datos, y presentar una reclamación ante tu autoridad de protección de datos.'),
 ('Contacto', f'Editor y responsable del tratamiento: {WHO}. {M}')]),
'zh': ('隐私政策', '更新日期：2026年12月21日', [
 ('简而言之', '你的游戏进度只保存在你的 iPhone 上。无需账号，没有服务器，也没有数据统计。只有由 Google 提供的可选广告会收集数据。'),
 ('游戏进度', '你的进度和设置保存在你的设备上，我们无法访问。它们可能包含在由 Apple 管理的 iPhone iCloud 备份或电脑备份中。'),
 ('广告', f'游戏提供奖励视频，只有在你选择观看时才会播放。广告由 Google AdMob 提供。视频会提前加载，因此即使你从未观看，Google 也可能收到数据，包括你的 IP 地址（可推断大致位置）、设备标识符、广告互动和诊断数据。只有当你在 iOS 弹窗中允许跟踪时，才会提供广告标识符。请参阅 {G("Google 隐私政策")}。'),
 ('你的选择', '在法律要求的地区，显示广告前会先征求你的同意。你可以在“设置 → 广告隐私设置”中更改选择。跟踪权限可在 iPhone 的“设置 → 隐私与安全性 → 跟踪”中修改。拒绝后仍可继续游戏，但部分视频奖励可能无法使用。'),
 ('购买', f'钻石购买是可选的，由 Apple 处理。我们不会收到你的姓名或付款信息。请参阅 {A("Apple 隐私政策")}。'),
 ('提醒', '经你允许后，提醒会在你的 iPhone 上本地安排，不经过服务器。你可以在游戏设置中关闭。'),
 ('儿童', 'Brew It 以酿造啤酒为主题，不面向儿童。'),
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
 ('Confidentialité', '<a href="/brew-it/privacy#fr">Politique de confidentialité</a>')]),
'en': ('Support and legal notice', 'Brew It, a brewery management game for iPhone', [
 ('Need help?', f'Write to us at {M}. Tell us your iPhone model and what happened.'),
 ('Purchases and refunds', 'Purchases are charged by Apple. Refunds are requested at <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>. Gems belong to the game saved on the device: they are lost if you delete the app without an iPhone backup.'),
 ('Publisher', f'Brew It is published by {WHO}, an individual publisher.'),
 ('Hosting', 'Page hosted by Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, USA.'),
 ('Ads', f'Google AdMob ({GADDR}, Ireland).'),
 ('Privacy', '<a href="/brew-it/privacy#en">Privacy policy</a>')]),
'es': ('Ayuda y aviso legal', 'Brew It, juego de gestión de una cervecería para iPhone', [
 ('¿Necesitas ayuda?', f'Escríbenos a {M}. Indica el modelo de tu iPhone y qué ha pasado.'),
 ('Compras y reembolsos', 'Apple cobra las compras. Los reembolsos se solicitan en <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>. Los diamantes pertenecen a la partida del dispositivo: se pierden si eliminas la aplicación sin copia de seguridad del iPhone.'),
 ('Editor', f'Brew It está editado por {WHO}, editor individual.'),
 ('Alojamiento', 'Página alojada por Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, EE. UU.'),
 ('Anuncios', f'Google AdMob ({GADDR}, Irlanda).'),
 ('Privacidad', '<a href="/brew-it/privacy#es">Política de privacidad</a>')]),
'zh': ('帮助与法律声明', 'Brew It，iPhone 酒厂经营游戏', [
 ('需要帮助？', f'请发送邮件至 {M}，并告诉我们你的 iPhone 型号和遇到的问题。'),
 ('购买与退款', '购买由 Apple 收款。退款请前往 <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a> 申请。钻石属于设备上的游戏存档：如果没有 iPhone 备份就删除应用，钻石将会丢失。'),
 ('发行者', f'Brew It 由个人发行者 {WHO} 发行。'),
 ('托管', '本页面由 Vercel Inc. 托管，地址：340 S Lemon Ave #4133, Walnut, CA 91789, USA。'),
 ('广告', f'Google AdMob（{GADDR}, Ireland）。'),
 ('隐私', '<a href="/brew-it/privacy#zh">隐私政策</a>')]),
}
CSS = """body{margin:0;background:#1f1a2e;color:#e9e4f0;font:17px/1.6 -apple-system,system-ui,sans-serif}
main{max-width:680px;margin:0 auto;padding:32px 20px 72px}
nav{display:flex;flex-wrap:wrap;gap:8px 20px;margin-bottom:40px}
nav a{display:inline-block;padding:10px 0}
a{color:#f3c04b;overflow-wrap:anywhere}
section+section{margin-top:64px;padding-top:40px;border-top:1px solid #4a4060}
h1{font-size:28px;line-height:1.2;margin:0}h2{font-size:18px;margin:28px 0 4px;color:#fff}p{margin:0}.sub{color:#b3a9c4;margin-top:6px}"""

def page(content):
    nav = ''.join(f'<a href="#{k}" lang="{k}">{n}</a>' for k, n in LANGS.items())
    body = ''.join(
        f'<section id="{k}" lang="{k}">\n<h1>Brew It : {t}</h1>\n<p class="sub">{s}</p>\n'.replace(' : ', ' : ' if k == 'fr' else ('：' if k == 'zh' else ': '))
        + ''.join(f'<h2>{a}</h2>\n<p>{b}</p>\n' for a, b in items) + '</section>\n'
        for k, (t, s, items) in content.items())
    return f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Brew It : {content['fr'][0]} / {content['en'][0]}</title>
<style>{CSS}</style>
</head>
<body><main>
<nav>{nav}</nav>
{body}</main></body>
</html>
'''

OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'privacy.html').write_text(page(PRIVACY))
(OUT / 'index.html').write_text(page(SUPPORT))
