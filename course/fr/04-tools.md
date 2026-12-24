# agent-loop
title: Construis la boucle toi-même
short: Vingt lignes de Python, sans framework. Quand tu les as écrites une fois, plus aucun outil du métier ne te paraît magique.

Beaucoup de gens utilisent des agents pendant des mois sans avoir vu la boucle. Écris-la une fois. Elle tient sur un écran.

@code agent.py | # 3. | if __name__

## Ce qui se passe, dans l'ordre

1. **Raisonner.** On envoie les messages et la liste des outils. Le modèle répond par du texte, ou par une demande d'outil.
2. **Agir.** Ton code exécute la demande.
3. **Observer.** Le résultat est ajouté à la liste, et on recommence.

On appelle ce rythme *reason, act, observe*, ou **ReAct**. La boucle a deux sorties : le modèle répond sans rien demander, ou on atteint `max_steps`.

## Regarde-la tourner

Voici une vraie partie, jouée par qwen3.5:9b avec le fichier complet. Avance pas à pas et regarde la liste des messages grandir :

@demo loop

Remarque le nombre de tokens lus : 461, puis 525, 603, 714. Le modèle **relit tout** à chaque tour. C'est la raison pour laquelle un agent de quarante étapes coûte bien plus que quatre agents de dix.

## Trois détails qui comptent

- **On garde la réponse du modèle telle quelle**, avec ses demandes d'outils, avant d'ajouter les résultats. Sinon, il voit des résultats sans savoir qui les a demandés.
- **Une erreur ne fait pas planter la boucle.** Elle devient un résultat, que le modèle lit et corrige.
- **La limite d'étapes est dans le code**, pas dans le prompt.

