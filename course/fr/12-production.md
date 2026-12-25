# traces
title: Voir ce que l'agent a fait
short: Une ligne par appel, par outil, par décision. Sans traces, tu devines. Avec elles, tu lis.

Un client se plaint : « Votre assistant m'a dit que le chien était interdit. » C'était mardi, vers midi. Si tu n'as rien noté, il te reste à t'excuser. Avec une trace, tu retrouves l'échange, tu vois que l'agent a lu la page d'un *autre* studio, et tu répares en dix minutes.

## Trace et spans

Une **trace** raconte une demande, du début à la fin. Elle est faite de **spans** : une étape, avec son début, sa durée, ses détails. Les spans s'emboîtent.

@code trace.py

```out
{"name": "chat qwen3.5:9b", "ms": 50, "attributes": {"gen_ai.usage.input_tokens": 812, …}}
{"name": "execute_tool get_booking", "ms": 20, …}
{"name": "invoke_agent flat", "ms": 70, …}
```

Dans chaque span, garde : le modèle exact, la version du prompt, les tokens (avec ceux du cache), la raison d'arrêt, les arguments et le résultat des outils, l'erreur s'il y en a une, et un numéro de conversation. Masque les [[private-data|données personnelles]] avant d'écrire.

Pouvoir répondre à « que s'est-il passé ? » sans remettre le programme en route, c'est ce qu'on appelle l'**observabilité** (*observability*).

## Des noms communs

**OpenTelemetry** est la norme pour les traces de tous les logiciels. Elle a une partie dédiée à l'IA : `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.tool.name`… Ces noms bougent encore un peu, mais si tu les suis, tu peux changer d'outil sans tout réécrire.

## Les outils

| Nom | En bref |
|---|---|
| **LangSmith** | Traces, tests et annotations, très lié à LangGraph |
| **Langfuse** | Libre, à installer chez soi ou hébergé |
| **Arize Phoenix** | Libre, bâti sur OpenTelemetry, pratique en local |
| **DeepEval** | Des évaluations qui s'écrivent comme des tests pytest |
| **Grafana, Datadog** | Ce que ton entreprise a sans doute déjà |

## Quoi surveiller

- **La qualité** : demandes résolues, passages à une personne, note du juge sur un échantillon.
- **Le coût** : par demande *résolue*, pas par appel.
- **La vitesse** : le cas courant (p50) et les 5 % les plus lents (p95).
- **La santé** : erreurs d'outils, boucles arrêtées par la limite, étapes par demande.

Un chiffre vaut par sa **variation**. Alerte sur ce qui change d'un coup : trois fois plus d'étapes depuis ce matin, c'est souvent une API qui a changé ses réponses.

!trap « Aucune erreur » ne veut pas dire « tout va bien ». Un agent qui invente une réponse polie rend un beau code 200. Note chaque jour un échantillon de *vraies* réponses.

## Lire une trace en trois minutes
Ne lis pas du début à la fin. D'abord la **demande** et la **dernière réponse** : qu'est-ce qui cloche ? Ensuite, remonte et cherche **la première chose fausse**. Tout ce qui vient après n'est qu'une conséquence.

À cet endroit, une seule question : avait-il ce qu'il fallait pour bien faire ? Si non, le problème est avant : recherche, outil, contexte. Si oui, c'est la consigne ou le modèle.

Regarde enfin la forme. Une étape beaucoup plus longue que les autres. Une série d'appels identiques. Un résultat énorme. Un trou de quarante secondes. On apprend vite à les voir d'un coup d'œil.

!try Tu as 100 000 traces par jour. Lesquelles garder ?

!answer Toutes celles qui ont une erreur, un avis négatif, un passage à une personne, un coût ou une durée anormale. Plus un petit échantillon **au hasard**, 1 % par exemple : sans lui, tu ne verrais que les problèmes que tu sais déjà chercher. La décision se prend à la fin de la demande, quand on sait comment elle s'est terminée. Et tout s'efface après un délai écrit.

