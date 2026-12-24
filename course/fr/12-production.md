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

@links
- [OpenTelemetry pour l'IA générative](https://github.com/open-telemetry/semantic-conventions-genai)
- [Langfuse](https://langfuse.com/docs), [Phoenix](https://arize.com/docs/phoenix), [LangSmith](https://docs.langchain.com/langsmith/home), [DeepEval](https://deepeval.com)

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

Compare avec ce que ça remplace. Une réponse à 8 centimes qui évite cinq minutes à Nadia est une très bonne affaire. La même réponse sur un site gratuit avec un million de visiteurs ne l'est pas. **L'économie du produit** fait partie du métier.

!job Sache faire ce calcul de tête, à voix haute : « 5 000 demandes par jour, 6 étapes, 5 000 tokens lus en moyenne par étape, donc 150 millions de tokens par jour… » On te le demandera dans les entretiens de conception.

@links
- [Le cache de prompt, doc Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [LiteLLM, les budgets](https://docs.litellm.ai/docs/proxy/users)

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

@links
- [Réduire la latence, doc Claude](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency)
- [Optimiser la latence, doc OpenAI](https://developers.openai.com/api/docs/guides/latency-optimization)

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

Revenir en arrière doit prendre une minute et un seul geste. Essaie-le un jour calme.

## Quand le modèle change

Les fournisseurs retirent les anciens modèles, avec une date. Abonne-toi aux annonces. Un modèle plus récent n'est pas forcément meilleur *avec ton prompt*, qui contient sans doute des béquilles pour l'ancien. Relance tes évaluations, enlève les béquilles, recommence. Avec un bon jeu de test, c'est une journée. Sans, c'est un mois d'inquiétude.

!trap Les conversations en cours. Si tu changes les outils pendant qu'un client discute, l'historique parle d'outils qui n'existent plus. Laisse finir les anciennes conversations avec l'ancienne version.

@links
- [Gérer ses prompts, doc Langfuse](https://langfuse.com/docs/prompt-management/overview)
- [Les modèles bientôt retirés, chez Claude](https://platform.claude.com/docs/en/about-claude/model-deprecations)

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

En cas de doute : un serveur web pour parler, une file pour travailler.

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

Faire tourner un modèle ouvert sur ses propres machines, avec vLLM par exemple, a du sens pour des données qui ne doivent pas sortir ou un très gros volume régulier. Sinon, une API revient presque toujours moins cher, une fois comptés les cartes graphiques qui attendent et le temps de l'équipe.

!job Sache raconter un déploiement en entier, même petit : l'adresse, le trafic, le prix par jour, la dernière panne et ce que tu as changé après. C'est ce qui distingue « j'ai suivi un tutoriel » de « je l'ai fait tourner ».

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
