#!/usr/bin/env python3
"""Dossier App Store : textes de la fiche en 4 langues, achats, réponses aux questionnaires → docs/APP_STORE.md.

    python3 scripts/app-store.py   (s'arrête si un texte dépasse la limite d'Apple)
"""
import pathlib

SITE = 'https://brew-it-game.vercel.app'
NAMES = {'fr': 'Français', 'en': 'Anglais (É.-U.)', 'es': 'Espagnol (Espagne)', 'zh': 'Chinois simplifié'}

L = {
'fr': dict(name='Brew It', sub='Crée ta brasserie en pixels',
 promo='Règle tes machines, goûte tes essais, dessine tes étiquettes et remplis ton bar. Une brasserie tranquille en pixel art, à faire grandir quelques minutes par jour.',
 keys='bière,gestion,tycoon,idle,bar,simulation,houblon,malt,jeu,détente,hors ligne,recette,ipa,blonde',
 desc='''Brasse ta première bière dans un petit labo d’alchimiste, puis fais grandir ta brasserie jusqu’au labo du futur.

Brew It est un jeu de gestion tranquille, tout en pixel art. Tu suis chaque brassin, de la cuve au verre, et tu décides de tout : la recette, l’étiquette, le bar.

BRASSE À TA FAÇON
• Concassage, empâtage, ébullition, fermentation, garde, embouteillage : règle chaque machine
• Goûte tes essais et suis les conseils de Gaston
• Affine tes recettes : une bière mieux réglée se vend plus cher
• 11 styles à découvrir, de la blonde à la saison

CRÉE TA GAMME
• Donne un nom à chaque bière
• Dessine son étiquette : forme, couleurs, motif, emblème
• Débloque de nouvelles bouteilles

FAIS GRANDIR TA BRASSERIE
• 5 niveaux de brasserie, 5 niveaux pour chaque machine
• Branche tes fûts et décore ton bar
• Organise une soirée foot, un tournoi de fléchettes ou une fête
• Livre les commandes de tes clients

JOUE À TON RYTHME
• Tes brassins avancent jusqu’à 8 heures quand l’app est fermée
• Trois objectifs par jour, récompensés en diamants
• Aucun compte à créer, et ta partie se joue sans connexion

Brew It est gratuit. Les vidéos récompensées et les achats de diamants sont facultatifs, et demandent une connexion.'''),
'en': dict(name='Brew It: Pixel Brewery', sub='Build a cozy pixel brewery',
 promo='Tune your machines, taste your trials, design your labels and fill your bar. A relaxing pixel art brewery to grow a few minutes a day.',
 keys='beer,tycoon,idle,management,simulator,bar,pub,hops,craft,offline,relaxing,recipe,ipa,tavern,brewing',
 desc='''Brew your first beer in a small alchemist’s lab, then grow your brewery all the way to the lab of the future.

Brew It is a relaxed management game, all in pixel art. Follow every brew from tank to glass and decide on everything: the recipe, the label, the bar.

BREW IT YOUR WAY
• Milling, mashing, boiling, fermentation, conditioning, bottling: set every machine
• Taste your trials and follow Gaston’s tips
• Fine-tune your recipes: a better-tuned beer sells for more
• 11 styles to discover, from blonde to saison

CREATE YOUR RANGE
• Name each beer
• Design its label: shape, colors, pattern, emblem
• Unlock new bottles

GROW YOUR BREWERY
• 5 brewery levels, and 5 levels for every machine
• Tap your kegs and decorate your bar
• Host a football night, a darts tournament or a party
• Deliver your customers’ orders

PLAY AT YOUR OWN PACE
• Your brews keep going for up to 8 hours while the app is closed
• Three daily goals, rewarded with gems
• No account needed, and your game plays without a connection

Brew It is free. Rewarded videos and gem purchases are optional and need a connection.'''),
'es': dict(name='Brew It: Cervecería Pixel', sub='Crea tu cervecería en píxeles',
 promo='Ajusta tus máquinas, prueba tus ensayos, diseña tus etiquetas y llena tu bar. Una cervecería tranquila en pixel art para hacer crecer unos minutos al día.',
 keys='cerveza,gestión,tycoon,idle,bar,simulador,lúpulo,malta,juego,relajante,sin conexión,receta,ipa',
 desc='''Elabora tu primera cerveza en un pequeño laboratorio de alquimista y haz crecer tu cervecería hasta el laboratorio del futuro.

Brew It es un juego de gestión tranquilo, todo en pixel art. Sigue cada lote, del tanque al vaso, y decídelo todo: la receta, la etiqueta, el bar.

ELABORA A TU MANERA
• Molienda, maceración, hervor, fermentación, maduración, embotellado: ajusta cada máquina
• Prueba tus ensayos y sigue los consejos de Gaston
• Afina tus recetas: una cerveza mejor ajustada se vende más cara
• 11 estilos por descubrir, de la rubia a la saison

CREA TU GAMA
• Ponle nombre a cada cerveza
• Diseña su etiqueta: forma, colores, motivo, emblema
• Desbloquea nuevas botellas

HAZ CRECER TU CERVECERÍA
• 5 niveles de cervecería y 5 niveles para cada máquina
• Conecta tus barriles y decora tu bar
• Organiza una noche de fútbol, un torneo de dardos o una fiesta
• Entrega los pedidos de tus clientes

JUEGA A TU RITMO
• Tus lotes avanzan hasta 8 horas con la app cerrada
• Tres objetivos al día, recompensados con diamantes
• Sin crear cuenta, y tu partida se juega sin conexión

Brew It es gratis. Los vídeos con recompensa y las compras de diamantes son opcionales y necesitan conexión.'''),
'zh': dict(name='Brew It', sub='打造你的像素啤酒厂',
 promo='调校机器、品尝试酿、设计酒标、让酒吧热闹起来。一座轻松的像素风啤酒厂，每天几分钟，慢慢壮大。',
 keys='精酿,经营,模拟,放置,酒吧,休闲,酿酒,离线,配方,大亨,单机,老板,解压',
 desc='''在小小的炼金术士实验室里酿出第一款啤酒，再把酒厂一路发展成未来实验室。

Brew It 是一款轻松的像素风经营游戏。从酒罐到酒杯，跟随每一批啤酒，一切由你决定：配方、酒标和酒吧。

按你的方式酿造
• 粉碎、糖化、煮沸、发酵、熟成、装瓶：亲手设置每台机器
• 品尝试酿，听听加斯东的建议
• 改良配方：调校得越好，啤酒卖得越贵
• 11 种风格等你发现

打造产品线
• 为每款啤酒取名
• 设计酒标：形状、颜色、图案和徽记
• 解锁新酒瓶

壮大你的酒厂
• 酒厂共 5 级，每台机器也有 5 级
• 接上酒桶，装饰酒吧
• 举办足球之夜、飞镖比赛或派对
• 完成顾客的订单

按自己的节奏玩
• 关闭应用后，酿造最多可继续 8 小时
• 每天三个目标，完成可得钻石
• 无需注册账号，没有网络也能玩

Brew It 免费游玩。奖励视频和钻石购买均为可选，需要联网。'''),
}
# « Brew It » seul est déjà pris par une autre app en anglais et en espagnol (refus d'App Store Connect, décembre 2026)
LIMITS = dict(name=30, sub=30, promo=170, desc=4000)