@links
- [OpenTelemetry pour l'IA générative](https://github.com/open-telemetry/semantic-conventions-genai)
- [Langfuse](https://langfuse.com/docs), [Phoenix](https://arize.com/docs/phoenix), [LangSmith](https://docs.langchain.com/langsmith/home), [DeepEval](https://deepeval.com)
- [Observability primer, OpenTelemetry](https://opentelemetry.io/docs/concepts/observability-primer/) : traces, métriques et journaux, expliqués simplement.

? Quelle est la différence entre une trace et un span ?
+ La trace raconte toute la demande, le span une seule étape | Les spans s'emboîtent pour former la trace.
- La trace est pour les erreurs seulement | On garde aussi ce qui a réussi, pour comparer.
- Aucune | L'une contient les autres.

? Zéro erreur ce matin sur le tableau de bord. Es-tu rassuré ?
- Oui, l'agent marche | Il répond. Rien ne dit que c'est juste.
+ Pas encore : je regarde aussi la qualité sur un échantillon | Une réponse inventée ne déclenche aucune erreur.
- Non, il doit toujours y avoir des erreurs | Pas forcément.

? Quel coût faut-il suivre ?
- Le coût par token | C'est le prix du fournisseur, pas celui de ton service.
- Le coût par appel | Dix appels bon marché qui échouent coûtent cher.
+ Le coût par demande résolue | Il compte aussi les échecs et les reprises.

# cost
title: Ce que ça coûte
short: L'agent relit tout à chaque étape. Le prix grimpe donc bien plus vite que le nombre d'étapes. Le cache et les limites changent tout.

Une démo coûte 2 centimes. Tu multiplies par mille clients, et tu annonces 20 €. La facture arrive : 340 €. Que s'est-il passé ? Certaines demandes ont pris quarante étapes, et à chaque étape, l'agent a **tout relu**.

@code cost.py

```out
 1 steps: 0.004   with a cache: 0.004
10 steps: 0.073   with a cache: 0.026
20 steps: 0.227   with a cache: 0.057
40 steps: 0.774   with a cache: 0.144
```

De 10 à 40 étapes, le travail est multiplié par 4, le prix par 10. Avec un cache, par 5,5. Les prix de l'exemple sont ronds : mets ceux de ton modèle.

## Les leviers, du plus rentable au moins rentable

1. **Moins d'étapes.** Un meilleur outil, un résultat plus clair, les appels indépendants lancés ensemble.
2. **Le [[prompt-caching|cache]].** Un début stable, rien qui change au milieu.
3. **Des résultats courts.** Un outil qui rend 20 000 tokens est payé à chaque étape suivante.
4. **Le bon modèle à la bonne étape.** Un petit pour trier, un grand pour décider.
5. **Le traitement par lots** (*batch*), quand ce n'est pas pressé : souvent moitié prix.
6. **Des réponses courtes.** Les tokens écrits coûtent plus cher que les tokens lus.

Après chaque changement, relance tes évaluations. Diviser le prix par deux en ratant deux fois plus n'est pas une économie.

## Mettre des plafonds

- **Par demande** : étapes, tokens et euros.
- **Par personne et par jour**, contre l'abus.
- **Par jour, au total**, avec une alerte à la moitié.

Le plafond doit être dans *ton* code. Une alerte du fournisseur qui arrive le lendemain te dira seulement combien tu as perdu.

## Est-ce que ça vaut le coup ?

Compare avec ce que ça remplace. Une réponse à 8 centimes qui évite cinq minutes à Yasmine est une très bonne affaire. La même réponse sur un site gratuit avec un million de visiteurs ne l'est pas. **L'économie du produit** fait partie du métier.

!job Sache faire ce calcul de tête, à voix haute : « 5 000 demandes par jour, 6 étapes, 5 000 tokens lus en moyenne par étape, donc 150 millions de tokens par jour… » On te le demandera dans les entretiens de conception.

## Le calcul sur une serviette
Avant de construire, estime. 2 000 conversations par jour, 6 étapes chacune, 5 000 tokens lus par étape, 300 écrits. Prix d'exemple : 1 € le million lu, 5 € le million écrit.

- lu : 2 000 × 6 × 5 000 = 60 millions, soit 60 € ;
- écrit : 2 000 × 6 × 300 = 3,6 millions, soit 18 € ;
- **78 € par jour**, environ 2 300 € par mois.

Ce calcul prend trois minutes et change des projets. Il montre aussi où agir : la lecture pèse les trois quarts. Un cache qui divise par dix 4 000 des 5 000 tokens lus ramène ces 60 € à 17.

!try Dans cet exemple, ton chef propose d'imposer des réponses deux fois plus courtes. Combien gagne-t-on ?

!answer 9 € par jour sur 78, soit 12 %, au risque de réponses moins utiles. Passer de 6 à 5 étapes économise 13 €, et accélère tout. Mettre en cache rapporte 43 €. Toujours calculer avant de choisir : l'idée la plus évidente est rarement la plus rentable. Et compte par demande **réussie** : un client qui doit revenir coûte deux fois.

@links
- [Le cache de prompt, doc Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [LiteLLM, les budgets](https://docs.litellm.ai/docs/proxy/users)
- [Les modèles d'OpenRouter](https://openrouter.ai/models) : les prix de centaines de modèles au même endroit.

? Pourquoi 40 étapes coûtent-elles bien plus que quatre fois 10 étapes ?
- Le fournisseur augmente ses prix | Ils ne changent pas en cours de route.
+ À chaque étape, l'agent relit toute la conversation, qui s'allonge | Le total grimpe donc beaucoup plus vite que le nombre d'étapes.
- Les dernières étapes sont plus difficiles | Le prix ne dépend pas de la difficulté.

? Où mets-tu le plafond de dépense ?
+ Dans mon programme, vérifié avant chaque appel | Il coupe tout de suite.
- Dans le prompt : « ne dépense pas trop » | Le modèle ne voit pas la facture.
- Dans une alerte par mail | Tu la liras après.

? Tu passes à un modèle deux fois moins cher. Que regardes-tu ?
- La facture du mois | Il manque la moitié de l'histoire.
- Rien, c'est forcément gagné | Il peut avoir besoin de deux fois plus d'étapes.
+ Le coût par demande résolue, et la qualité | C'est le seul chiffre qui dit si tu as gagné.

# latency
title: Le temps d'attente
short: Une personne attend. Trouve où part le temps, fais moins d'étapes, lance en parallèle, et montre ce qui se passe.

Nora demande si son chien est accepté. Douze secondes de silence. Elle a déjà fermé la page. L'agent était juste, mais trop tard.

## Où part le temps ?

```flow
person: La question
model: Appel 1 -- 1,8 s
tool: Recherche -- 0,4 s
model: Appel 2 -- 2,1 s
tool: Agenda -- 3,0 s, tiens !
model: Appel 3 -- 2,4 s
```

Regarde tes [[traces|traces]] avant d'optimiser. Ici, tout le monde aurait accusé le modèle, et l'agenda prend à lui seul trois secondes.

Deux chiffres pour un appel : le **temps avant le premier mot** (*TTFT*), qui dépend de ce que le modèle lit, et la **vitesse d'écriture**, qui dépend de ce qu'il écrit.

## Aller vraiment plus vite

1. **Une étape de moins.** Rien ne bat un appel qu'on ne fait pas.
2. **Des outils en parallèle**, quand l'un n'a pas besoin de l'autre.
3. **Moins à écrire** : une réponse courte arrive plus vite.
4. **Un début en cache** : moins de texte à relire.
5. **Un modèle plus petit** pour les étapes faciles.
6. **Moins de réflexion** quand la question est simple.

## Paraître plus rapide

- **Afficher au fur et à mesure** : le premier mot en une demi-seconde change tout.
- **Dire ce qui se passe** : « Je regarde l'agenda… » vaut mieux qu'une roue qui tourne.
- **Ne pas faire attendre** : si c'est long, « je m'en occupe, je vous écris dans dix minutes », et un [[long-tasks|travail en arrière-plan]].

## Les lents comptent

La moyenne ment. Avec une médiane de 3 secondes et un p95 de 25 secondes, une personne sur vingt attend une éternité, et c'est elle qui écrit l'avis. Fixe un délai maximal à chaque appel et à chaque outil, et prévois quoi répondre quand il est dépassé.

!trap Un nouvel essai automatique double l'attente. Avec trois essais de 30 secondes, ta limite réelle est de 90 secondes. Donne un délai à la **demande entière**, pas seulement à chaque appel.

## Un budget de secondes
Décide du temps total, puis partage-le comme de l'argent :

| Étape | Budget |
|---|---|
| Réseau et file d'attente | 0,3 s |
| Recherche | 0,4 s |
| Premier mot du modèle | 0,8 s |
| Suite de la réponse | 3 s |

Chaque étape a maintenant un propriétaire et une limite. Quand le total dérape, tu sais laquelle a débordé, au lieu de discuter.

Mesure deux choses pour le modèle : le temps avant le **premier** mot, qui dépend surtout de ce que tu lui fais lire, et la vitesse des suivants, qui dépend de la longueur de la réponse. Les remèdes sont différents : raccourcir l'entrée ou mettre en cache d'un côté, écrire moins de l'autre.

!try L'agent met 12 secondes : 4 étapes de 3 secondes, l'une après l'autre. Propose trois pistes, avec leur gain.

!answer Deux des quatre étapes sont des lectures indépendantes : en parallèle, on gagne 3 s. La première étape choisit toujours le même outil : le faire directement en code, 3 s de moins. Il reste 6 s, avec le texte affiché au fur et à mesure : la personne lit dès la quatrième seconde. Changer de modèle n'était même pas nécessaire.

@links
- [Réduire la latence, doc Claude](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency)
- [Optimiser la latence, doc OpenAI](https://developers.openai.com/api/docs/guides/latency-optimization)
- [Server-sent events, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events) : pour afficher les premiers mots sans attendre la fin.

? L'agent est lent. Que fais-tu en premier ?
- Je prends un modèle plus rapide | Et si c'était l'agenda ?
+ Je regarde dans les traces où part le temps | On optimise ce qui est lent, pas ce qu'on soupçonne.
- J'ajoute un message d'attente | Utile, mais après.

? À quoi sert d'afficher la réponse mot à mot ?
- À finir plus tôt | Le dernier mot arrive au même moment.
- À dépenser moins | Le prix est le même.
+ À faire patienter moins longtemps avant le premier mot | La personne voit que ça avance.

? Médiane à 3 secondes, p95 à 25 secondes. Qu'est-ce que ça veut dire ?
+ Une demande sur vingt prend au moins 25 secondes | La médiane cache les pires cas : va lire ces traces-là.
- Le service est rapide | Pour la moitié des gens, oui.
- La moyenne est de 14 secondes | On ne peut pas la déduire de ces deux chiffres.

# routing-and-gateways
title: Le bon modèle, par la bonne porte
short: Envoie les questions simples à un petit modèle, garde un plan de secours, et fais passer tous les appels par un seul endroit.

« Bonjour » n'a pas besoin du modèle le plus cher du monde. Et le jour où ton fournisseur tombe en panne, tu n'as pas envie de modifier quarante fichiers. Deux idées règlent ça : le routage et la passerelle.

## Router

- **Par tâche** : trier avec un petit modèle, rédiger avec un moyen, décider avec un grand. C'est le plus simple et le plus fiable, car c'est ton code qui choisit.
- **Par difficulté** : un petit classeur lit la question et choisit. Il se trompe parfois, donc mesure-le.
- **En cascade** : on essaie le moins cher, on **contrôle** la réponse, et on monte d'un cran si elle ne passe pas.

@code fallback.py

```out
('Until 1 pm.', ['small: refused by the check', 'large: no answer', 'other provider: ok'])
```

Le petit a répondu « maybe », refusé. Le grand était en panne. L'autre fournisseur a sauvé la mise. Et si tous échouent, la fonction répond honnêtement.

La cascade ne vaut que par son contrôle. Sans moyen de juger la réponse, tu gardes les mauvaises réponses du modèle le moins cher.

## La passerelle

Une **passerelle** (*LLM gateway*, *AI gateway*) est une porte unique entre tes programmes et tous les modèles.

| Ce qu'elle apporte | Pourquoi |
|---|---|
| Une seule façon d'appeler | On change de modèle dans un réglage |
| Les clés à un seul endroit | Aucune clé dans les applications |
| Des budgets par équipe | On sait qui dépense quoi |
| Nouveaux essais et secours | Une panne ne se voit pas |
| Les traces | Tout passe par là, donc tout est noté |

- **LiteLLM** : libre, à installer chez toi. Une bibliothèque Python ou un serveur.
- **OpenRouter** : un service en ligne, un compte pour des centaines de modèles. Très pratique pour comparer.
- Les grands clouds et des entreprises comme Cloudflare ou Kong ont la leur.

!trap Un modèle de secours n'est pas un jumeau. Un prompt réglé pour l'un peut rater avec l'autre, et le cache repart de zéro. Passe tes évaluations sur le secours **avant** d'en avoir besoin.

Et note bien : la passerelle voit tout passer, clés et données comprises. Choisis-la et protège-la comme une banque.

## Régler l'aiguillage
Un aiguillage se trompe dans deux sens. Une question facile envoyée au gros modèle coûte quelques centimes. Une question **difficile** envoyée au petit donne une mauvaise réponse. Les deux erreurs n'ont pas le même prix : en cas de doute, monte.

Pour le régler, prends 200 vraies demandes et passe-les **toutes** aux deux modèles. Tu sais alors lesquelles le petit réussit. Compare trois lignes : tout au petit, tout au gros, avec aiguillage. Si l'aiguillage n'est pas nettement mieux que l'une des deux, supprime-le : c'est une pièce de moins à entretenir.

Autre méthode : la **cascade**. Le petit répond, un contrôle vérifie, et on ne monte que si ça échoue. Très bien quand le contrôle est sûr, comme un test ou un schéma.

!try Le petit modèle réussit 80 % des demandes pour 1 centime. Le gros, 97 % pour 10 centimes. Combien coûte la cascade, avec un contrôle parfait ?

!answer Tout le monde paie 1 centime, et 20 % paient 10 de plus : 1 + 0,2 × 10 = **3 centimes** en moyenne, trois fois moins que le gros. La réussite approche celle du gros. Le prix caché : ces 20 % attendent deux réponses. Et un contrôle qui laisse passer la moitié des erreurs ferait tomber tout l'intérêt.

@links
- [LiteLLM](https://docs.litellm.ai), [OpenRouter](https://openrouter.ai/docs)
- [FrugalGPT](https://arxiv.org/abs/2305.05176) : l'article qui a lancé l'idée des cascades.

? Un petit modèle d'abord, un gros si besoin : quand cette cascade marche-t-elle ?
+ Quand on sait contrôler la réponse du petit modèle | Sinon, ses erreurs passent sans qu'on le voie.
- Toujours, puisque le petit est moins cher | Pas s'il échoue souvent : tu paies deux appels.
- Quand les deux modèles viennent du même fournisseur | Ce n'est pas la question.

? À quoi sert une passerelle entre ton code et les modèles ?
- À rendre le modèle plus intelligent | Il reste le même.
+ À faire passer tous les appels par un endroit qui gère clés, budgets et secours | On change un réglage au lieu de quarante fichiers.
- À éviter de payer les fournisseurs | Malheureusement non.

? Ton modèle de secours n'a jamais été testé. Quel est le risque ?
- Aucun, il est aussi bon | Peut-être, mais pas avec ton prompt.
- Il sera trop cher | Possible, mais ce n'est pas le plus gênant.
+ Le jour de la panne, tu remplaces un silence par des erreurs | Teste-le avant, avec les mêmes cas.

# agent-api
title: Mettre ton agent derrière une API
short: Le site, l'application et le téléphone parleront tous à ton agent par une adresse web. Voici une petite API qui tient debout, et les pièges qu'on y trouve.

Ton agent marche dans un terminal. L'équipe du site demande : « On l'appelle comment ? » Il faut une **API** : une adresse, une forme de demande, une forme de réponse. Tu sais peut-être déjà en faire. Avec un agent, trois choses changent : c'est **long**, ça **coûte**, et ça **raconte** ce qui se passe en chemin.

## Répondre tout de suite, travailler ensuite

```flow
person: POST /tasks -- la demande
code: 202 -- « c'est noté, voici le numéro »
data: La file
model: Un worker -- fait tourner l'agent
person: GET /tasks/numéro/events -- les étapes, en direct
```

Le code **202** veut dire « accepté, pas encore fait ». Si le navigateur se ferme, le travail continue, et on retrouve les étapes plus tard avec le numéro.

@code agent_api.py | async def worker | @asynccontextmanager

@code agent_api.py | class Ask

```out
event: step
data: "reads the guide"

event: step
data: "checks the price"

event: done
data: "ok"
```

Ça tient en soixante lignes avec **FastAPI**, le framework Python le plus cité dans ce métier. Quatre détails y sont volontaires :

- `max_length=4000` : personne ne t'enverra un roman à tes frais ;
- `timeout(60)` : une demande ne bloque pas un worker toute la nuit ;
- `idempotency-key` : la même demande envoyée deux fois donne le même numéro ;
- quatre workers, donc quatre agents à la fois, pas quatre cents.

En production, la liste et la file sortent de la mémoire du programme : une base pour l'état, et Redis, SQS ou Pub/Sub pour la file.

## Trois façons de raconter

| Façon | Quand |
|---|---|
| **SSE** (*server-sent events*) | Afficher au fil de l'eau. Simple, dans un seul sens |
| **WebSocket** | Les deux parlent en même temps : la voix, un travail à plusieurs |
| **Webhook** | Prévenir un autre programme quand c'est fini |

Pour un webhook, signe tes messages et accepte qu'ils arrivent deux fois, ou dans le désordre.

## Attendre sans bloquer

Un agent passe son temps à attendre. En Python, `async` permet à un même programme d'attendre cent réponses à la fois. Une seule condition : ne jamais y glisser un appel qui bloque, comme `requests.get` ou un gros calcul. Il fige *tout le monde*, et rien ne te l'indique, sauf les plaintes.

!trap En écrivant cette page, on a demandé un numéro qui n'existe pas. L'API a répondu 200, puis s'est arrêtée net. Une fois le premier octet parti, il est trop tard pour dire 404. Vérifie tout **avant** d'ouvrir le flux : c'est le rôle de `Depends(find)`.

## Penser à la déconnexion
Le téléphone entre dans un tunnel au milieu de la réponse. Que se passe-t-il ? Trois mauvaises réponses courantes : tout est perdu ; tout recommence et l'action est faite deux fois ; l'agent continue dans le vide et personne ne voit le résultat.

La bonne : le travail appartient au **serveur**, pas à la connexion. Chaque événement a un numéro et s'écrit en base. Quand le téléphone revient, il dit « j'en étais au 41 », et reçoit la suite. Le protocole SSE prévoit exactement ça, avec l'en-tête `Last-Event-ID`.

Même chose pour le bouton « stop » : c'est une vraie demande envoyée au serveur, pas juste une fenêtre fermée. L'agent la regarde entre deux étapes et s'arrête proprement.

!try L'utilisateur double-clique sur « Envoyer ». Comment éviter deux agents ?

!answer Désactiver le bouton aide, mais ne suffit pas : le réseau aussi peut répéter une demande. Le navigateur crée un identifiant unique **avant** d'envoyer, et l'ajoute à la demande. Le serveur a une contrainte d'unicité dessus : la seconde demande reçoit le numéro du travail déjà lancé, au lieu d'en créer un autre. Les deux clics suivent alors le même agent.

@links
- [FastAPI](https://fastapi.tiangolo.com/fr/) : le tutoriel, en français, est excellent.
- [Le flux SSE dans FastAPI](https://fastapi.tiangolo.com/tutorial/server-sent-events/)
- [asyncio](https://docs.python.org/fr/3/library/asyncio.html) : l'attente en Python.
- [Standard Webhooks](https://www.standardwebhooks.com) : signer et vérifier un webhook.

? Une demande prend trois minutes. Que répond ton API tout de suite ?
- Rien, elle garde la connexion ouverte | Le navigateur ou un relais la coupera.
- 200, avec une réponse vide | On croirait que c'est fini.
+ 202, avec un numéro pour suivre | Le travail continue, même si la page se ferme.

? Une fonction `async` contient un `requests.get` de dix secondes. Que se passe-t-il ?
+ Tout le programme attend, pour tout le monde | Il faut un appel asynchrone, ou un autre fil.
- Rien, `async` s'en occupe | `async` n'aide que si l'appel sait rendre la main.
- Seule cette demande attend | C'est ce qu'on espérait, justement.

? Pourquoi demander une clé d'idempotence au client ?
- Pour savoir qui il est | C'est le rôle de la connexion.
+ Pour qu'un double envoi ne lance pas deux agents | Réseau coupé, double clic : ça arrive tous les jours.
- Pour chiffrer la demande | C'est le rôle de HTTPS.

# deployment
title: Mettre en ligne
short: Une simple fonction, un serveur, une file d'attente ou un service tout prêt : le choix dépend surtout de la durée d'une demande.

Sur ton ordinateur, tout marche. En ligne, la fonction s'arrête au bout de trente secondes, deux messages arrivent en même temps, et le redémarrage de midi coupe une conversation en deux. Déployer un agent, c'est surtout gérer **la durée** et **l'état**.

## Quatre formes

| Forme | Bien pour | Attention |
|---|---|---|
| Une fonction *serverless* | Des réponses courtes, un trafic irrégulier | Une durée maximale |
| Un serveur web | Une conversation affichée au fil de l'eau | Des connexions longues |
| Une file d'attente et des *workers* | Les travaux de plusieurs minutes | Prévenir quand c'est fini |
| Une plateforme d'agents gérée | Aller vite : état, bac à sable, traces compris | Le prix et la dépendance |

En cas de doute : un serveur web pour parler, une file pour travailler. Le code des deux est dans [[agent-api|la leçon d'avant]].

```flow
person: Une demande
code: Le serveur -- répond « c'est noté »
data: La file
model: Un worker -- fait tourner l'agent, note chaque étape
person: Un message quand c'est fini
```

## Rien dans la mémoire du serveur

L'état de la conversation vit dans une **base**, pas dans une variable. Ainsi, n'importe quelle copie du serveur peut continuer, et un redémarrage ne perd rien. C'est la même idée que [[resume-and-replay|reprendre après une panne]].

Et si Nora envoie deux messages coup sur coup ? Décide : faire attendre le second, l'ajouter au tour en cours, ou recommencer. Mais ne laisse jamais deux agents répondre en même temps dans la même conversation.

## La liste avant d'ouvrir

- Un délai et un plafond de dépense par demande.
- Une limite par personne.
- Les clés dans un gestionnaire de secrets, pas dans le code.
- Des traces, une alerte, et quelqu'un qui la reçoit.
- Les évaluations lancées avant chaque mise en ligne.
- Une réponse correcte quand le modèle est en panne.
- **Un bouton d'arrêt**, testé.
- Un moyen simple de joindre une personne.

## Un modèle chez soi ?

[[run-an-open-model|Faire tourner un modèle ouvert]] sur ses propres machines, avec vLLM par exemple, a du sens pour des données qui ne doivent pas sortir ou un très gros volume régulier. Sinon, une API revient presque toujours moins cher, une fois comptés les cartes graphiques qui attendent et le temps de l'équipe.

!job Sache raconter un déploiement en entier, même petit : l'adresse, le trafic, le prix par jour, la dernière panne et ce que tu as changé après. C'est ce qui distingue « j'ai suivi un tutoriel » de « je l'ai fait tourner ».

## Mourir proprement
Un serveur est redémarré tout le temps : mise à jour, panne, économie. Si un agent travaille à ce moment-là, son étape est perdue.

Le système prévient d'abord, avec un signal, et laisse un délai, souvent 30 secondes. Ton programme doit alors : ne plus prendre de nouveau travail, finir l'étape en cours ou la rendre à la file, écrire où il en est, puis s'éteindre. Ça s'appelle un **arrêt propre**.

Ajoute deux adresses de contrôle. « Suis-je vivant ? » sert à redémarrer un programme bloqué. « Suis-je prêt ? » sert à ne pas lui envoyer de clients tant qu'il charge. Ne mets pas le fournisseur du modèle dans la première : s'il tombe, tous tes serveurs redémarreraient en boucle, pour rien.

!try Tu mets à jour pendant qu'un agent attend la validation d'une personne depuis deux jours. Que devient-il ?

!answer Rien ne doit tourner pendant qu'il attend : son état est en base, avec la version du programme qui l'a créé. Quand la réponse arrive, un serveur neuf reprend. Le piège est le **format** : si la nouvelle version lit l'état autrement, l'ancien est illisible. Garde la lecture de l'ancienne forme quelque temps, et teste une reprise d'une version à l'autre.

@links
- [12-Factor Agents](https://github.com/humanlayer/12-factor-agents) : des principes pour des agents fiables en production.
- [vLLM](https://docs.vllm.ai) : servir un modèle ouvert.
- [Managed Agents, chez Claude](https://platform.claude.com/docs/en/managed-agents/overview) : un exemple de plateforme gérée.

? Une demande prend huit minutes. Quelle forme choisis-tu ?
- Une fonction serverless classique | Elle sera souvent coupée avant la fin.
+ Une file d'attente et un worker | La personne est prévenue quand c'est prêt.
- Une page qui charge pendant huit minutes | Personne n'attendra.

? Où vit l'état d'une conversation ?
+ Dans une base de données | Le serveur peut redémarrer, ou être copié dix fois.
- Dans une variable du serveur | Elle disparaît au premier redémarrage.
- Dans le modèle | Il n'en garde rien.

? Quand héberger soi-même un modèle ouvert ?
- Toujours, c'est gratuit | Les cartes graphiques et le temps de l'équipe ne le sont pas.
- Jamais | Il y a de vraies raisons de le faire.
+ Quand les données ne peuvent pas sortir, ou que le volume est énorme et régulier | Dans les autres cas, une API revient souvent moins cher.

# containers-and-ci
title: Conteneurs et CI/CD
short: Une boîte qui tourne pareil partout, et une chaîne qui vérifie tout avant de livrer. Deux annonces sur trois le demandent, et ça s'apprend en un week-end.

« Ça marche chez moi. » Chez Karim, Python est en 3.14. Sur le serveur, en 3.11. L'agent démarre, puis plante au premier outil. Un conteneur règle ce problème pour toujours. La CI/CD règle le suivant : quelqu'un a livré sans lancer les tests.

## La boîte : Docker

Une **image** contient ton programme et tout ce qu'il lui faut. Un **conteneur** est une image en marche. La recette s'appelle un `Dockerfile` :

```text
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["uvicorn", "agent_api:app", "--host", "0.0.0.0", "--port", "8000"]
```

Deux lignes à remarquer. `requirements.txt` est copié *avant* le code, pour ne pas tout réinstaller quand une ligne change. Et `USER 1000` : le programme n'est pas administrateur de sa boîte. Pas de clé dans l'image, jamais : on les donne au démarrage.

## Beaucoup de boîtes : Kubernetes

Avec une ou deux machines, tu n'en as pas besoin. Avec cinquante conteneurs, quelqu'un doit les relancer quand ils tombent, en ajouter le midi et les mettre à jour sans coupure. C'est le travail de **Kubernetes**. Cinq mots suffisent pour suivre une conversation :

| Mot | Ce que c'est |
|---|---|
| **Pod** | Un ou quelques conteneurs qui vivent ensemble |
| **Deployment** | « Je veux toujours quatre pods de cette version » |
| **Service** | Une adresse fixe devant des pods qui changent |
| **Secret** | Les clés, données au pod au démarrage |
| **Probe** | La question « tu es prêt ? », posée toutes les quelques secondes |

Pour un agent, une chose est spéciale : une mise à jour arrête les anciens pods au bout de trente secondes par défaut. Une tâche de huit minutes est coupée. Allonge ce délai, ou rends l'agent capable de [[resume-and-replay|reprendre]].

## La chaîne : CI/CD

La **CI** vérifie chaque changement. La **CD** livre ce qui est passé. Pour un agent, on ajoute une étape que les autres n'ont pas :

```yaml
name: checks
on: pull_request
jobs:
  checks:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.14"
      - run: pip install -r requirements.txt
      - run: pytest                       # les outils, sans modèle
      - run: python evals.py --min 0.85   # le comportement, avec le vrai modèle
        env:
          API_KEY: ${{ secrets.API_KEY }}
```

Vingt cas rapides à chaque changement, le jeu complet la nuit. Et comme le modèle varie, ne bloque pas pour un cas raté : bloque si le taux baisse *vraiment*, ou si un cas **grave** échoue une seule fois.

## L'infrastructure dans un fichier

Serveurs, base, droits : si tu les crées à la souris, personne ne sait les refaire. Avec **Terraform**, ils sont décrits dans des fichiers, relus comme du code. Tu n'as pas à être expert : sache lire un fichier, lancer `plan` avant `apply`, et comprendre ce qui va être détruit.

!trap Une pull request venue d'un inconnu peut contenir un test qui affiche tes clés. GitHub ne donne pas les secrets aux copies extérieures d'un dépôt, sauf si tu l'y forces. Ne l'y force pas.

## Une image petite et reproductible
Ta première image fera 1,5 Go et prendra cinq minutes à chaque changement. Trois idées suffisent :

- **l'ordre des lignes** : copie d'abord la liste des bibliothèques, installe, puis copie ton code. Docker garde les étapes inchangées, donc un changement de code ne réinstalle rien ;
- **deux étages** : un pour construire, un pour tourner, qui ne garde que le résultat ;
- **un `.dockerignore`** : sans lui, tes fichiers `.env` et ton historique Git partent dans l'image.

Et ne lance pas le programme en `root` : une ligne `USER app` suffit.

Garde le même objet du test à la production. On ne reconstruit pas pour la production, on **promeut** l'image qui a été testée.

!try Les évaluations prennent 40 minutes et coûtent 6 €. Faut-il les lancer à chaque commit ?

!answer Non, en étages. À chaque commit : les tests sans modèle, moins de deux minutes, gratuits. Sur chaque pull request qui touche un prompt, un outil ou le modèle : vingt cas importants. Chaque nuit et avant une mise en ligne : tout. Un contrôle trop lent finit toujours par être contourné, alors garde le premier étage très rapide.

@links
- [Docker, pour commencer](https://docs.docker.com/get-started/) : une après-midi suffit.
- [Kubernetes, les bases](https://kubernetes.io/fr/docs/tutorials/kubernetes-basics/) : en français, avec un petit cluster chez soi.
- [GitHub Actions](https://docs.github.com/fr/actions) : la CI la plus courante, gratuite pour un dépôt public.
- [Terraform](https://developer.hashicorp.com/terraform/intro) : décrire son infrastructure.

? Pourquoi copier `requirements.txt` avant le reste du code ?
- Python l'exige | Il ne regarde pas l'ordre du Dockerfile.
- C'est plus sûr | Ça n'a rien à voir avec la sécurité.
+ Pour ne pas réinstaller les bibliothèques à chaque changement de code | Docker réutilise les étapes qui n'ont pas bougé.

? Dans la CI, un cas d'évaluation sur soixante échoue. On bloque ?
+ Ça dépend : oui s'il est grave, sinon on regarde si le taux baisse | Le modèle varie, et tout n'a pas la même importance.
- Toujours | Tu bloquerais une livraison sur deux, pour rien.
- Jamais | Alors à quoi sert l'étape ?

? Ton équipe a une API et dix utilisateurs. Kubernetes ?
- Oui, toutes les annonces en parlent | Ce n'est pas une raison pour en faire tourner un.
+ Non, un conteneur sur un service géré suffit | Tu y viendras quand il y aura beaucoup de boîtes à surveiller.
- Oui, sinon ce n'est pas de la production | Beaucoup de vrais produits s'en passent.

# cloud-platforms
title: AWS, Azure, Google : les plateformes d'agents
short: Trois grands clouds proposent la même chose sous des noms différents : des modèles, un endroit où faire tourner l'agent, une mémoire, une identité, des traces.

Quinze annonces sur dix-huit demandent un cloud. Rarement les trois : celui de l'entreprise. Tu choisis donc peu. Mais si tu comprends **les briques**, tu passes de l'un à l'autre en changeant de vocabulaire.

## La même boîte, trois étiquettes

| La brique | AWS | Azure | Google Cloud |
|---|---|---|---|
| Des modèles de plusieurs éditeurs | Bedrock | Foundry | Plateforme Gemini (avant : Vertex AI) |
| Faire tourner l'agent | AgentCore Runtime | Hosted agents | Agent Runtime |
| Outils et MCP | AgentCore Gateway | Toolbox | Agent Gateway |
| Mémoire | AgentCore Memory | État de session, mémoire | Memory Bank |
| Identité de l'agent | AgentCore Identity | Entra Agent ID | Agent Identity |
| Framework maison | Strands | Agent Framework | ADK |

Les trois acceptent aussi LangGraph et ton propre code. Les noms changent souvent : retiens la colonne de gauche.

## Pourquoi une entreprise passe par là

- **Le contrat est déjà signé.** Les achats, la sécurité et les juristes ont validé ce fournisseur. Un nouveau, c'est six mois.
- **Les données restent dans la région choisie**, sur un réseau privé.
- **Les droits existent déjà** : l'agent reçoit une identité dans le même annuaire que les employés.
- **Une seule facture.**

Le prix à payer : certains modèles ou certaines fonctions y arrivent plus tard que chez l'éditeur, et plus tu utilises de briques maison, plus il est dur de partir.

## Géré, ou fait soi-même ?

```flow
model: Géré -- tu décris l'agent, la plateforme fait tourner la boucle
code: Hébergé -- ta boucle, ton framework, leurs serveurs
tool: À toi -- un conteneur, une base, une file
```

Va vers le haut pour livrer vite, vers le bas pour tout contrôler. Un bon compromis : ta boucle et tes outils dans **un conteneur normal**, et la plateforme pour ce qui est pénible, comme l'identité, l'isolation et les traces. Le jour où tu pars, ton agent vient avec toi.

## Apprendre sans se ruiner

Les trois offrent des crédits ou un palier gratuit pour débuter, mais demandent souvent une carte bancaire. Avant de lancer quoi que ce soit :

1. **Une alerte de budget** à cinq euros. En premier.
2. Un projet à part, que tu peux supprimer d'un coup.
3. Jamais de clé d'administrateur dans ton code.
4. Éteins le soir ce que tu as allumé le matin.

Et si tu ne veux pas de carte : tout ce cours marche sur ton ordinateur, et Docker chez toi montre déjà l'essentiel.

!job « Vous connaissez Azure ? » « J'ai déployé sur AWS : un conteneur, une file, une identité avec peu de droits, des traces. Sur Azure, je chercherais les mêmes briques. » C'est une réponse d'ingénieur. Une certification peut aider à passer le premier tri, surtout chez les cabinets de conseil. Elle ne remplace pas un projet.

## Lire une page de prix
Le prix du modèle est affiché en grand. La facture vient souvent d'ailleurs :

- ce qui tourne **même sans client** : une base vectorielle, une machine réservée ;
- les **journaux** : garder chaque trace complète coûte parfois plus que les appels ;
- les données qui **sortent** du nuage, ou changent de région ;
- les environnements de test oubliés.

Le premier jour, fais trois choses : une alerte de budget, une étiquette par projet sur chaque ressource, et une date de fin pour ce qui est temporaire. Attention, chez beaucoup de fournisseurs, une alerte **prévient** mais ne coupe rien.

!try Ta démo ne reçoit que dix visites par jour. Tu as un serveur allumé en permanence et une base vectorielle gérée. Que changes-tu ?

!answer Un service qui descend à zéro quand personne ne vient, en acceptant quelques secondes au réveil. Et une petite base PostgreSQL, ou même un fichier, à la place de la base vectorielle : avec quelques milliers de morceaux, la recherche exacte suffit. La facture passe de dizaines d'euros à presque rien. Garde la grosse architecture pour le jour où tu as du monde, et explique ce choix dans ton README.

@links
- [Bedrock AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html) : chez AWS.
- [Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/overview) : chez Microsoft.
- [La plateforme Gemini](https://docs.cloud.google.com/gemini/platform/overview) : chez Google.
- [Cloudflare Agents](https://developers.cloudflare.com/agents/) et [Modal](https://modal.com/docs) : deux chemins plus légers.

? Une annonce demande Azure, tu connais AWS. Que dis-tu ?
- Que tu connais Azure | Ça se vérifie en deux questions.
+ Tu décris les briques que tu as utilisées, et leur équivalent | Le vocabulaire change, le montage reste.
- Que ce n'est pas pour toi | Les bases se transportent très bien.

? Comment garder la possibilité de changer de cloud ?
- Utiliser les trois à la fois | Trois fois plus de travail tous les jours.
+ Garder sa boucle et ses outils dans un conteneur ordinaire | Seules les briques autour changent.
- Écrire tout avec le framework maison | C'est justement ce qui retient.

? Que fais-tu en premier sur un nouveau compte cloud ?
+ Une alerte de budget | Une machine oubliée tourne aussi le week-end.
- Le plus gros modèle disponible | Commence petit, et mesure.
- Une clé d'administrateur pour aller vite | C'est la fuite qui coûte le plus cher.

# versions-and-releases
title: Changer sans tout casser
short: Un prompt est du code : une version, un test, une mise en ligne progressive, et un moyen de revenir en arrière.

Vendredi, 17 h. Quelqu'un « améliore juste une phrase » du prompt, directement en ligne. Samedi, l'agent répond en anglais à tout le monde. Quelle était la phrase d'avant ? Personne ne l'a notée.

## Ce qui a une version

La version d'un agent, ce n'est pas que son code. C'est **tout ce qui change son comportement** :

- le prompt et les exemples ;
- le modèle, avec son identifiant daté quand il existe ;
- la description des outils ;
- les réglages : réflexion, limites, température ;
- les documents et les skills.

Donne un seul numéro à l'ensemble, et écris-le dans chaque trace. « Ça va moins bien depuis hier » devient alors « depuis la version 41 ».

## Où ranger les prompts ?

- **Dans Git, à côté du code** : relu, testé, facile à annuler. Le bon choix par défaut.
- **Dans un registre de prompts** (Langfuse, LangSmith…) : utile quand des personnes qui ne codent pas doivent les modifier. Garde alors les mêmes contrôles : une version, un test, un accord.

## La mise en ligne

```flow
code: Les évaluations -- mieux, ou au moins pareil
code: Dans l'ombre -- la nouvelle version tourne sans répondre
person: 5 % des gens -- on compare
person: Tout le monde -- et on garde l'ancienne sous la main
```

Dans l'ombre (*shadow*), la nouvelle version reçoit les vraies questions mais ses réponses vont seulement dans les traces. Ses outils ne doivent **rien** modifier : simule-les.

Pour les 5 %, la même personne doit toujours tomber sur la même version. Sinon, elle verra l'agent changer de caractère d'un jour à l'autre. Un petit calcul suffit, sans rien enregistrer. Ici, avec dix mille personnes :

@code rollout.py | def version | if __name__

```out
on the new version at 5%: 482
still on it at 25%: True
wait
give it to more people
go back
```

Trois mots que tu entendras :

- **Canari** (*canary*) : ce petit groupe qui essaie en premier.
- **Drapeau** (*feature flag*) : l'interrupteur qui choisit la version, sans rien redéployer.
- **Test A/B** : les deux versions sont acceptables, et on cherche la meilleure. Pour un petit écart, il faut souvent des milliers de personnes.

Revenir en arrière doit prendre une minute et un seul geste. Essaie-le un jour calme.

## Quand le modèle change

Les fournisseurs retirent les anciens modèles, avec une date. Abonne-toi aux annonces. Un modèle plus récent n'est pas forcément meilleur *avec ton prompt*, qui contient sans doute des béquilles pour l'ancien. Relance tes évaluations, enlève les béquilles, recommence. Avec un bon jeu de test, c'est une journée. Sans, c'est un mois d'inquiétude.

!trap Les conversations en cours. Si tu changes les outils pendant qu'un client discute, l'historique parle d'outils qui n'existent plus. Laisse finir les anciennes conversations avec l'ancienne version.

## Combien de monde pour un essai ?
Mettre la nouvelle version chez 5 % des gens est prudent, à condition de savoir **ce que tu attends**. Écris-le avant : « j'arrête si le passage à une personne dépasse 12 %, ou si le coût double ».

Puis compte. Si 100 personnes par jour l'essaient et que le problème touche une sur cent, tu en verras un par jour : un matin ne prouve rien. Pour les gros dégâts, quelques heures suffisent ; pour une petite baisse de qualité, il faut des jours.

Garde chaque personne dans la **même** version. Un client qui change de version au milieu de sa conversation voit un agent qui se contredit.

!try La nouvelle version est mieux notée, mais les gens posent plus de questions ensuite. Bonne ou mauvaise nouvelle ?

!answer Impossible à dire sans lire. Peut-être qu'ils ont confiance et demandent plus : très bien. Peut-être que la réponse est agréable, mais incomplète, et qu'ils doivent insister : mauvais. Lis trente conversations de chaque côté. Et choisis avant l'essai une mesure proche du vrai but : « problème réglé sans revenir dans les 24 heures ».

@links
- [Gérer ses prompts, doc Langfuse](https://langfuse.com/docs/prompt-management/overview)
- [Les modèles bientôt retirés, chez Claude](https://platform.claude.com/docs/en/about-claude/model-deprecations)
- [OpenFeature](https://openfeature.dev/docs/reference/intro/) : une façon commune de brancher des drapeaux, quel que soit l'outil.

? Que contient la version d'un agent ?
- Son code | Un prompt modifié change tout sans toucher au code.
+ Code, prompt, modèle, outils et réglages | Tout ce qui change son comportement.
- Le nom du modèle | C'est une pièce parmi d'autres.

? À quoi sert de faire tourner la nouvelle version « dans l'ombre » ?
- À économiser | On paie les deux, au contraire.
- À la cacher aux concurrents | Ce n'est pas le but.
+ À la voir face à de vraies questions, sans risque pour les clients | Ses réponses sont notées, jamais envoyées.

? Un nouveau modèle sort, mieux classé partout. Que fais-tu ?
+ Je lance mes évaluations, et j'essaie d'alléger le prompt | Les anciennes béquilles peuvent gêner le nouveau.
- Je bascule tout de suite | Il peut mal réagir à ton prompt actuel.
- Je ne change jamais ce qui marche | L'ancien sera retiré un jour, autant s'y préparer.

# incidents
title: Quand ça casse
short: Un seuil décidé à froid, une alerte qui réveille la bonne personne, un bouton d'arrêt, et un compte rendu sans coupable.

Samedi, 21 h 10. L'agent de réservation confirme des séjours dans un appartement qui n'est plus à louer. Aucune erreur technique, tout est vert. On l'apprend à 23 h, par une famille devant une porte fermée. Combien d'autres ? Comment on l'arrête ? Qui les rappelle ?

## Décider à froid ce qui est grave

| Mot | En clair | Exemple |
|---|---|---|
| **SLI** | Ce qu'on mesure | La part des demandes résolues sans aide |
| **SLO** | Ce qu'on vise | 80 % sur la semaine |
| **SLA** | Ce qu'on promet par contrat | « Une réponse en moins de 24 h, sinon remboursé » |
| **Budget d'erreur** | Ce qu'on accepte de rater | Les 20 % qui restent |

Le budget d'erreur évite bien des disputes. Il en reste ? On livre des nouveautés. Il est épuisé ? On répare d'abord.

Mais une moyenne ne suffit pas pour un agent. Ajoute une courte liste de **jamais** : jamais une donnée d'un autre client, jamais un remboursement sans accord, jamais un conseil médical. Un seul cas, et c'est une alerte.

## Les pannes propres aux agents

- **Le fournisseur ralentit ou tombe** : un autre modèle prend le relais, testé d'avance. C'est le [[routing-and-gateways|rôle de la passerelle]].
- **Un outil change ses réponses** : l'agent n'a pas d'erreur, il comprend autre chose.
- **La boucle s'emballe** : le coût par heure grimpe avant tout le reste. C'est souvent ta meilleure alerte.
- **Il répond bien, mais faux** : aucune machine ne le voit. Il faut un échantillon relu et un bouton « ce n'est pas ça » pour les clients.

## Pendant

```flow
code: Arrêter les dégâts -- couper l'outil, ou l'agent, pas chercher la cause
person: Prévenir -- l'équipe, puis les gens touchés
data: Garder les traces -- avant qu'elles ne s'effacent
code: Revenir en arrière -- la version d'hier marchait
person: Réparer -- rappeler, rembourser, puis comprendre
```

L'ordre compte. La tentation est de commencer par comprendre, pendant que l'agent continue.

Prévois des arrêts de plusieurs tailles : couper **un outil** (il répond encore, il ne réserve plus), couper **les actions**, couper **tout** et afficher un numéro de téléphone. Écris la marche à suivre sur une page, un *runbook*, et essaie-la un mardi matin.

## Après

Un **compte rendu** dans la semaine : ce qui s'est passé, minute par minute, l'effet sur les gens, pourquoi personne ne l'a vu plus tôt, et deux ou trois actions avec un nom et une date. **Sans coupable.** « Karim a oublié » n'apprend rien. « Rien ne vérifiait que l'appartement était encore à louer » se répare.

Puis le plus important : la panne devient un [[test-data|cas de test]].

!job « Racontez-moi un incident. » Ils cherchent quelqu'un qui en a vécu un et qui en parle calmement. Pas d'incident ? Provoque-le : coupe ton modèle pendant que ton projet tourne, et note ce qui se passe.

## Le rapport, sur un exemple
> **Résumé.** Le 3 mars, de 14 h 05 à 15 h 20, l'agent a donné un mauvais code de porte à 11 voyageurs.
> **Ce qui s'est passé.** Une mise à jour du guide a mélangé deux logements. L'agent a lu le mauvais.
> **Comment on l'a su.** Un voyageur a appelé. Aucune alerte.
> **Pourquoi c'était possible.** Rien ne vérifie que le code correspond au logement de la réservation.
> **Ce qu'on change.** 1. Le code vient de la réservation, plus du guide (Sam, 5 mars). 2. Une alerte si un code est refusé deux fois (Lina, 8 mars). 3. Ce cas entre dans les évaluations (fait).

Pas de coupable, mais des noms sur les **actions**. Et la question la plus utile est « pourquoi ne l'avons-nous pas vu nous-mêmes ? ».

!try Pendant l'incident, tu trouves la cause et tu as une correction de dix lignes. Tu la mets en ligne tout de suite ?

!answer Non, d'abord arrête le dégât : reviens à la version d'avant, ou coupe la fonction, et préviens les onze voyageurs avec le bon code. Une correction écrite sous pression crée souvent le deuxième incident. Une fois les gens hors de danger, tu corriges au calme, avec un test qui échoue avant et passe après.

@links
- [Les objectifs de service, livre SRE de Google](https://sre.google/sre-book/service-level-objectives/) : gratuit en ligne.
- [Le compte rendu sans coupable](https://sre.google/sre-book/postmortem-culture/) : le même livre.
- [L'état de Claude](https://status.claude.com) et [d'OpenAI](https://status.openai.com) : abonne-toi à ceux que tu utilises.

? L'agent envoie de faux codes depuis dix minutes. Premier geste ?
- Lire les traces pour trouver la cause | Pendant ce temps, il continue.
- Corriger le prompt en direct | Un changement de plus, sans test, en pleine panne.
+ Couper l'outil qui envoie les codes | On arrête les dégâts, puis on cherche.

? Quelle phrase a sa place dans un compte rendu ?
- « Karim aurait dû vérifier » | Karim sera plus prudent, et la panne reviendra.
+ « Aucun contrôle ne comparait l'agent au planning » | Ça se répare, et ça protège tout le monde.
- « Ça ne se reproduira pas » | Une promesse n'est pas une action.

? Quel signal voit le plus vite une boucle qui s'emballe ?
+ Le coût par heure | Il grimpe tout de suite, sans aucune erreur.
- Le nombre d'erreurs 500 | Il n'y en a pas forcément une seule.
- Les avis des clients | Ils arrivent des heures plus tard.
