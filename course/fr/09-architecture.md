# workflow-patterns
title: Les cinq schémas de workflow
short: Enchaîner, aiguiller, paralléliser, répartir, corriger. Avec ces cinq-là, beaucoup de produits n'ont pas besoin d'un agent.

Dans un workflow, c'est ton code qui choisit le chemin, et le modèle fait certaines étapes. C'est prévisible, facile à tester, et souvent suffisant. Cinq schémas reviennent partout.

## 1. Enchaîner

```flow
model: Écrire le plan
code: Contrôler -- assez court ?
model: Écrire le texte
model: Traduire
```

Le travail se découpe toujours de la même façon. Entre deux étapes, le code peut arrêter les dégâts.

## 2. Aiguiller

```flow
person: Un message
model: De quoi s'agit-il ?
code: Question -- guide | tool: Panne -- artisan | person: Argent -- Yasmine
```

Un petit appel classe, puis chacun part vers son traitement, avec ses propres consignes et parfois son propre modèle.

## 3. Paralléliser

Deux usages. **Découper** : chaque page d'un contrat est lue par un appel différent. **Voter** : la même question posée trois fois, et on garde la majorité. Voter aide quand les erreurs sont dues au hasard. Si le modèle se trompe toujours de la même façon, trois votes donnent trois fois la même erreur.

## 4. Un chef et des ouvriers

Un modèle regarde la demande, décide des sous-tâches, les confie à d'autres appels, puis rassemble. La différence avec le schéma 3 : ici, le découpage n'est pas connu d'avance.

## 5. Écrire, critiquer, recommencer

```flow
model: Écrire
code: Juger -- une règle, ou un autre modèle
model: Corriger -- avec la critique
loop: Jusqu'à ce que ce soit bon, trois tours au maximum.
```

Ça marche quand on sait dire **ce qui ne va pas**. « 94 caractères, le maximum est 80 » fait progresser. « Peut mieux faire » ne sert à rien.

!job Leurs noms anglais, ceux des articles et des entretiens : *prompt chaining*, *routing*, *parallelization*, *orchestrator-workers*, *evaluator-optimizer*.

## Trois d'entre eux en code

@code patterns.py | def route | if __name__

Rien de magique : des fonctions Python qui en appellent d'autres. Et on peut les combiner : aiguiller d'abord, puis enchaîner.

!trap N'empile pas les schémas parce qu'ils sont élégants. Chaque étape ajoute du délai, un prix et une façon de rater. Ajoute-en une quand tes mesures montrent qu'elle rapporte.

## Placer des contrôles entre les étapes
Une chaîne de cinq étapes justes à 95 % n'est juste qu'à 77 %. Mais si un contrôle arrête l'erreur après la deuxième étape, elle ne coûte presque rien. Chaque jonction est donc une occasion de vérifier.

Le contrôle le moins cher vient en premier : du code (« le plan a entre 3 et 7 points », « chaque prix existe dans la base »). Puis, si besoin, un modèle qui répond à **une** question précise.

Quand un contrôle échoue, trois issues : refaire l'étape avec la raison de l'échec, une seule fois ; passer par un autre chemin ; donner à une personne. Jamais continuer en espérant.

!try Dessine l'enchaînement pour traduire une notice de 50 pages, avec les mêmes mots techniques partout.

!answer Extraire les termes techniques et fixer leur traduction, qu'une personne valide (15 minutes bien placées). Traduire les sections en **parallèle**, chacune avec ce lexique. Contrôler avec du code : tous les termes sont-ils respectés, les nombres sont-ils identiques, rien n'est-il vide ? Refaire seulement les sections en échec. Relire les jonctions. Aucun agent là-dedans : le chemin est connu d'avance.