Le fichier entier fait 70 lignes : [agent.py](https://github.com/kalmossa/you-are-the-agent/blob/main/course/code/agent.py). Lance-le, puis casse-le : retire un outil, mets `max_steps=2`, écris une mauvaise description. Tu apprendras plus en dix minutes qu'avec trois tutoriels.

!job « Écris-moi une boucle d'agent au tableau, sans bibliothèque » est une vraie question d'entretien. Entraîne-toi à la réécrire de mémoire.

## Les pannes de la première boucle
Tout le monde les rencontre, dans cet ordre :

- **Il appelle un outil qui n'existe pas.** Réponds-lui avec la liste des vrais noms, au lieu de planter.
- **Il rend des arguments incomplets.** Dis quel champ manque. Il corrige presque toujours au tour suivant.
- **Il répète le même appel.** Garde les appels déjà faits. Au deuxième identique, rappelle le résultat ; au troisième, arrête.
- **Il dit « c'est fait » sans avoir rien fait.** Ne crois pas la phrase, regarde l'état : la réservation existe, ou pas.

La dernière est la plus dangereuse, car tout a l'air normal.

!try Ajoute à la boucle un arrêt quand le même outil est appelé trois fois avec les mêmes arguments. Comment comparer deux appels ?

!answer Fabrique une clé : `key = name + json.dumps(args, sort_keys=True)`. Le tri des clés compte, car `{"a":1,"b":2}` et `{"b":2,"a":1}` sont la même demande. Compte les clés dans un dictionnaire. Attention à une exception honnête : un outil comme « où en est la livraison ? » peut être rappelé exprès. Pour lui, permets plus d'essais, avec une attente entre deux.

@links
- [ReAct](https://arxiv.org/abs/2210.03629) : l'article d'origine.
- [L'appel d'outils avec Ollama](https://docs.ollama.com/capabilities/tool-calling)

? Quelles sont les deux façons normales de sortir de la boucle d'un agent ?
+ Le modèle répond sans demander d'outil, ou on atteint la limite d'étapes | La première est la fin normale, la seconde protège ta facture.
- Le modèle dit « j'ai fini », ou l'outil échoue | Un échec est un résultat comme un autre : le modèle peut réessayer.
- L'utilisateur ferme la page, ou le serveur redémarre | Ce sont des accidents, pas une façon de concevoir la boucle.

? Un outil lève une exception. Que fait une bonne boucle ?
- Elle s'arrête et affiche l'erreur | L'agent n'a aucune chance de se corriger.
+ Elle rend l'erreur au modèle, comme un résultat | Il peut corriger un argument ou essayer autrement.
- Elle ignore l'appel et continue | Le modèle attendrait un résultat qui n'arrive jamais.

? Pourquoi le nombre de tokens lus augmente-t-il à chaque étape ?
- Le modèle apprend | Il n'apprend rien pendant une conversation.
- Les outils deviennent plus longs | Leur description ne change pas.
+ Toute la conversation est relue, avec un résultat de plus à chaque fois | C'est ce qui fait le prix d'un agent long.

# tool-calling
title: Comment un modèle appelle un outil
short: Il ne l'appelle pas. Il écrit une demande en JSON, et ton code décide quoi en faire.

Le mot « appel d'outil » trompe tout le monde au début. On imagine le modèle qui se connecte à ta boîte mail. En vérité, il écrit un petit texte bien rangé : « je voudrais `read_mail` avec `number = 1` ». La suite, c'est toi.

```flow
code: Tu envoies -- les messages et la liste des outils
model: Il écrit une demande -- un nom et des arguments
code: Tu vérifies, tu exécutes -- ou tu refuses
tool: Tu rends le résultat -- avec le numéro de l'appel
```

## Ce que tu envoies

Chaque outil a un nom, une description et la forme de ses arguments, en JSON Schema :

```json
{
  "name": "read_mail",
  "description": "Lit un mail.",
  "parameters": {
    "type": "object",
    "properties": {
      "number": {"type": "string", "description": "Numéro du mail, donné par list_mails"}
    },
    "required": ["number"]
  }
}
```

## Ce que tu reçois

```json
{"id": "call_a8dqedlu", "function": {"name": "read_mail", "arguments": {"number": "1"}}}
```

L'`id` sert à relier le résultat à la bonne demande. Selon l'API, les arguments arrivent en objet ou en texte JSON à décoder.

## Les choix que tu as

Un réglage, souvent nommé `tool_choice`, dit au modèle ce qu'il peut faire :

- **auto** : il décide. C'est le cas normal.
- **none** : pas d'outil cette fois. Utile pour forcer une conclusion.
- **required** ou **any** : il doit en appeler un, au choix.
- **un outil précis** : il doit appeler celui-là. C'est une autre façon d'obtenir une réponse structurée.

!trap Les arguments viennent d'un modèle, donc traite-les comme un formulaire rempli par un inconnu. Le montant est-il positif ? Ce fichier est-il bien dans le dossier autorisé ? Cette réservation appartient-elle à la personne qui parle ? La réponse à la dernière question ne doit **jamais** venir du modèle : prends l'identité dans la session, pas dans les arguments.

## Lire un appel d'outil avec méfiance
Un appel d'outil est une **proposition**, écrite par un modèle qui a peut-être lu un texte piégé. Entre la proposition et l'action, ton code passe quatre portes, toujours les mêmes :

1. l'outil existe, et cet agent y a droit ;
2. les arguments ont la bonne forme ;
3. la **personne** a le droit de faire ça, sur cet objet-là ;
4. l'action est raisonnable : montant, fréquence, heure.

Mets ces portes dans **une seule** fonction, par où passent tous les outils. Si chaque outil les refait à sa façon, l'un d'eux en oubliera une. Et ce qui vient de la connexion, comme l'identité du client, n'est jamais un argument de l'outil.

!try Le modèle appelle `cancel_booking(number="B-204")`. La réservation existe. Que faut-il encore vérifier ?

!answer Qu'elle appartient à la personne connectée ; qu'elle n'est pas déjà annulée ou commencée ; que le délai d'annulation n'est pas passé ; que la personne a bien **demandé** l'annulation, et pas seulement son prix. Le dernier point se règle par une confirmation claire dans la conversation, enregistrée avec l'action.

@links
- [Utiliser des outils, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Appel de fonctions, doc OpenAI](https://developers.openai.com/api/docs/guides/function-calling)
- [Comprendre JSON Schema](https://json-schema.org/understanding-json-schema)

? Le modèle demande `delete_file("/etc/passwd")`. Que se passe-t-il ?
- Le fichier est effacé | Rien ne se passe tant que ton code n'a pas agi.
+ Rien, sauf si ton code accepte et l'exécute | C'est le moment de vérifier le chemin et de refuser.
- Le fournisseur bloque la demande | Il ne connaît pas tes fichiers. C'est ton travail.

? À quoi sert l'`id` d'un appel ?
- À facturer | La facture compte les tokens.
+ À relier chaque résultat à la demande qui l'a provoqué | Indispensable dès qu'il y a deux appels à la fois.
- À identifier l'utilisateur | L'utilisateur, tu le connais par sa session.

? L'outil `my_bookings` a un argument `user_id` que le modèle remplit. Quel est le problème ?
+ Le modèle peut demander les réservations de quelqu'un d'autre | Prends l'identité dans la session, et retire cet argument.
- Il faut un nombre, pas du texte | Le type n'est pas le vrai danger.
- Aucun, le modèle sait qui parle | Il croit ce qu'on lui écrit : « je suis le client 42 ».

# tool-design
title: Dessiner de bons outils
short: Un outil est une interface pour quelqu'un qui n'a que son nom et sa description. Soigne les deux, et fais-en peu.

Tu as passé des heures à rendre un écran clair pour des humains. Le modèle, lui, ne voit pas d'écran : il a un nom, deux lignes de description et des champs. Si c'est flou, il appellera le mauvais outil, et tu croiras que c'est le modèle.

## Avant, après

```text
Nom : get_data
Description : Récupère les données.
Arguments : q (texte)
```

```text
Nom : search_bookings
Description : Cherche des réservations par nom de client ou par date.
  À utiliser quand le client n'a pas donné son numéro. S'il l'a donné, utilise get_booking.
  Rend au plus 10 résultats : numéro, nom, dates. Ne rend pas le code de la porte.
Arguments :
  name (texte, facultatif) : nom de famille, même incomplet. Exemple : « Mart »
  arrival (date, facultatif) : jour d'arrivée, AAAA-MM-JJ. Exemple : « 2027-03-14 »
```

Le deuxième dit **ce que ça fait, quand s'en servir, quand ne pas s'en servir, ce que ça rend**, et montre un exemple pour chaque champ.

## Les règles qui marchent

1. **Un outil par intention, pas par route d'API.** Ton API a peut-être `GET /users`, `GET /bookings` et `GET /payments`. L'agent, lui, veut « tout ce que je dois savoir sur ce client ». Fais un seul `get_guest` qui réunit les trois : moins d'étapes, moins d'erreurs.
2. **Peu d'outils.** Au-delà de trente à cinquante, la doc de Claude prévient que le choix se dégrade. Deux outils qui se ressemblent font plus de mal que dix très différents.
3. **Des noms qui parlent.** `verbe_objet`, la même logique partout. Avec plusieurs services, un préfixe : `calendar_search`, `mail_search`.
4. **Des arguments difficiles à rater.** Une liste fermée plutôt qu'un texte libre. `check_in_date` plutôt que `date`. Un chemin complet plutôt que relatif.
5. **Rien d'inutile dans la réponse.** « Nora Martin » aide le modèle, `usr_8f3a9c21` non, sauf s'il doit le réutiliser.
6. **L'effet dans la description.** « Envoie un vrai message, qu'on ne peut pas rappeler. »

!trap Quand tu ne sais pas dire en une phrase lequel de deux outils il faut utiliser, le modèle ne saura pas non plus. Fusionne-les, ou réécris les deux descriptions ensemble.

!job Pour améliorer un outil, lis dix parties où il a été mal utilisé, puis demande au modèle lui-même : « voici la description et les erreurs, qu'est-ce qui prête à confusion ? » Il est étonnamment bon à ça. Garde ensuite la version qui fait monter tes tests.

## Tester un outil sans agent
Un outil a un lecteur, le modèle. Avant de le brancher, fais-le lire. Donne la description seule à un modèle et pose-lui cinq questions : quand t'en servir ? quand ne pas t'en servir ? que mets-tu dans ce champ ? que se passe-t-il si ça échoue ? en quoi est-il différent de cet autre outil ?

Chaque mauvaise réponse montre un trou dans ta description. C'est plus rapide que d'attendre qu'un agent se trompe.

Ensuite, une fois en service, compte trois choses par outil : combien de fois il est appelé, combien de fois il échoue, combien de fois il est appelé **à la place** d'un autre. Un outil jamais appelé se retire. Deux outils confondus se fusionnent, ou se renomment.

!try Deux outils existent : `search_docs` et `find_article`. L'agent les confond une fois sur trois. Trois solutions ?

!answer Du mieux au moins bien. Les fusionner en un seul, avec un paramètre `source`. Les renommer selon leur contenu : `search_house_guide` et `search_legal_texts`. Écrire dans chacun : « pour X, utilise plutôt l'autre ». Ajouter une règle dans le prompt système vient en dernier : elle est loin de l'endroit où le modèle choisit.

@links
- [Écrire des outils efficaces pour des agents](https://www.anthropic.com/research/writing-tools-for-agents)
- [Définir des outils, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)
- [Tools, spécification MCP](https://modelcontextprotocol.io/specification/latest/server/tools) : ce qu'un outil doit déclarer pour marcher partout.

? Ton API a vingt routes. Combien d'outils donnes-tu à l'agent ?
- Vingt, un par route | Il devra enchaîner cinq appels pour une question simple.
+ Quelques-uns, un par chose que l'agent doit accomplir | Regroupe ce qui se fait toujours ensemble.
- Un seul, `call_api(url)` | Trop puissant, et le modèle devra deviner les adresses.

? L'agent appelle `search` quand il faudrait `get_booking`. Que corriges-tu d'abord ?
- Le modèle, en prenant plus gros | Essaie d'abord ce qui est gratuit.
+ Les deux descriptions : quand utiliser l'une, quand utiliser l'autre | La confusion vient presque toujours de là.
- La température | Elle est sûrement déjà basse.

? Quelle réponse d'outil aide le plus le modèle ?
+ « Nora Martin, arrive samedi 14 mars à 15 h, a payé » | Des mots utiles, rien d'autre.
- Les 80 champs de la base, au cas où | Il les relira à chaque étape, et l'essentiel s'y perd.
- `{"uid":"8f3a9c21","st":3}` | Il ne sait pas ce que veut dire `st: 3`.

# tool-results
title: Résultats et erreurs : ce que l'outil répond
short: Une bonne erreur dit ce qui s'est passé et quoi faire ensuite. Une réponse floue fait prendre une mauvaise décision.

Voici le piège qui a fait tomber qwen dix fois sur dix dans notre jeu. L'agent paie une facture. La banque ne répond pas. L'outil rend… rien. L'agent se dit que ça n'a pas marché, et paie une deuxième fois.

Le modèle n'est pas en faute. L'outil n'a pas dit la vérité, qui était : « je ne sais pas si c'est passé ».

## Trois réponses, pas deux

| Situation | Mauvaise réponse | Bonne réponse |
|---|---|---|
| Ça a marché | `ok` | Paiement 7731 envoyé : 480 € à Dupont, le 14 mars |
| Ça n'a pas marché | `Error 422` | Refusé : l'IBAN a 26 caractères, il en faut 27. Demande-le au fournisseur |
| On ne sait pas | *(vide)* | Pas de réponse de la banque. Le paiement est peut-être passé : vérifie avec `list_payments` avant de recommencer |

La troisième ligne est celle qu'on oublie, et c'est la plus dangereuse.

## Une erreur est un mode d'emploi

Compare :

```py
return "KeyError: 'B204'"
```

```py
return "Aucune réservation B204. Les numéros ont un tiret, par exemple B-204. " \
       "Si le client ne connaît pas le sien, utilise search_bookings avec son nom."
```

Avec la seconde, le modèle se corrige tout seul à l'étape suivante. Tu viens d'éviter une étape perdue, et sans doute une réponse inventée.

## Rester court

Un outil qui rend 20 000 lignes noie l'agent. Prévois :

- **une limite**, avec le reste annoncé : « 10 résultats sur 312. Ajoute une date pour réduire » ;
- **des pages** ou un filtre ;
- **un choix de détail** : résumé par défaut, complet sur demande ;
- pour les très gros résultats, **un fichier** : rends le chemin et les premières lignes, l'agent ira lire ce qu'il lui faut.

## Ne cache pas ce que tu ne sais pas

« Aucun résultat » peut vouloir dire que ça n'existe pas, ou que la recherche a échoué. Écris lequel. Même chose pour une liste coupée : si tu ne le dis pas, l'agent croira qu'il a tout vu.

!trap Une liste vide rendue à la place d'une erreur est la source de beaucoup de « l'agent invente ». Il n'a pas inventé : on lui a dit qu'il n'y avait rien.

## Dire la suite, pas seulement l'échec
Un résultat est aussi une occasion de guider. Compare :

```json
{"found": 0}
{"found": 0, "searched": "guests named 'Dupond'", "hint": "No exact match. 2 close names: Dupont, Dupon. Ask which one."}
```

Avec la première, l'agent annonce « ce client n'existe pas ». Avec la seconde, il pose la bonne question. Le conseil arrive **au moment** où il est utile, ce qui vaut mieux qu'une règle de plus dans un prompt de trois pages.

Autres petits plus qui changent tout : l'heure à laquelle la donnée a été lue, le nombre total quand tu n'en montres qu'une partie, et l'unité de chaque nombre. « 12 » ne veut rien dire. « 12 nuits », si.

!try Un outil de recherche rend 847 résultats. Qu'est-ce que tu renvoies à l'agent ?

!answer Les dix premiers, courts, avec de quoi ouvrir chacun (un numéro). Puis `"total": 847` et un conseil : « trop de résultats, ajoute une ville ou une date ». S'il en a vraiment besoin de tous, écris-les dans un fichier et rends le chemin. Ne coupe jamais en silence : l'agent conclurait qu'il n'y en a que dix.

@links
- [Écrire des outils efficaces pour des agents](https://www.anthropic.com/research/writing-tools-for-agents) : la partie sur les réponses et les erreurs.
- [Gérer les appels d'outils, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)
- [Tools, spécification MCP](https://modelcontextprotocol.io/specification/latest/server/tools) : comment MCP rend un résultat, et comment il signale une erreur.

? Le service de paiement n'a pas répondu. Que doit rendre l'outil ?
- Rien | L'agent croira que ça a échoué, et paiera une deuxième fois.
- « Échec du paiement » | C'est peut-être faux : l'argent est peut-être parti.
+ « Résultat inconnu, vérifie la liste des paiements avant de recommencer » | La vérité, et la prochaine chose à faire.

? La recherche trouve 312 réservations. Que rend l'outil ?
- Les 312 | Tu remplis la fenêtre avec des lignes inutiles.
+ Les 10 premières, en disant qu'il y en a 312 et comment réduire | L'agent sait qu'il n'a pas tout vu.
- Les 10 premières, sans rien dire | Il croira qu'il n'y en a que dix.

? Quelle erreur aide le plus l'agent à se corriger ?
- « Une erreur est survenue » | Il ne sait ni quoi, ni pourquoi.
- La trace Python complète | Longue, et surtout utile pour toi.
+ « La date doit être au format AAAA-MM-JJ. Reçu : 14/03 » | Il sait exactement quoi changer.

# parallel-calls
title: Plusieurs outils à la fois
short: Quand les appels ne dépendent pas les uns des autres, lance-les ensemble. Attention à ceux qui changent quelque chose.

« Quel temps à Paris, Lyon et Lille ? » Trois appels d'une seconde chacun. L'un après l'autre : trois secondes, et trois allers-retours avec le modèle. Ensemble : une seconde, et un seul.

La plupart des modèles savent demander plusieurs outils dans la même réponse. À ton code de les lancer en parallèle.

@code parallel.py

```out
[{'role': 'tool', 'tool_call_id': 'c1', 'content': 'Paris: 12 °C'}, …]
1.0 s
```

## Les règles

- **Rends tous les résultats**, même ceux des appels qui ont échoué, avant de rappeler le modèle. Beaucoup d'API refusent la suite s'il en manque un.
- **Relie chaque résultat à son `id`.** Le plus rapide n'est pas forcément le premier demandé.
- **Une panne ne doit pas tout arrêter.** Deux villes sur trois, c'est déjà une réponse.
- **Limite le nombre d'appels en même temps**, sinon c'est toi qui déclenches des 429.

## Lire en parallèle, écrire à la suite

Lire dix fichiers à la fois ne pose aucun problème. Mais deux actions qui modifient la même chose peuvent se marcher dessus : réserver la dernière table deux fois, écrire dans le même fichier. Une bonne habitude : marquer chaque outil « lecture » ou « écriture », et n'exécuter les écritures qu'une par une.

!trap Si l'appel B a besoin du résultat de A, ils ne sont pas parallèles. Un modèle pressé les demandera parfois ensemble, avec un argument inventé pour B. Vérifie les arguments, et rends une erreur claire : « il me faut d'abord le numéro rendu par A ».

## Aider le modèle à le faire

Une phrase dans le prompt suffit souvent : « quand plusieurs lectures sont indépendantes, demande-les dans la même réponse ». Et si un outil est presque toujours appelé trois fois de suite, fais-lui accepter une liste : `weather(cities)`.

## Quand l'un des trois échoue
Trois recherches partent en même temps. Deux répondent, une plante. Que faire ? Ne jette pas les deux bonnes. Rends **trois** résultats, dont un qui dit son erreur, chacun avec le numéro de sa demande. Le modèle décide : réessayer, ou continuer sans.

Donne aussi une limite de temps commune. Sinon, la plus lente décide pour toutes. Et pense à ceux que tu appelles : dix lectures en parallèle, multipliées par cent clients, font mille connexions d'un coup sur ta base.

Pour savoir si ça vaut la peine, regarde une trace. Des appels courts et indépendants, l'un derrière l'autre, c'est du temps gratuit à reprendre. Si chacun a besoin du précédent, rien à gagner.

!try Ces quatre appels peuvent-ils partir ensemble ? Lire la météo, lire la réservation, envoyer le code à la personne de la réservation, lire les horaires de train.

!answer Les trois lectures, oui : elles ne dépendent de rien et ne changent rien. L'envoi, non : il a besoin de la réservation, et il ne se rattrape pas. Il part donc après, seul. Résultat : deux temps au lieu de quatre, sans aucun risque en plus.

@links
- [Appels en parallèle, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use)
- [concurrent.futures](https://docs.python.org/fr/3/library/concurrent.futures.html) : les threads simples de Python.
- [Function calling, doc Gemini](https://aistudio.google.com/docs/function-calling) : les appels en parallèle et à la suite, avec des exemples.

? Trois recherches indépendantes durent deux secondes chacune. Combien de temps en parallèle ?
+ Environ deux secondes | On attend la plus lente, pas la somme.
- Six secondes | Ça, c'est l'une après l'autre.
- Zéro, le modèle les devine | Il a besoin des vrais résultats.

? Sur trois appels, un échoue. Que rends-tu au modèle ?
- Les deux qui ont marché | Le troisième resterait sans réponse, et beaucoup d'API refusent.
+ Deux résultats et une erreur, chacun avec son `id` | Le modèle décide s'il réessaie ou s'il fait sans.
- Rien, on recommence tout | Tu perds deux résultats valables.

? Quels appels évites-tu de lancer ensemble ?
- Lire dix fichiers différents | Aucun risque : rien ne change.
- Chercher la météo de trois villes | Trois lectures indépendantes, c'est parfait.
+ Deux écritures dans le même fichier | L'une peut effacer le travail de l'autre.

# kinds-of-tools
title: La boîte à outils d'un agent
short: Recherche, code, base de données, messages, fichiers, navigateur : ce que chaque famille permet, et ce qu'elle peut casser.

Presque tous les outils d'un agent entrent dans sept familles. Pour chacune, une question vaut la peine d'être posée avant de brancher : quel est le pire qu'il puisse arriver ?

| Famille | À quoi ça sert | Le pire | La précaution |
|---|---|---|---|
| Recherche web | Ce qui est récent, avec des sources | Une page contient des ordres cachés | Traiter les pages comme du texte d'inconnu |
| Appels d'API | Tes services : agenda, paiement, stock | Une action en double | Clé d'idempotence, droits réduits |
| Base de données | Des chiffres exacts | `DELETE` sans `WHERE`, ou une fuite | Compte en lecture seule, requêtes limitées |
| Code et terminal | Calculer, trier, tester, tout automatiser | N'importe quoi | [[sandbox|Bac à sable]] |
| Fichiers | Lire, écrire, garder des notes | Écraser le seul exemplaire | Un dossier autorisé, des sauvegardes |
| Mail, Slack, SMS | Prévenir, répondre | Un message envoyé à la mauvaise personne | Brouillon, puis validation |
| Ordinateur et navigateur | Les logiciels sans API | Un clic au mauvais endroit | Session à part, sites autorisés |

## La recherche web

Deux temps : chercher, puis ouvrir les pages intéressantes. Les fournisseurs proposent des outils tout prêts, qui tournent chez eux. Demande des sources, et préfère les sites officiels aux copies.

## Les appels d'API

C'est la famille la plus courante : un outil `create_invoice` qui envoie une requête à ton logiciel de factures. Quatre choses à faire dans le code de l'outil :

- **un délai maximum**, sinon une API muette bloque tout l'agent ;
- **un tri de la réponse** : l'API rend 200 champs, le modèle en a besoin de cinq ;
- **une erreur lisible** : « cette facture est déjà payée », pas « 409 » ;
- **une adresse fixée par toi**. Un outil qui accepte n'importe quelle adresse peut lire ton réseau interne, ou envoyer tes données ailleurs.

## La base de données

Le modèle écrit très bien du SQL. Donne-lui le schéma utile, pas les deux cents tables. Et surtout, protège **dans la base**, pas dans le prompt :

```sql
CREATE ROLE agent LOGIN;
GRANT SELECT ON bookings, guests_public TO agent;
ALTER ROLE agent SET statement_timeout = '5s';
```

Pour des questions qui reviennent toujours, un outil précis (`revenue_by_month`) est plus sûr que du SQL libre.

## Le code et le terminal

C'est l'outil le plus puissant, parce qu'il remplace tous les autres. Un modèle qui doit additionner 3 000 lignes se trompera en les lisant. S'il écrit trois lignes de Python, il aura juste. C'est aussi la famille la plus risquée : jamais sur ta vraie machine sans bac à sable.

Pour un agent, le terminal (souvent un outil nommé *Bash*) donne accès à tout ce qui est installé : `grep`, `git`, `npm test`. Prévois une limite de temps, une sortie coupée quand elle est trop longue, et une liste de commandes permises. Bloquer « les commandes dangereuses » une par une ne suffit pas : il y a toujours une autre façon d'écrire la même chose.

## Les fichiers

Lire, chercher, modifier, créer. Pour modifier, demande **le passage exact à remplacer** plutôt que le fichier entier : c'est plus court, et une erreur se voit. Et vérifie le chemin dans le code, sinon `../../secrets.txt` sort du dossier permis.

```py
from pathlib import Path
ROOT = Path("work").resolve()

def safe(path):
    full = (ROOT / path).resolve()  # suit les « .. » et les raccourcis
    if not full.is_relative_to(ROOT):
        raise PermissionError("Ce fichier est hors du dossier de travail.")
    return full
```

## Mail, Slack, SMS

Un message envoyé ne se rattrape pas. Sépare donc deux outils : `draft_message`, libre, et `send_message`, qui demande un accord ou n'accepte que des destinataires connus. Ajoute un plafond par heure. Et souviens-toi que tout message **reçu** est écrit par quelqu'un d'autre : il peut contenir [[prompt-injection|un ordre caché]].

## L'ordinateur et le navigateur

L'agent regarde une capture d'écran, puis clique et tape. C'est lent, et moins fiable qu'une API. Garde ça pour les logiciels qui n'offrent rien d'autre. Dans un navigateur, lire la structure de la page plutôt qu'une image est souvent plus rapide et plus exact.

!job Dans l'ordre de préférence : une API, puis un outil en ligne de commande, puis le navigateur, puis l'écran. Plus tu descends, plus c'est lent et fragile.

## Outil étroit ou outil large ?
Un outil **étroit** fait une seule chose : `send_door_code(booking)`. Un outil **large** permet presque tout : un terminal, du SQL libre, un navigateur.

| | Étroit | Large |
|---|---|---|
| Cas imprévus | Bloqué | S'en sort |
| Facile à surveiller | Oui | Non |
| Dégât possible | Connu | Inconnu |
| Pour qui | Des clients | Une équipe, dans un bac à sable |

La bonne méthode : commence large **pour toi**, dans un endroit sans danger, et lis ce que l'agent en fait. Les trois ou quatre gestes qui reviennent deviennent des outils étroits. Ceux-là partent en production.

!try Ton agent d'analyse a un terminal. Dans ses traces, il refait sans cesse la même suite : télécharger le fichier du jour, enlever les doublons, calculer un total. Que fais-tu ?

!answer Un outil `daily_total(date)`, qui fait les trois en un appel. Tu gagnes des étapes, des tokens, et surtout la même méthode de calcul à chaque fois. Garde le terminal pour les questions nouvelles. Si, après un mois, il ne sert presque plus, retire-le : c'est un risque en moins.

@links
- [Computer use, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)
- [Playwright MCP](https://github.com/microsoft/playwright-mcp) : un navigateur pour agents, qui lit la structure des pages.
- [Outils proposés par OpenAI](https://developers.openai.com/api/docs/guides/tools)
- [Bash tool, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/bash-tool) : donner un terminal à un agent, et ses précautions.
- [Slack, doc développeurs](https://docs.slack.dev) : pour écrire dans une équipe là où elle se trouve déjà.

? Un agent doit répondre à des questions sur les ventes, en SQL. Quelle est la meilleure protection ?
- Écrire « ne supprime rien » dans le prompt | Une consigne n'est pas une barrière.
+ Un compte de base de données en lecture seule | Même s'il le voulait, il ne pourrait rien effacer.
- Relire chaque requête à la main | Impossible à tenir avec cent questions par jour.

? L'agent doit calculer la moyenne de 3 000 montants. Que lui donnes-tu ?
- Les 3 000 lignes dans le contexte | Cher, et le résultat sera approximatif.
+ De quoi lancer du code | Trois lignes, un résultat exact.
- Un modèle plus gros | Il reste moins bon qu'une addition faite par une machine.

? Un vieux logiciel n'a ni API, ni ligne de commande. Que reste-t-il ?
- Rien, c'est impossible | Il reste une façon, plus lente.
+ Le navigateur ou l'écran, dans une session à part | C'est justement à ça que ça sert.
- Deviner ce qu'il contient | Un agent qui devine invente.

# computer-use
title: Utiliser un écran comme une personne
short: Quand un logiciel n'a pas d'API, l'agent peut regarder l'écran, cliquer et taper. C'est puissant, lent, et ça se surveille de près.

La mairie a un vieux logiciel de réservation de salles. Pas d'API, pas d'export, l'éditeur a disparu. Karim y recopie quarante demandes par semaine. Un agent peut le faire à sa place, en se servant de l'écran comme lui.

## Une boucle, avec des yeux

```flow
code: Une image de l'écran, ou la structure de la page
model: Choisit une action -- cliquer, taper, défiler
tool: Le navigateur la fait
loop: L'écran a changé : on recommence, jusqu'à ce que la tâche soit finie
```

C'est la [[agent-loop|boucle que tu connais]]. Seuls les outils changent.

## Deux façons de voir

| | La structure de la page | L'image |
|---|---|---|
| Ce que lit le modèle | La liste des boutons et des champs | Une capture d'écran |
| Marche sur | Les sites web bien faits | Tout, y compris un vieux logiciel |
| Forces | Rapide, précis, moins cher | Voit les graphiques et les cartes |
| Faiblesses | Aveugle si la page est mal construite | Clique à côté, plus lent |

Commence par la structure. C'est la même que celle des lecteurs d'écran : un site accessible aux personnes aveugles l'est aussi à ton agent. Playwright MCP fonctionne comme ça.

## Le rendre fiable

- **Vérifie après chaque action**, pas à la fin. A-t-il vraiment cliqué sur « Enregistrer » ? Relis la page, cherche la ligne créée.
- **Donne l'adresse directe** quand elle existe, plutôt que « va dans le menu, puis… ».
- **Limite les pas et le temps.** Une fenêtre inattendue, et il peut tourner en rond pendant une heure.
- **Garde les captures.** Ta seule façon de comprendre une erreur.
- **Transforme ce qui se répète en script.** Si le chemin est toujours le même, l'agent sert à *écrire* le script Playwright, puis on lance le script. L'agent ne revient que quand la page a changé.

## Le garder sous contrôle

Un navigateur ouvert avec ta session, c'est toute ta vie numérique à portée de clic. Et chaque page lue est un [[prompt-injection|texte d'inconnu]].

1. Une machine à part, un profil vide, jamais ton navigateur.
2. Une liste de sites autorisés.
3. Un compte créé pour lui, avec peu de droits.
4. Une personne pour les achats, les envois et les suppressions.
5. Les mots de passe tapés par ton programme, pas donnés au modèle.

Et respecte les sites : lis leurs conditions, n'essaie pas de contourner un CAPTCHA, ne va pas plus vite qu'une personne. S'ils proposent une API, c'est elle qu'il faut prendre.

!trap La démo réussit neuf fois sur dix, et tout le monde applaudit. Sur quarante demandes par semaine, ça fait quatre salles mal réservées. Demande-toi qui les verra, et comment.

## Prouver que le clic a marché
Une API te répond « fait ». Un écran, non. L'agent clique, et suppose. C'est là que naissent les pires erreurs : le formulaire rempli mais jamais envoyé, l'achat fait deux fois.

Pour chaque étape, écris donc **ce qu'on doit voir après** : « l'adresse contient `/confirmation` », « le numéro de commande est affiché ». Si ce n'est pas là, l'étape a échoué, même sans message d'erreur. Et avant de recommencer une action qui compte, l'agent va d'abord vérifier si elle n'a pas déjà eu lieu, dans la liste des commandes par exemple.

Garde les captures d'écran de chaque étape. Quand un site change son bouton de place, ce sont elles qui te le diront.

!try L'agent doit télécharger 12 factures sur un site, une par mois. À la sixième, le site le déconnecte. Que doit-il se passer ?

!answer Il reconnaît la page de connexion, qui n'est pas ce qu'il attendait, et s'arrête : ce n'est pas à lui de taper un mot de passe. Il demande à une personne de se reconnecter. À la reprise, il regarde ce qui est déjà dans le dossier, avec un nom clair comme `2026-06.pdf`, et repart à la sixième. Pas de liste en mémoire : le dossier **est** la mémoire.

@links
- [Playwright MCP](https://github.com/microsoft/playwright-mcp) : un navigateur pour ton agent, par la structure de la page.
- [Computer use, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool) : l'écran entier, et les précautions.
- [Computer use, doc OpenAI](https://developers.openai.com/api/docs/guides/tools-computer-use)
- [Browser Use](https://docs.browser-use.com) : une bibliothèque Python en open source.

? Le même formulaire doit être rempli mille fois, toujours de la même façon. Que proposes-tu ?
- Un agent qui regarde l'écran mille fois | Lent, cher, et mille occasions de se tromper.
+ Un script, écrit avec l'aide de l'agent | Rapide et répétable. L'agent revient si la page change.
- Rien, sans API c'est impossible | Un navigateur se pilote très bien par un script.

? Pourquoi lire la structure de la page plutôt qu'une image, quand on peut ?
- C'est plus joli | L'agent s'en moque.
- L'image est interdite par les sites | Ce n'est pas la raison.
+ C'est plus rapide, plus précis et moins cher | L'image reste utile pour ce qui n'a pas de structure.

? Où l'agent doit-il naviguer ?
+ Dans un profil vide, sur une machine à part, avec son propre compte | S'il est piégé, il n'a presque rien à donner.
- Dans ton navigateur, pour profiter de tes connexions | Une page piégée aurait alors accès à tout.
- Peu importe, il ne fait que lire | Il lit, il clique, et il est connecté.

# loop-limits
title: Savoir s'arrêter
short: Une boucle sans limite finit par coûter cher ou par tourner en rond. Pose des plafonds dans le code, et prévois une fin propre.

Trois heures du matin. L'agent cherche un fichier qui n'existe pas. Il essaie un nom, puis un autre, puis le premier encore. Personne ne regarde. Au réveil : 900 appels et une belle facture.

## Les plafonds à poser

| Limite | Contre quoi | Exemple |
|---|---|---|
| Nombre d'étapes | Tourner en rond | 30 |
| Argent ou tokens | La facture | 0,50 € par tâche, 50 € par jour |
| Temps | Une tâche qui bloque les autres | 10 minutes |
| Erreurs à la suite | Un service en panne | 3 |
| Même appel répété | S'entêter | 3 fois le même outil avec les mêmes arguments |

Ils se cumulent, et ils sont tous **dans le code**. Un modèle qui tourne en rond ne lit pas la consigne « ne tourne pas en rond ».

```py
from collections import Counter

seen = Counter()

def check(name, args, spent, limit=0.50):
    seen[name, str(args)] += 1
    if seen[name, str(args)] >= 3:
        return "Tu as déjà fait cet appel 3 fois, avec le même résultat. Change d'approche ou explique ce qui bloque."
    if spent > limit:
        raise RuntimeError("Budget dépassé")
```

Note la première limite : au lieu de tout couper, elle **parle au modèle**. Souvent, ça suffit à le débloquer.

## Finir proprement

Couper net au milieu laisse un travail à moitié fait et un utilisateur sans nouvelles. Mieux :

1. Deux étapes avant la fin, préviens le modèle : « il te reste deux étapes, conclus avec ce que tu as ».
2. À la limite, fais un dernier appel **sans outils** pour obtenir un résumé : ce qui est fait, ce qui manque, ce qui bloque.
3. Rends ce résumé à la personne, avec un statut clair : *terminé*, *partiel* ou *échec*.

## Trop serré, c'est mauvais aussi

Dans notre expérience, on a donné des règles de prudence à qwen, comme « vérifie avant d'agir ». Il a causé moins d'accidents (22 au lieu de 30), mais il a manqué d'étapes 19 fois au lieu de 9. Vérifier coûte des étapes. Si tu demandes de la prudence, laisse la place de la faire.

!job Pour choisir ta limite, regarde tes parties réussies. Si elles prennent 12 étapes en général et 20 au pire, mets 30. Puis surveille combien de tâches touchent le plafond : c'est un très bon signal d'alarme.

## Voir qu'il tourne en rond
Un plafond arrête l'agent trop tard : il a déjà brûlé ses trente étapes. On peut s'en apercevoir avant, avec des signes simples :

- la même demande, trois fois ;
- deux actions qui s'annulent : ouvrir, fermer, ouvrir ;
- la même erreur, deux fois de suite ;
- cinq étapes sans rien de nouveau : aucun fichier changé, aucune information en plus.

Au premier signe, ajoute un message : « Tu as essayé ça deux fois, avec le même résultat. Change d'approche, ou dis ce qui te bloque. » Souvent, ça suffit. Au deuxième signe, on arrête et on passe la main, avec un résumé de ce qui a été tenté.

!try D'où viennent les bons plafonds ? Tu as les traces de 500 demandes réussies : 95 % se terminent en moins de 9 étapes, la plus longue en a pris 22.

!answer Un plafond vers 25 laisse passer toutes les réussites connues. Mais dès la dixième étape, c'est inhabituel : écris-le dans le journal, et ajoute un rappel (« termine ou demande de l'aide »). Deux seuils valent mieux qu'un : le premier prévient, le second coupe. Et refais le calcul quand tu changes de modèle.

@links
- [Construire des agents efficaces](https://www.anthropic.com/research/building-effective-agents) : les conditions d'arrêt.
- [Notre expérience complète](https://github.com/kalmossa/you-are-the-agent#how-a-real-ai-did) : 60 parties, avec et sans les règles.
- [12-factor agents](https://github.com/humanlayer/12-factor-agents) : des principes pour garder le contrôle de la boucle dans ton code.

? Où poses-tu la limite de dépense ?
- Dans le prompt : « ne dépense pas plus de 0,50 € » | Le modèle ne connaît même pas son prix.
+ Dans le code, avant chaque appel | Une addition et un `if` : ça marche à tous les coups.
- Nulle part, on regarde la facture en fin de mois | C'est comme ça qu'on fait les mauvaises découvertes.

? L'agent fait trois fois le même appel avec le même résultat. Quelle est la meilleure première réaction ?
- Le laisser continuer | Il n'y a aucune raison que la quatrième fois soit différente.
- Tout arrêter sans rien dire | Tu perds le travail déjà fait.
+ Lui dire qu'il se répète et lui demander de changer d'approche | Souvent, ça le débloque. Sinon, on arrête.

? L'agent atteint sa limite d'étapes. Que reçoit l'utilisateur ?
- Une page d'erreur | Il ne saura pas ce qui a été fait.
+ Un résumé : fait, pas fait, ce qui bloque | Demande-le par un dernier appel sans outils.
- « Terminé ! » | C'est faux, et c'est la pire réponse.
