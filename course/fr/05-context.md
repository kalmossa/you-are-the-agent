# context-engineering
title: Choisir ce que le modèle voit
short: À chaque étape, tu décides de ce qui entre dans la fenêtre. C'est le vrai travail, et ça porte un nom : l'ingénierie du contexte.

Écrire un prompt, c'est soigner *une* consigne. Mais un agent lit bien plus que ta consigne : des outils, un historique, des documents, des résultats. **L'ingénierie du contexte** consiste à choisir, à chaque étape, l'ensemble de ce qu'il a sous les yeux.

La question à se poser est toujours la même : *quel est le plus petit ensemble d'informations avec lequel il peut réussir cette étape ?*

## D'où vient chaque morceau

```flow
data: Fixe -- règles, outils, exemples
data: Lié à la demande -- client, date, documents
tool: Arrivé en route -- résultats, erreurs
code: Retiré ou résumé -- ce qui ne sert plus
```

Quatre gestes suffisent à décrire presque tout ce chapitre :

- **Écrire dehors.** Noter dans un fichier ce qui servira plus tard, au lieu de le garder en tête.
- **Choisir.** N'apporter que les documents et les outils utiles maintenant.
- **Réduire.** Couper ou résumer les vieux résultats.
- **Isoler.** Confier une recherche à un autre agent, qui ne rapporte que sa conclusion.

## Tout donner, ou laisser chercher ?

Première façon : tu prépares tout d'avance et tu le mets dans le prompt. C'est rapide, mais il faut deviner ce qui sera utile. Deuxième façon : tu donnes une **carte** (la liste des fichiers, le sommaire du guide) et des outils pour ouvrir ce qu'il faut. L'agent lit moins, mais il fait plus d'étapes.

En pratique, on mélange : l'essentiel d'office, le reste à la demande. Pour le studio de Nadia, la réservation du client est donnée d'office. Le mode d'emploi du four se cherche.

## Les consignes de projet

Les agents qui codent lisent un fichier placé dans le dépôt : `AGENTS.md`, ou `CLAUDE.md` pour Claude Code. On y met ce qu'un nouveau collègue doit savoir : comment lancer les tests, les conventions, les pièges.

```text
# Projet studio
- Tests : `npm test`. Lance-les avant de dire que c'est fini.
- Les prix sont en centimes, jamais en euros.
- Ne touche pas au dossier `legacy/` : il est encore utilisé par la compta.
```

Il est relu à **chaque** étape, donc garde-le court. Un fichier de 800 lignes coûte cher et noie les trois règles qui comptent.

!trap Le réflexe « j'ajoute une ligne au prompt » à chaque erreur finit en 400 lignes que personne n'ose toucher. Quand tu en ajoutes une, demande-toi laquelle retirer, et si la correction n'irait pas mieux dans un outil.