P = 'com.guigousse.brewit.gems.'
IAP = [
 (P + 'starter', '1,99 €', 'Pack de démarrage', {'fr': ('Pack de démarrage', '500 diamants, une fois par partie'), 'en': ('Starter pack', '500 gems, once per game'), 'es': ('Pack de inicio', '500 diamantes, una vez por partida'), 'zh': ('新手礼包', '500 颗钻石，每局限购一次')}),
 (P + '80', '0,99 €', '80 diamants', {'fr': ('Poignée de diamants', '80 diamants'), 'en': ('Handful of gems', '80 gems'), 'es': ('Puñado de diamantes', '80 diamantes'), 'zh': ('一把钻石', '80 颗钻石')}),
 (P + '450', '4,99 €', '450 diamants', {'fr': ('Bourse de diamants', '450 diamants'), 'en': ('Purse of gems', '450 gems'), 'es': ('Bolsa de diamantes', '450 diamantes'), 'zh': ('一袋钻石', '450 颗钻石')}),
 (P + '1000', '9,99 €', '1000 diamants', {'fr': ('Coffre de diamants', '1 000 diamants'), 'en': ('Chest of gems', '1,000 gems'), 'es': ('Cofre de diamantes', '1000 diamantes'), 'zh': ('一箱钻石', '1000 颗钻石')}),
 (P + '2200', '19,99 €', '2200 diamants', {'fr': ('Malle de diamants', '2 200 diamants'), 'en': ('Trunk of gems', '2,200 gems'), 'es': ('Baúl de diamantes', '2200 diamantes'), 'zh': ('一大箱钻石', '2200 颗钻石')}),
]
REVIEW = '''Brew It is a single-player brewery management game. No account or login is needed.

FIRST LAUNCH: a short guided tour with Gaston (the brewer) starts automatically. Please finish it by following the highlighted buttons.

APP TRACKING TRANSPARENCY: the system tracking prompt appears about 2 seconds after the guided tour ends, not at launch. Where the law requires it, Google's consent form is shown just before. No ad is loaded before that.

IN-APP PURCHASES: after the tour, tap the blue diamond counter at the top of the screen to open the gem shop. There are 5 consumable gem packs. The Starter pack can be bought once per saved game. Purchases contain no random items.

ADS: only optional rewarded videos (Google AdMob), shown when the player taps a button that offers one.

NOTIFICATIONS: optional and local only. The game asks after the tour, once two orders have been delivered. They can be turned off in Options (gear icon).

PRIVACY AND SUPPORT: Options (gear icon) > Privacy, or Help and contact.

ALCOHOL: beer brewing is the theme. The game does not sell or promote real alcohol, and does not show drunkenness.'''