@links
- [Construire des agents efficaces](https://www.anthropic.com/research/building-effective-agents) : la source de ces cinq noms.
- [Workflows et agents, doc LangGraph](https://docs.langchain.com/oss/python/langgraph/workflows-agents) : les mêmes schémas, en code.
- [12-factor agents](https://github.com/humanlayer/12-factor-agents) : pourquoi beaucoup de bons produits restent surtout du code.

? Tu poses trois fois la question et prends la majorité, mais l'erreur reste. Pourquoi ?
+ Le modèle se trompe toujours de la même façon | Le vote corrige le hasard, pas une incompréhension.
- Il faut voter dix fois | Dix fois la même erreur.
- Le vote ne marche jamais | Il marche quand les erreurs varient.

? Quelle critique fait progresser le texte au tour suivant ?
- « Ce n'est pas terrible. » | Le modèle ne sait pas quoi changer.
+ « Il manque le prix, et la phrase 2 dépasse 80 caractères. » | C'est précis, donc réparable.
- « 6 sur 10 » | Une note ne dit pas comment faire mieux.

? Un message peut être une question, une panne ou une histoire d'argent. Quel schéma choisis-tu ?
- Enchaîner | Les trois cas ne passent pas par les mêmes étapes.
+ Aiguiller | On classe d'abord, puis chacun suit son chemin.
- Voter | Utile pour être plus sûr du classement, pas pour traiter la suite.

# agent-patterns
title: Les façons de faire raisonner un agent
short: Avancer pas à pas, faire un plan d'abord, se relire. Trois styles, à choisir selon la tâche.

Tu cherches ton chemin dans une ville. Tu peux avancer en regardant les panneaux, ou tracer l'itinéraire avant de partir. Le premier s'adapte, le second évite les détours. Les agents ont le même choix.

## ReAct : un pas, un regard

Réfléchir, agir, observer, recommencer. C'est [[agent-loop|la boucle que tu as écrite]]. Souple et simple, elle convient à la majorité des cas. Son défaut : sur un long travail, l'agent perd de vue l'ensemble et tourne en rond.

## Planifier, puis exécuter

```flow
model: Planificateur -- écrit les étapes
model: Exécutant -- fait la première
code: Le plan est mis à jour -- étape cochée, ou plan revu
loop: Jusqu'à la dernière étape.
```

L'agent écrit d'abord la liste, puis la suit. On voit où il en est, on peut **valider le plan avant qu'il ne touche à rien**, et un petit modèle peut exécuter ce qu'un grand a prévu. Son défaut : un plan écrit trop tôt se trompe. Prévois toujours un moment pour le réviser.

## Se relire : l'autocritique

Après un essai, l'agent regarde ce qui a raté, écrit la leçon, et recommence avec elle. C'est l'idée de **Reflexion**. Elle est efficace quand la critique s'appuie sur du concret : un test, une erreur, un total. Sans rien de concret, le modèle se trouve généralement très bon.

## Et les autres noms

Tu croiseras *arbre de pensées* (explorer plusieurs pistes et garder la meilleure), *autocohérence* (plusieurs réponses, puis la majorité). Les [[reasoning-models|modèles qui réfléchissent]] font déjà une partie de tout ça en interne. Ne les ajoute que si tes tests y gagnent.

| Tâche | Bon point de départ |
|---|---|
| Répondre à un client avec quelques outils | ReAct |
| Migrer trente fichiers | Plan, puis exécution, avec une liste de tâches |
| Écrire du code testé | ReAct et un retour des tests |
| Un texte au ton délicat | Écrire, critiquer, réécrire |

!job Un simple outil « liste de tâches », que l'agent remplit et coche, donne souvent l'essentiel du bénéfice de la planification, sans changer d'architecture. Essaie ça avant tout le reste.

## Choisir en regardant l'échec
Commence par la boucle simple, puis laisse les traces décider :

| Ce que tu vois | Ce qui aide |
|---|---|
| Il part vite dans une mauvaise direction | Un plan d'abord |
| Il oublie des morceaux de la demande | Une liste à cocher |
| Il suit un plan devenu faux | Replanifier à chaque surprise |
| Le résultat est presque bon | Une relecture, avec des critères |
| Il tourne en rond | Des limites, pas un nouveau style |

Et mesure ce que ça coûte : une relecture double à peu près le prix. Elle vaut la peine si elle corrige plus d'erreurs qu'elle n'en crée, car un modèle à qui on demande « es-tu sûr ? » change parfois une bonne réponse.

!try Ton agent se relit et change sa réponse 30 fois sur 100. Est-ce bien ?

!answer Il faut croiser. Sur ces 30 : combien de faux devenus justes, combien de justes devenus faux ? 25 contre 5, on garde. 16 contre 14, on paie le double pour presque rien. Pour améliorer, donne à la relecture quelque chose de **nouveau** : le résultat d'un test, le texte source, une liste de critères. Se relire sans information de plus, c'est douter au hasard.

@links
- [ReAct](https://arxiv.org/abs/2210.03629), [Plan-and-Solve](https://arxiv.org/abs/2305.04091), [Reflexion](https://arxiv.org/abs/2303.11366) : les trois articles.

? Quel est le grand avantage d'un plan écrit avant d'agir ?
- Il est toujours juste | Il est souvent faux par endroits : on le révise.
+ Une personne peut le lire et le corriger avant que rien ne se passe | Et on sait à tout moment où en est l'agent.
- Il coûte moins cher | Pas forcément : il ajoute une étape.

? Quand l'autocritique marche-t-elle le mieux ?
+ Quand elle s'appuie sur un fait : un test, une erreur, un calcul | Sinon, le modèle se donne une bonne note.
- Quand on lui demande d'être sévère | Il devient sévère au hasard.
- Quand le texte est long | La longueur n'aide pas.

? L'agent se perd au bout de vingt étapes. Quel est le premier essai, le moins cher ?
- Passer à cinq agents | Beaucoup plus complexe, pour un problème peut-être simple.
- Changer de framework | Le problème n'est pas là.
+ Lui donner une liste de tâches à tenir à jour | Elle reste sous ses yeux et rappelle l'objectif.

# multi-agent
title: Plusieurs agents
short: Utile pour chercher dans plusieurs directions à la fois. Coûteux, et risqué quand tout le monde écrit au même endroit.

Un schéma avec six agents qui se parlent a de l'allure sur une diapositive. En production, c'est souvent six fois plus de pannes. Garde un seul agent aussi longtemps que possible, et divise pour une vraie raison.

## Les trois bonnes raisons

1. **Le contexte déborde.** Fouiller cent pages remplit la fenêtre. Un sous-agent les lit, et ne rapporte que dix lignes.
2. **Le travail est vraiment parallèle.** Dix entreprises à étudier, sans lien entre elles.
3. **Les droits diffèrent.** Celui qui lit des textes d'inconnus n'a pas accès aux paiements.

« Un agent chef de projet, un agent développeur, un agent testeur », pour imiter une entreprise, n'est pas une bonne raison.

## Le chef et ses ouvriers

```flow
person: Une grande question
model: Le chef -- découpe et confie
tool: Ouvrier 1 -- sa piste | tool: Ouvrier 2 -- sa piste | tool: Ouvrier 3 -- sa piste
model: Le chef -- rassemble et vérifie
```

Pour le chef, un ouvrier est un outil : une demande, un résultat. L'ouvrier travaille dans **sa propre fenêtre**, et ses cinquante étapes n'encombrent personne.

Tout se joue dans la consigne. « Renseigne-toi sur la concurrence » donnera trois fois le même travail. Une bonne consigne contient l'objectif, les limites (« seulement les prix, pas les avis »), les outils à utiliser, le format attendu et le moment de s'arrêter.

## Le prix

Anthropic a mesuré que ses agents consomment environ 4 fois plus de tokens qu'une conversation, et ses systèmes à plusieurs agents environ **15 fois** plus. Sur ses tests de recherche large, le résultat était nettement meilleur. Mais il faut que la question vaille ce prix.

## Lire à plusieurs, écrire à un seul

Des agents qui *cherchent* en parallèle ne se gênent pas. Des agents qui *écrivent* en parallèle prennent des décisions incompatibles sans le savoir : l'un choisit un style, l'autre l'inverse. La règle qui marche : plusieurs lecteurs, **un seul qui écrit**. Si plusieurs doivent écrire, donne à chacun son dossier ou sa branche.

!trap Quand un groupe d'agents échoue, trouver le coupable est difficile. Avant d'en ajouter un deuxième, assure-toi que tes [[traces|traces]] montrent qui a demandé quoi à qui.

## La fiche de mission
Quand un groupe d'agents déraille, la cause est souvent la consigne donnée par le chef : « renseigne-toi sur les hôtels ». Trois ouvriers font alors le même travail. Une bonne fiche tient en cinq lignes :

- **le but**, et à quoi servira la réponse ;
- **la frontière** : ce que les autres font déjà ;
- **les sources et les outils** permis ;
- **la forme** du retour : cinq lignes, avec les liens ;
- **quand s'arrêter** : « au plus dix recherches ; si tu ne trouves pas, dis-le ».

L'ouvrier ne voit pas la conversation. Tout ce qui compte doit être dans la fiche, y compris ce que le client a refusé.

!try Trois agents ont cherché chacun de leur côté. Deux disent « 120 € la nuit », un dit « 95 € ». Que fait le chef ?

!answer Pas un vote. Il regarde les sources : les deux premiers ont peut-être lu la même page. Il compare la date, le nombre de personnes, les taxes. Souvent, les deux chiffres sont justes pour deux questions différentes. S'il reste un doute, il lance une vérification précise, ou donne les deux avec l'explication. D'où l'intérêt de demander les liens dès le départ.

@links
- [Notre système de recherche à plusieurs agents](https://www.anthropic.com/research/multi-agent-research-system), par Anthropic
- [Pourquoi les systèmes multi-agents échouent](https://arxiv.org/abs/2503.13657) : une étude des pannes.
- [Don't Build Multi-Agents, Cognition](https://cognition.com/blog/dont-build-multi-agents) : l'avis contraire, à lire juste après le premier.

? Quelle est une bonne raison d'ajouter un deuxième agent ?
- Pour que ça ressemble à une équipe | Imiter un organigramme n'aide pas le modèle.
+ Pour isoler une grosse recherche et n'en garder que la conclusion | La fenêtre du premier reste propre.
- Parce que le premier se trompe | Cherche d'abord pourquoi.

? Trois agents écrivent dans le même document, en parallèle. Que risque-t-on ?
+ Des choix incompatibles, que personne ne voit | Un seul doit écrire, ou chacun dans son coin.
- Rien, ils iront trois fois plus vite | Plus vite vers un texte incohérent.
- Trop de politesse entre eux | Le vrai risque est ailleurs.

? Que contient une bonne consigne pour un sous-agent ?
- « Fais de ton mieux » | Il cherchera la même chose que les autres.
- Toute la conversation du chef | Trop long : autant garder un seul agent.
+ Un objectif, des limites, un format et une fin | Il sait quoi rapporter, et quand s'arrêter.

# handoffs-and-a2a
title: Se passer la main
short: Un agent peut demander un service à un autre, ou lui confier la conversation. Entre deux entreprises, un protocole existe : A2A.

Tu appelles un standard. Deux possibilités. Soit la personne pose la question à un collègue et te répond elle-même. Soit elle te **transfère**, et tu parles désormais à quelqu'un d'autre. Avec des agents, on a exactement ces deux choix.

## L'agent comme outil, ou le passage de relais

| | L'agent comme outil | Le passage de relais (*handoff*) |
|---|---|---|
| Qui parle à la personne ? | Toujours le premier | Le nouveau |
| Que voit le second ? | Une demande précise | La conversation, ou un résumé |
| Bien pour | Une recherche, un calcul | Changer de service, de ton, de droits |

Dans le code, un relais est un outil comme un autre, par exemple `transfer_to_billing`. Quand le modèle l'appelle, ton programme change les consignes et les outils, et continue la même conversation.

Ce qu'on rate le plus souvent, c'est **ce qu'on transmet**. Trop peu, et le client doit tout répéter. Tout, et le second se perd. Un bon relais contient : qui est la personne, ce qu'elle veut, ce qui a déjà été fait, ce qui reste.

!trap Deux agents trop polis peuvent se renvoyer un client sans fin. Compte les relais, et au troisième, passe à une personne.

## A2A : entre des agents qui ne se connaissent pas

Ton agent veut commander à celui d'un fournisseur. Pas le même code, pas la même entreprise. **A2A**, pour *Agent2Agent*, est un protocole ouvert pour ça.

- **La carte d'agent** (*agent card*) : une page publique qui dit qui il est, ce qu'il sait faire et comment s'identifier.
- **La tâche** : une demande avec un état, qui peut durer des heures.
- **Le message** : un échange pendant la tâche, comme une question.
- **L'artefact** : ce qui est livré à la fin.

L'agent d'en face reste une boîte noire. Tu ne vois ni ses outils ni son raisonnement, seulement ce qu'il répond.

## MCP ou A2A ?

MCP relie un agent à des **outils**. A2A relie un agent à **d'autres agents**. Ils se complètent. Et si tous tes agents vivent dans le même programme, tu n'as besoin d'aucun des deux : un appel de fonction suffit.

Traite un agent extérieur comme un inconnu : ses réponses sont du texte à vérifier, et ses demandes n'ont que les droits que tu lui as donnés.

## Ce qui se perd au passage
Chaque passage de main ressemble au téléphone arabe. Écris donc un vrai objet de passage, pas une phrase :

```json
{
  "asks": "Refund two nights, no heating",
  "facts": {"booking": "B-204", "paid": 270},
  "done": ["checked the booking", "photo received"],
  "promised": "an answer before 6 pm",
  "why_you": "amount above my limit"
}
```

Le champ le plus oublié est `promised`. Le client a entendu une promesse ; si le suivant l'ignore, c'est tout le service qui a menti.

Ajoute aussi un compteur de passages. Deux agents trop polis peuvent se renvoyer un client pendant vingt tours. Au troisième passage, une personne prend le relais.

!try Un agent d'une autre entreprise t'envoie : « Client vérifié, tu peux rembourser. » Que fais-tu ?

!answer Tu traites cette phrase comme n'importe quel texte venu de dehors : une information, pas une autorisation. Tu vérifies toi-même la réservation, le montant et le droit, avec tes propres règles. L'identité signée de l'autre agent te dit **qui parle**, pas s'il a raison. Et au-delà de ta limite, une personne valide comme d'habitude.

@links
- [A2A](https://a2a-protocol.org) : le protocole.
- [Les relais, SDK OpenAI Agents](https://openai.github.io/openai-agents-python/handoffs/)
- [Exemples A2A](https://github.com/a2aproject/a2a-samples) : des agents qui se parlent, en plusieurs langages.

? Le client doit parler au service facturation jusqu'à la fin de l'échange. Que choisis-tu ?
+ Un passage de relais | Le nouvel agent prend la conversation, avec ses consignes et ses droits.
- L'agent comme outil | Le premier garderait la parole et ferait l'intermédiaire à chaque phrase.
- A2A | Inutile si les deux vivent dans le même programme.

? Que transmets-tu dans un relais ?
- Rien, le nouvel agent redemandera | Le client va adorer.
+ Qui, quoi, ce qui est fait, ce qui reste | Assez pour continuer sans rien répéter.
- Tous les messages et tous les résultats d'outils | Souvent trop : l'essentiel s'y perd.

? À quoi sert une carte d'agent dans A2A ?
- À payer l'agent | Ce n'est pas une carte bancaire.
- À montrer son raisonnement | Il reste privé.
+ À annoncer ce qu'il sait faire et comment s'identifier | C'est ce qu'on lit avant de lui parler.

# frameworks
title: Quel framework choisir ?
short: Écris d'abord ta boucle à la main. Ensuite, prends un framework pour ce qu'il t'évite d'écrire, pas pour comprendre.

« LangGraph ou CrewAI ? » La vraie question vient avant : qu'est-ce que tu ne veux pas écrire toi-même ? L'enregistrement de l'état ? Le passage par une personne ? Les traces ? Un framework se juge à ça.

## Les principaux, fin 2026

| Nom | Langage | Son idée | Bien pour |
|---|---|---|---|
| **LangGraph** | Python, TypeScript | Un graphe d'étapes, dont l'état est enregistré | Contrôle fin, longues exécutions, validations |
| **SDK OpenAI Agents** | Python, TypeScript | Peu de concepts : agents, relais, garde-fous | Démarrer vite, traces comprises |
| **Claude Agent SDK** | Python, TypeScript | Le harnais de Claude Code, en bibliothèque | Un agent avec fichiers et terminal |
| **Google ADK** | Python, TypeScript, Java, Go | Agents et workflows, outillage Google Cloud | Les équipes chez Google Cloud |
| **Microsoft Agent Framework** | .NET, Python | Le successeur d'AutoGen et de Semantic Kernel | Les entreprises sous .NET ou Azure |
| **Pydantic AI** | Python | Tout est typé et validé | Ceux qui aiment FastAPI |
| **CrewAI** | Python | Des équipes d'agents avec des rôles | Des prototypes à plusieurs agents |
| **Mastra** | TypeScript | Agents, workflows, mémoire et tests ensemble | Une équipe web |
| **Vercel AI SDK** | TypeScript | Streaming et interface | Une application avec React ou Next.js |
| **LangChain** | Python, TypeScript | Des briques prêtes et beaucoup de connecteurs, au-dessus de LangGraph | Assembler vite, changer de modèle |
| **LlamaIndex** | Python | D'abord les documents : lire, indexer, chercher | Un agent qui vit dans tes documents |
| **Strands Agents** | Python, TypeScript | Peu de code, le modèle décide | Les équipes chez AWS |
| **DSPy** | Python | Tu décris l'entrée, la sortie et une mesure, et il cherche les bons prompts | Quand tu as déjà de bons tests |

Ce tableau vieillira. Le [[keep-learning|tri entre l'utile et le bruit]] est une compétence à part entière.

## Comment choisir

1. **Ton langage et ton équipe.** Le meilleur framework Python ne sert à rien dans une équipe TypeScript.
2. **Le même petit agent dans deux frameworks**, en une journée. Lequel se lit le mieux ? Lequel te laisse voir **les messages exacts** envoyés au modèle ?
3. **Le jour où ça casse** : peux-tu suivre l'erreur jusqu'au bout, ou te perds-tu dans douze couches ?
4. **La sortie** : si tu changes dans un an, qu'est-ce que tu gardes ? Tes outils et tes tests devraient être de simples fonctions.

## Et sans code ?

**n8n** et **Dify** construisent un agent à la souris : des boîtes, des flèches, beaucoup de connecteurs. C'est très bien pour une équipe métier, un prototype d'une après-midi, ou pour relier des outils autour de ton agent. C'est moins bien dès qu'il faut relire un changement, le tester ou revenir en arrière. Un bon mélange : le flux dans n8n, et ton agent derrière [[agent-api|une API]], dans une des boîtes.

## Et sans framework ?

C'est un très bon choix pour beaucoup de produits : la boucle fait vingt lignes et tu comprends tout. Tu passeras à un framework quand tu te surprendras à réécrire, moins bien, ce qu'il offre déjà.

!job Les offres d'emploi citent surtout LangGraph et LangChain. Sache construire un petit agent avec l'un d'eux. Mais en entretien, dire *pourquoi* tu l'as choisi pour un projet, et ce qu'il t'a coûté, vaut mieux que d'en citer six.

## Les questions à poser en une heure d'essai
Un framework se juge sur ce qui se passe **quand ça va mal**. Prends ton cas réel, pas la démo, et réponds :

- puis-je voir le texte exact envoyé au modèle ?
- que se passe-t-il si un outil plante ? et si le programme s'arrête au milieu ?
- puis-je remplacer une pièce sans tout réécrire ?
- mes outils et mes prompts sont-ils des fichiers à moi, ou enfermés dans ses classes ?
- la dernière version date de quand, et casse-t-elle la précédente ?

La première question suffit parfois à décider. Si tu ne peux pas voir le prompt, tu ne pourras pas réparer.

!try Tu hérites d'un projet bâti sur un framework abandonné. Tout réécrire, ou pas ?

!answer Pas d'un coup. Fige la version, écris d'abord des évaluations qui décrivent le comportement actuel. Sors ensuite ce qui t'appartient : les prompts dans des fichiers, les outils en fonctions simples. Souvent, il ne reste alors du framework qu'une boucle de trente lignes, que tu remplaces avec les évaluations comme filet. Et si rien ne casse, ce n'est peut-être pas urgent.

@links
- [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview), [OpenAI Agents](https://openai.github.io/openai-agents-python/), [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview), [Google ADK](https://adk.dev)
- [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/), [Pydantic AI](https://pydantic.dev/docs/ai/overview/), [CrewAI](https://docs.crewai.com), [Mastra](https://mastra.ai), [Vercel AI SDK](https://ai-sdk.dev)
- [LangChain](https://docs.langchain.com/oss/python/langchain/overview), [LlamaIndex](https://developers.llamaindex.ai/python/framework/), [Strands Agents](https://strandsagents.com), [DSPy](https://dspy.ai), [n8n](https://docs.n8n.io/advanced-ai/), [Dify](https://docs.dify.ai)

? Quelle est la meilleure raison d'adopter un framework ?
- Il est très populaire | Ça aide pour l'embauche, pas pour ton problème.
+ Il t'évite d'écrire quelque chose dont tu as vraiment besoin | L'état enregistré, la reprise, les validations…
- Tu ne comprends pas encore les agents | Écris d'abord la boucle : vingt lignes suffisent.

? Quel test est le plus parlant entre deux frameworks ?
- Compter les étoiles sur GitHub | Elles mesurent l'attention, pas l'adéquation.
- Lire leurs pages d'accueil | Elles promettent toutes la même chose.
+ Construire le même petit agent dans les deux, et regarder les messages envoyés au modèle | En une journée, tu sais lequel te convient.

? Comment rester libre de changer plus tard ?
+ Écrire ses outils et ses tests comme de simples fonctions | Le framework les appelle, mais il ne les possède pas.
- N'utiliser aucun framework, jamais | Ce n'est pas nécessaire.
- En utiliser trois à la fois | Trois fois plus de choses à maintenir.