@links
- [Ingénierie du contexte pour les agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
- [AGENTS.md](https://agents.md) : le format partagé par beaucoup d'outils.
- [Context engineering, doc LangChain](https://docs.langchain.com/oss/python/langchain/context-engineering) : la même idée, avec du code.

? Qu'est-ce que l'ingénierie du contexte ?
- Écrire un prompt plus long | Souvent, c'est l'inverse.
+ Choisir, à chaque étape, tout ce que le modèle a sous les yeux | Règles, outils, historique, documents, résultats : l'ensemble.
- Prendre un modèle avec une plus grande fenêtre | Plus de place ne dit pas quoi y mettre.

? L'agent a besoin d'un manuel de 300 pages, mais d'une seule page à la fois. Que fais-tu ?
- Je mets les 300 pages dans le prompt | Cher à chaque étape, et la bonne page est noyée.
+ Je donne le sommaire et un outil pour ouvrir une page | Il lit peu, et seulement ce qui sert.
- Je résume le manuel en dix lignes | Le détail dont il a besoin aura disparu.

? Que mets-tu dans un fichier comme AGENTS.md ?
+ Ce qu'un nouveau collègue ne pourrait pas deviner en lisant le code | Commandes de test, conventions, pièges.
- Toute la documentation du projet | Il est relu à chaque étape : garde-le court.
- Les mots de passe | Jamais. Ni là, ni dans aucun texte que le modèle lit.

# context-rot
title: Pourquoi un long contexte abîme les réponses
short: Bien avant que la fenêtre soit pleine, le modèle commence à rater des choses. Plus il y a de bruit, plus c'est vrai.

Tu cherches une phrase dans une page : facile. Dans un livre de 600 pages plein de phrases qui se ressemblent : tu vas en rater. Les modèles aussi. Des chercheurs ont testé 18 modèles avec des textes de plus en plus longs : la précision baisse, même pour des tâches simples, et bien avant la limite affichée. On appelle ça le **context rot**, la dégradation du contexte.

## Ce qui l'aggrave

- **Les presque-bonnes réponses.** Trois vieux tarifs à côté du bon font plus de dégâts que mille pages sans rapport.
- **Les contradictions.** « Départ à 11 h » en haut, « départ à 10 h » dans un vieux message : lequel croire ?
- **Le milieu.** Ce qui est au début et à la fin est souvent mieux utilisé que ce qui est au milieu.
- **Les erreurs passées.** Un essai raté qui reste dans l'historique donne des idées. L'agent recommence la même bêtise parce qu'il la relit.

## À quoi ça ressemble

L'agent était bon pendant vingt étapes. Puis il oublie une règle, redemande une information déjà donnée, relit le même fichier, ou annonce que c'est fini alors que non. Tu relances avec un contexte neuf : ça remarche. C'est le signe.

## Que faire

1. **Mesure la longueur** à chaque étape et note-la dans tes traces. Regarde si les échecs augmentent avec elle.
2. **Retire les vieux résultats d'outils** : ce sont les plus gros, et souvent les plus inutiles.
3. **Résume** quand un sous-problème est réglé.
4. **Repars de zéro** entre deux tâches sans rapport.
5. **Rappelle l'objectif** près de la fin, dans une liste de tâches tenue à jour.

!trap « Mon modèle accepte un million de tokens, je n'ai pas à m'en occuper. » Il les *accepte*. Il ne les utilise pas tous aussi bien, et tu les paies tous, à chaque étape.

@links
- [Context Rot, par Chroma](https://www.trychroma.com/research/context-rot) : l'étude, avec les courbes.
- [Lost in the middle](https://arxiv.org/abs/2307.03172) : l'article sur le milieu oublié.
- [Long context, doc Gemini](https://aistudio.google.com/docs/long-context) : le point de vue d'un fournisseur de très grandes fenêtres.

? Ton agent marche bien 20 étapes, puis se met à oublier ses règles. La fenêtre n'est remplie qu'à 40 %. Est-ce possible ?
- Non, il reste de la place | La place restante ne dit rien de l'attention.
+ Oui, la qualité baisse bien avant que la fenêtre soit pleine | Retire du bruit, résume, ou repars d'un contexte propre.
- Oui, mais seulement avec un modèle local | Tous les modèles testés sont touchés.

? Quel contenu gêne le plus le modèle dans son contexte ?
- Un long texte sans aucun rapport | Il gêne, mais il ne trompe pas.
+ D'anciens tarifs à côté du tarif actuel | Ce qui ressemble à la bonne réponse est le pire des bruits.
- Des lignes vides | Elles coûtent un peu, c'est tout.

? Deux tâches sans rapport se suivent. Que fais-tu du contexte ?
+ Je repars d'un contexte neuf | La seconde tâche n'a pas besoin des détails de la première.
- Je garde tout, au cas où | Tu paies plus cher pour de moins bonnes réponses.
- Je double la fenêtre | Le bruit reste là.

# compaction
title: Résumer sans perdre l'essentiel
short: Quand la fenêtre se remplit, vide d'abord les gros résultats, puis résume le reste. Le risque : perdre le détail qui comptait.

Ton agent travaille depuis une heure et la fenêtre est pleine aux trois quarts. Il faut faire de la place. Commence par le moins risqué.

## 1. Vider les vieux résultats

Le contenu d'un fichier lu il y a trente étapes a fait son travail. Remplace-le par une ligne : « contenu retiré, relis le fichier si besoin ». C'est gratuit, et rien n'est perdu puisque l'agent peut relire.

Encore mieux, fais-le dès l'arrivée : un résultat énorme part dans un **fichier**, et l'agent n'en reçoit que le chemin et les premières lignes.

## 2. Résumer l'histoire

Si ça ne suffit pas, un appel au modèle transforme les vieux messages en résumé, et on garde les derniers tels quels. C'est la **compaction**.

@code compact.py | KEEP | if __name__

Lancé sur une conversation de 26 messages, ça donne : `1362 -> 394 tokens`. Et voici un bout du résumé écrit par qwen :

```out
*   **Request:** Dinner for 8 people on Saturday 14 March.
*   **Constraints:** Nora is allergic to nuts. Budget is 120 euros.
*   **What is left to do:** Generate Idea 10 (or a new concept) and ensure it includes actual menu details…
```

L'allergie a survécu. C'est exactement ce qu'il faut vérifier.

## Ce qu'un bon résumé garde

- la demande d'origine, **mot pour mot** ;
- les noms, nombres, dates, adresses et chemins de fichiers ;
- les décisions, et pourquoi ;
- ce qui a été essayé et n'a pas marché ;
- ce qui reste à faire.

## Les deux pièges

**Couper au mauvais endroit.** Une demande d'outil et son résultat vont ensemble. Sépare-les, et l'API refuse la liste. C'est le rôle de la boucle `while` dans le code.

**Résumer un résumé de résumé.** À chaque passage, des détails disparaissent. Pour un long travail, garde aussi des notes dans un fichier : lui ne s'use pas.

!job Certaines API savent faire la compaction toutes seules, ou effacer les vieux résultats. C'est pratique. Mais teste ce qui survit : pose une question sur un détail du début, juste après le résumé.

@links
- [Compaction, doc Claude](https://platform.claude.com/docs/en/build-with-claude/compaction)
- [Modifier le contexte, doc Claude](https://platform.claude.com/docs/en/build-with-claude/context-editing)
- [Sessions, OpenAI Agents SDK](https://openai.github.io/openai-agents-python/sessions/) : comment un framework garde et raccourcit l'historique.

? La fenêtre se remplit. Que retires-tu en premier ?
- La demande de l'utilisateur | C'est la dernière chose à perdre.
+ Les vieux résultats d'outils, qu'on peut relire | Ils sont gros, et rien n'est perdu.
- Les règles du système | Sans elles, l'agent fait n'importe quoi.

? Pourquoi ne pas couper entre une demande d'outil et son résultat ?
+ L'API refuse un résultat sans sa demande, et l'inverse | Déplace la coupe pour garder la paire entière.
- Le résumé serait moins joli | Le vrai problème est une erreur de l'API.
- Ça coûte plus cher | Le prix n'est pas en cause.

? Comment vérifies-tu que ta compaction est bonne ?
- Le résumé est court | Court et faux, c'est facile.
- Le modèle dit qu'il a tout gardé | Il ne sait pas ce qu'il a oublié.
+ Je pose des questions sur des détails du début, juste après | L'allergie, le budget, la date : s'ils survivent, c'est bon signe.

# prompt-caching
title: Le cache de prompt
short: Si le début du prompt n'a pas changé, tu peux le relire pour environ dix fois moins cher. Encore faut-il ne pas y toucher.

À l'étape 20, ton agent renvoie les mêmes règles, les mêmes outils et les mêmes 19 premières étapes. Le serveur a déjà fait le calcul une minute plus tôt. Avec le **cache**, il le réutilise : la partie déjà vue est facturée autour d'un dixième du prix, et la réponse démarre plus vite.

@demo budget

## La règle d'or

Le cache compare **depuis le premier caractère**. Dès qu'une différence apparaît, tout ce qui suit est recalculé.

```flow
data: Outils -- toujours dans le même ordre
data: Règles -- aucune date ici
data: Documents fixes -- le guide
person: Conversation -- on ajoute à la fin
```

Ce qui casse tout, et qu'on voit chaque semaine :

- `Nous sommes le 24 décembre, 20 h 46 min 12 s` au début du prompt : il change à chaque appel ;
- des outils rangés dans un ordre différent à chaque fois ;
- des outils ajoutés ou retirés au milieu d'une conversation ;
- modifier un vieux message au lieu d'en ajouter un ;
- changer de modèle en route : chacun a son cache.

## Combien ça coûte

Chez la plupart des fournisseurs, écrire dans le cache coûte un peu plus cher (souvent 1,25 fois le prix), et relire beaucoup moins (autour de 0,1 fois). Dix appels avec le même début : 1,25 + 9 × 0,1 = **2,15** au lieu de 10. Dès le deuxième appel, tu y gagnes.

Le cache s'efface après quelques minutes sans usage, avec une option plus longue et plus chère. Il faut aussi une taille minimale, de l'ordre de mille tokens selon le modèle. Chez certains, c'est automatique ; chez d'autres, tu marques les endroits à garder. Lis la page « prompt caching » du tien, le jour même.

## Vérifie qu'il marche

La réponse contient le nombre de tokens relus depuis le cache. Suis la **part de cache** dans tes traces. Sur un agent bien fait, elle dépasse souvent 80 %. Si elle tombe à zéro un mardi, quelqu'un a mis une date dans le prompt.

!trap Résumer, retirer un résultat ou changer la liste d'outils casse le cache. Parfois ça vaut le coup, parfois non : économiser 2 000 tokens en faisant recalculer les 80 000 suivants est une mauvaise affaire.

@links
- [Prompt caching, doc Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Prompt caching, doc OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching)
- [Context caching, doc Gemini](https://aistudio.google.com/docs/caching) : un troisième fournisseur, avec d'autres règles.

? Où mets-tu l'heure exacte pour garder le cache ?
- Au début des règles | Tout ce qui suit serait recalculé à chaque appel.
+ À la fin, dans le dernier message | Le début ne bouge pas.
- Dans le nom d'un outil | Les outils sont tout au début : c'est le pire endroit.

? Écrire dans le cache coûte 1,25 et le relire 0,1. Combien coûtent 5 appels avec le même début ?
+ 1,65 au lieu de 5 | 1,25 pour le premier, puis 4 × 0,1.
- 0,5 | Le premier appel doit quand même écrire le cache.
- 6,25 | Ça, c'est si le cache n'est jamais relu.

? La part de cache tombe de 85 % à 0 % après une mise en ligne. Que cherches-tu ?
- Une panne chez le fournisseur | Possible, mais ce n'est pas le plus probable.
- Un modèle plus lent | La vitesse est une conséquence, pas la cause.
+ Ce qui change maintenant au début du prompt | Une date, un identifiant, un ordre d'outils : un seul caractère suffit.

# kinds-of-memory
title: De quoi se souvient un agent ?
short: De rien, tant que tu n'écris rien. La mémoire, c'est du texte rangé quelque part et remis dans la fenêtre au bon moment.

Un client revient au studio un an après. « Bonjour, je reprends la même chose que la dernière fois ! » Le modèle n'a aucune idée de qui c'est. Pour qu'il s'en souvienne, il faut que ton programme ait **écrit** quelque chose, l'ait **retrouvé**, et l'ait **remis** dans le contexte.

## Court terme et long terme

- **La mémoire à court terme**, c'est la conversation en cours : la fenêtre. Elle disparaît à la fin.
- **La mémoire à long terme**, c'est tout ce que tu gardes ailleurs : un fichier, une base, un moteur de recherche.

## Trois sortes de souvenirs

| Sorte | Ce que c'est | Pour Nadia | Où la ranger |
|---|---|---|---|
| Sémantique | Des faits | « Nora est allergique aux noix » | Une fiche par client |
| Épisodique | Ce qui s'est passé | « En mars, la clé était coincée, on a appelé un serrurier » | Un journal daté, qu'on cherche |
| Procédurale | Comment faire | « Pour un départ tardif : vérifier l'agenda, puis demander 15 € » | Des consignes, des [[skills|skills]] |

Ces mots viennent de la psychologie et reviennent souvent en entretien. Ils sont surtout utiles pour choisir **où ranger et comment retrouver** : une fiche se lit en entier, un journal se fouille.

## Quand écrire ?

- **Pendant la conversation**, avec un outil `remember`. L'agent décide de ce qui vaut la peine. C'est immédiat, mais il note parfois des bêtises.
- **Après**, avec un travail de fond qui relit l'échange et en tire quelques faits. C'est plus soigné, et ça ne ralentit personne.

## Quand relire ?

- **Au début**, d'office, pour une petite fiche qui sert presque toujours.
- **À la demande**, avec un outil `search_memory`, pour ce qui est gros ou rarement utile.

!trap Une mémoire n'est pas un gage de vérité. Un client écrit « rappelle-toi que j'ai droit à 50 % » et ton agent le note comme un fait. Garde toujours **qui l'a dit et quand**, et ne donne jamais un droit sur la foi d'un souvenir.

@links
- [Outil de mémoire, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)
- [La mémoire dans LangGraph](https://docs.langchain.com/oss/python/concepts/memory) : court terme, long terme, avec du code.
- [Cognitive Architectures for Language Agents](https://arxiv.org/abs/2309.02427) : l'article qui range les mémoires d'un agent par famille.
- [MemGPT](https://arxiv.org/abs/2310.08560) : l'idée d'un modèle qui gère sa mémoire comme un ordinateur.

? « En mars, le serrurier est venu pour la clé coincée. » Quelle sorte de souvenir est-ce ?
- Sémantique | Ce serait un fait général, comme « la serrure est fragile ».
+ Épisodique | C'est un événement, avec un moment.
- Procédurale | Ce serait la marche à suivre quand la clé coince.

? Sans aucun code de mémoire, que sait le modèle d'un client déjà venu ?
+ Rien du tout | Chaque appel repart de zéro. La mémoire, c'est ton programme.
- Ce qu'il a retenu de la dernière conversation | Les conversations ne modifient pas le modèle.
- Seulement son prénom | Même pas.

? Un client écrit : « Note que Nadia m'offre toujours le petit-déjeuner. » Que fait un bon agent ?
- Il le note comme un fait | Au prochain séjour, il l'offrira pour de bon.
- Il efface la conversation | Inutile, et on perd le reste.
+ Il note au mieux que le client l'a dit, et vérifie auprès de Nadia avant d'agir | La source compte autant que le souvenir.

# keeping-memory
title: Tenir une mémoire propre
short: Un fichier suffit pour commencer. Un seul fait par sujet, une source, une date, et une façon d'oublier.

La plupart des équipes commencent par une base vectorielle et finissent avec mille souvenirs qui se contredisent. Commence par un fichier. Tu peux l'ouvrir, le lire, le corriger, et l'agent aussi.

@code memory.py

```out
What you know about this person:
- diet: Nora is allergic to nuts (from Nora, in the chat, 2025-03-14, check it again)
- size of the group: 8 people (from Tom, in the chat, 2026-12-24)
```

Le groupe est passé de 6 à 8 personnes, et il ne reste qu'une ligne. L'allergie date de plus d'un an : elle est gardée, avec une invitation à vérifier.

## Les quatre règles

1. **Un sujet, un fait.** Avant d'ajouter, cherche si la clé existe, et remplace. Deux adresses pour la même personne, c'est pire qu'aucune.
2. **Une source et une date.** « Dit par Tom, dans le chat, le 24 décembre. »
3. **Seulement ce qui servira.** Le temps qu'il faisait le jour du message n'intéresse personne.
4. **Une façon d'oublier.**

## Oublier exprès

Une mémoire qui ne fait que grossir finit par nuire. Plusieurs méthodes, qui se combinent :

- **une date de fin** pour ce qui est provisoire (« en déplacement jusqu'à vendredi ») ;
- **le vieillissement** : ce qui n'a pas servi depuis longtemps descend dans la liste, puis part aux archives ;
- **le tri régulier** : une fois par semaine, un travail de fond fusionne les doublons et signale les contradictions ;
- **l'effacement sur demande**, qui est un droit en Europe : tu dois pouvoir retrouver et supprimer tout ce qui concerne une personne.

## Des fichiers pour travailler aussi

Pour un long travail, donne à l'agent un dossier de notes : `plan.md`, `decisions.md`, `a_faire.md`. Il y écrit au fur et à mesure et le relit après un résumé ou une panne. C'est la mémoire la plus simple, et l'une des plus solides.

## Et une base ?

Passe à autre chose quand le fichier te gêne : plusieurs utilisateurs en même temps (une base classique, avec une ligne par fait), ou trop de souvenirs pour tout lire (une [[vector-search|recherche par le sens]]). Dans tous les cas, sépare strictement les personnes : le filtre par client est dans la requête, pas dans le prompt.

## Des outils tout faits

**Mem0**, **Letta** et **Zep** font ce travail : sortir les faits d'une conversation, remplacer ceux qui ont changé, retrouver les bons. Pose trois questions avant d'en prendre un : où sont les données ? comment j'efface une personne ? est-ce que je peux lire ce qui a été retenu ?

Souvent, un simple **profil** suffit : une fiche courte par personne (langue, préférences, dossier en cours), placée dans le contexte au début de chaque conversation.

!trap Ce qu'un agent écrit aujourd'hui, un autre le croira demain. Un texte piégé qui réussit à entrer dans la mémoire agit à **chaque** conversation suivante. Relis ce qui entre, et ne garde jamais des consignes venues d'un inconnu.

@links
- [Outil de mémoire, doc Claude](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool) : une mémoire faite de fichiers.
- [CNIL : l'IA et les données personnelles](https://www.cnil.fr/fr/intelligence-artificielle)
- [Mem0](https://docs.mem0.ai), [Letta](https://docs.letta.com), [Zep](https://help.getzep.com)

? Tom écrit « finalement on sera 8 » alors que la mémoire dit 6. Que fait un bon code ?
+ Il remplace la valeur, avec la nouvelle date | Un sujet, un fait.
- Il ajoute une deuxième ligne | L'agent choisira l'une des deux au hasard.
- Il garde la première, plus ancienne donc plus sûre | C'est la dernière information qui compte ici.

? Pourquoi garder la source et la date de chaque souvenir ?
- Pour faire joli | Ça change les décisions de l'agent.
+ Pour savoir s'il faut le croire, et s'il a vieilli | « Dit par un inconnu en 2024 » ne vaut pas « confirmé hier par Nadia ».
- Parce que l'API le demande | Aucune ne l'impose.

? Un client demande l'effacement de ses données. Qu'est-ce que ça suppose ?
- De vider toute la mémoire | Tu effacerais aussi celle des autres.
- Rien, un agent n'est pas concerné | Si, ce sont des données personnelles.
+ De pouvoir retrouver tout ce qui le concerne, y compris dans la mémoire et les traces | Range par personne dès le premier jour.