for k, t in L.items():
    for f, n in LIMITS.items():
        assert len(t[f]) <= n, (k, f, len(t[f]))
    b = len(t['keys'].encode())
    assert b <= 100, (k, 'keys', b)
    assert all(w.strip() == w for w in t['keys'].split(','))
for _, _, ref, names in IAP:
    for k, (n, d) in names.items():
        assert 2 <= len(n) <= 30 and len(d) <= 45, (k, n, d)
assert len(REVIEW.encode()) <= 4000

o = ['''# Dossier App Store

Écrit par `python3 scripts/app-store.py`, qui vérifie les longueurs. Modifier le script, pas ce fichier.

## 1. Informations générales

| Champ | Réponse |
|---|---|
| Nom | `Brew It` (avec un complément en anglais et en espagnol, où il est déjà pris) |
| Catégorie principale | **Jeux**, sous-catégories **Simulation** et **Occasionnel** |
| Prix | Gratuit |
| Copyright | `2026 Guillaume Fenard` |
| URL de confidentialité | `''' + SITE + '''/privacy` |
| URL d'assistance | `''' + SITE + '''/legal` |
| URL marketing | `''' + SITE + '''` |
| Connexion requise pour la revue | Non |
| Droits sur le contenu | Oui, contenu tiers (polices et bruitages libres de droits), avec les droits nécessaires |
| Chiffrement | déjà déclaré dans l'app (aucun chiffrement soumis à déclaration) |

## 2. Textes de la fiche
''']
for k, t in L.items():
    o.append(f"### {NAMES[k]}\n\n**Nom**\n```\n{t['name']}\n```\n**Sous-titre** ({len(t['sub'])}/30)\n```\n{t['sub']}\n```\n**Texte promotionnel** ({len(t['promo'])}/170)\n```\n{t['promo']}\n```\n"
             f"**Mots-clés** ({len(t['keys'].encode())}/100 octets)\n```\n{t['keys']}\n```\n**Description** ({len(t['desc'])}/4000)\n```\n{t['desc']}\n```\n")
o.append('''## 3. Achats intégrés

Type **Consommable**, les 5 à joindre à la version 1.0.0. Capture pour la revue : la boutique de diamants.
''')
for pid, price, ref, names in IAP:
    o.append(f'### {ref} : {price}\n\nIdentifiant : `{pid}`\n\n| Langue | Nom | Description |\n|---|---|---|\n' + '\n'.join(f'| {NAMES[k]} | {n} | {d} |' for k, (n, d) in names.items()) + '\n')
o.append('''## 4. Confidentialité de l'app

« Collectez-vous des données ? » : **Oui**, à cause de Google AdMob. Le jeu lui-même n'envoie rien.
Réponses reprises des déclarations officielles livrées dans les modules de Google (Mobile Ads 13.11.0, consentement 3.1.0).

Dans toutes les lignes, cocher les usages **Publicité tierce**, **Publicité ou marketing du développeur** et **Analyse**, sauf indication.

| Donnée à cocher | Liée à l'utilisateur | Utilisée pour le suivi | Usages |
|---|---|---|---|
| Position approximative | Oui | Non | les trois + Fonctionnalité de l'app |
| Identifiant de l'appareil | Oui | **Oui** | les trois |
| Interactions avec le produit | Oui | Non | les trois + Fonctionnalité de l'app |
| Données publicitaires | Oui | Non | les trois |
| Données de plantage | Non | Non | Analyse seulement |
| Données de performance | Non | Non | les trois + Fonctionnalité de l'app |
| Autres données de diagnostic | Non | Non | les trois |

Ne rien cocher d'autre. Les achats passent par Apple et la partie reste sur l'iPhone.

## 5. Classification d'âge

| Question | Réponse |
|---|---|
| Contrôles parentaux, vérification de l'âge | Non |
| Accès web sans restriction | Non |
| Contenu créé par les utilisateurs, réseaux sociaux, messagerie, partage de position | Non |
| **Publicité** | **Oui** |
| Grossièretés, horreur, rencontres | Aucun |
| **Alcool, tabac ou drogues : consommation ou références** | **Fréquent** (voir ci-dessous) |
| Médical, santé et bien-être | Aucun / Non |
| Sexualité, nudité | Aucun |
| Violence, armes | Aucun |
| Jeux d'argent, jeux d'argent simulés, concours | Aucun / Non |
| Coffres à butin (loot boxes) | Non : chaque pack a un contenu fixe |

**Alcool.** « Peu fréquent » donne 13+, « Fréquent » donne 18+. La bière est le sujet du jeu et présente sur presque chaque écran :
« Fréquent » est la réponse fidèle. Répondre « Peu fréquent » expose à un refus ou à un reclassement.

## 6. Pays

Tous, **sauf** :
- **Chine continentale** : un jeu avec achats doit y avoir un numéro d'approbation. Les textes en chinois servent ailleurs.
- **Vietnam** : une licence de jeu est exigée.
- **Corée du Sud**, si le jeu est classé 18+ : le classement coréen 19+ demande un numéro de l'autorité locale (GRAC).

## 7. Statut de commerçant (Union européenne)

Le jeu rapporte de l'argent (pubs et achats) : répondre a priori **Oui, commerçant**. Apple affiche alors publiquement dans l'UE une adresse,
un téléphone et un e-mail vérifiés. C'est à l'éditeur de confirmer son statut.

## 8. Notes pour l'équipe de validation

À coller telles quelles, en anglais.
```
''' + REVIEW + '''
```
''')
pathlib.Path(__file__).resolve().parents[1].joinpath('docs/APP_STORE.md').write_text('\n'.join(o))
for k, t in L.items(): print(k, len(t['sub']), len(t['promo']), len(t['keys'].encode()), len(t['desc']))
