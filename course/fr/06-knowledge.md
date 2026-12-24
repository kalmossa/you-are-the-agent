# embeddings
title: Les embeddings : chercher par le sens
short: Un embedding transforme un texte en une liste de nombres, de sorte que deux textes au sens proche donnent des listes proches.

Le client écrit : « Dans quoi je fais cuire mes pâtes ? » Le guide dit : « Il n'y a pas de casserole. » Aucun mot en commun. Une recherche classique ne trouve rien. Pourtant, c'est la bonne page.

Un **embedding** règle ce problème. Un petit modèle lit le texte et rend une liste de nombres, souvent entre 384 et 3 072 : un **vecteur**. Il a été entraîné pour que des textes de sens proche arrivent au même endroit.

@demo vectors

## Mesurer la distance

On compare en général la **direction** de deux vecteurs, avec la similarité cosinus : 1 pour la même direction, 0 quand ça n'a rien à voir.

@code vectors.py

Trois dimensions écrites à la main suffisent pour comprendre. Un vrai modèle en a des centaines, et personne ne sait dire ce que veut dire la 217e.

## Ce qu'il faut savoir avant de s'en servir

- **Le même modèle des deux côtés.** Les questions et les documents doivent passer par le même. Si tu changes de modèle, tu recalcules tout.
- **La langue compte.** Vérifie qu'il est bon en français, et entre deux langues si tes clients en parlent plusieurs.
- **Il y a une longueur maximale.** Au-delà, la fin du texte est ignorée, sans prévenir. D'où le [[chunking|découpage]].
- **Certains modèles veulent un préfixe**, comme `query:` et `passage:`. L'oublier fait chuter la qualité.
- **Proche ne veut pas dire vrai.** « Les chiens sont acceptés » et « Les chiens sont interdits » sont très proches : même sujet. L'embedding trouve la page, il ne donne pas la réponse.

!trap Les codes, les références et les noms propres ont peu de « sens ». Une recherche par vecteurs sur `E-4012` ramènera volontiers `E-4021`. Pour ça, on garde aussi la [[hybrid-search|recherche par mots]].

## À quoi ça sert encore

Trouver des doublons, regrouper mille avis clients par thème, repérer un message qui ne ressemble à aucun autre. Et c'est très peu cher : des centaines de fois moins qu'un appel à un grand modèle.

@links
- [MTEB](https://huggingface.co/spaces/mteb/leaderboard) : le classement des modèles d'embeddings, par langue et par tâche.
- [Sentence Transformers](https://sbert.net) : la bibliothèque Python pour en faire tourner chez toi.

? Pourquoi les embeddings trouvent-ils « Il n'y a pas de casserole » pour « Dans quoi cuire mes pâtes ? » ?
- Les deux phrases ont un mot en commun | Justement, non.
+ Les deux textes ont un sens proche, donc des vecteurs proches | C'est tout l'intérêt par rapport à une recherche par mots.
- Le modèle a lu le guide du studio | Il ne connaît pas le guide, il place chaque phrase sur la même carte.

? Tu passes à un meilleur modèle d'embeddings. Que dois-tu faire ?
+ Recalculer les vecteurs de tous les documents | Deux modèles n'utilisent pas la même carte.
- Seulement ceux des nouvelles questions | Tu comparerais des positions prises sur deux cartes différentes.
- Rien | Les résultats seraient absurdes.

? « Les chiens sont acceptés » et « Les chiens sont interdits » : que donnent leurs vecteurs ?
- Ils sont opposés | Le sens est opposé, mais le sujet est le même.
+ Ils sont proches | Voilà pourquoi il faut lire la page trouvée avant de répondre.
- Ils sont identiques | Très proches, mais pas identiques.

# vector-search
title: Les bases vectorielles
short: Une base qui retrouve très vite les vecteurs les plus proches. Souvent, celle que tu as déjà suffit.

Tu as 200 vecteurs : compare-les tous, c'est instantané. Tu en as dix millions : il faut un index. Une **base vectorielle** range les vecteurs pour trouver les plus proches sans tout regarder.

## Exact ou approché

Comparer avec tout le monde donne le résultat exact. Avec un index comme **HNSW**, on suit des liens de proche en proche et on trouve *presque toujours* les bons voisins, mille fois plus vite. On règle le compromis : plus de voisins explorés, plus de précision, moins de vitesse. Mesure ce que tu perds : compare avec la recherche exacte sur cent questions.

## Laquelle prendre ?

| Situation | Choix raisonnable |
|---|---|
| Quelques milliers de textes | Un tableau en mémoire, `numpy`, ou SQLite |
| Tu as déjà PostgreSQL | L'extension **pgvector** |
| Tu as déjà un moteur de recherche | Elasticsearch ou OpenSearch savent le faire |
| Des dizaines de millions, ou des besoins particuliers | Qdrant, Weaviate, Milvus, Pinecone… |

La réponse par défaut est souvent pgvector : tes vecteurs vivent à côté de tes données, avec les mêmes sauvegardes et les mêmes droits.

```sql
SELECT id, title
FROM pages
WHERE flat_id = 12               -- d'abord ce qu'on a le droit de voir
ORDER BY embedding <=> $1        -- puis le plus proche de la question
LIMIT 20;
```

## Filtrer, le vrai sujet

La ligne `WHERE` compte plus que le choix de la base. Si chaque client a ses documents, le filtre se fait **dans la requête**, avec l'identité de la session. Chercher d'abord et filtrer ensuite pose deux problèmes : tu peux te retrouver sans résultat, et le jour où quelqu'un oublie le filtre, les données d'un client partent chez un autre.

Garde à côté de chaque vecteur : le texte, le document d'origine, la date, la langue et les droits d'accès.

## Tenir l'index à jour

Un document change : son ancien vecteur est faux. Un document disparaît : son vecteur doit partir aussi. Prévois ce chemin dès le début, avec une empreinte du texte pour ne recalculer que ce qui a changé.

!trap « Quelle base vectorielle ? » est la question que tout le monde pose, et celle qui change le moins le résultat. Le découpage, la recherche par mots et le tri final comptent bien plus.

@links
- [pgvector](https://github.com/pgvector/pgvector)
- [Qdrant, les filtres](https://qdrant.tech/documentation/search/filtering/)

? Tu as 3 000 pages et déjà une base PostgreSQL. Que choisis-tu ?
+ pgvector dans la base existante | Un seul système à sauvegarder, et tes droits d'accès s'appliquent.
- Une base vectorielle dédiée, en cluster | Beaucoup de travail pour 3 000 lignes.
- Aucune recherche, tout dans le prompt | 3 000 pages ne tiendront pas, et la réponse s'y perdrait.

? Où mets-tu le filtre « seulement les documents de ce client » ?
- Dans le prompt | Le modèle verrait les documents des autres avant de les ignorer.
- Après la recherche, sur les 20 résultats | Tu peux n'en garder aucun, et un oubli provoque une fuite.
+ Dans la requête, avec l'identité de la session | Ce qui n'est pas permis n'est jamais lu.

? Que perd-on avec un index approché comme HNSW ?
- La moitié des résultats | Bien réglé, il en rate très peu.
+ Parfois un voisin, en échange de beaucoup de vitesse | Mesure-le en comparant avec la recherche exacte.
- Rien du tout | Presque rien, et il faut savoir combien.

# chunking
title: Découper les documents
short: Un morceau doit pouvoir se comprendre tout seul. Coupe aux titres et aux paragraphes, et écris d'où il vient.

On ne range pas un livre entier dans un seul vecteur : il voudrait dire tout et rien. On le coupe en **morceaux** (*chunks*). C'est l'étape la moins glorieuse, et celle qui abîme le plus de projets.

Essaie de trouver un réglage qui garde les trois informations ensemble :

@demo chunks

## Trop petit, trop grand

- **Trop petit** : « Il est possible jusqu'à 13 h. » Qui, il ? Le morceau a perdu son sujet.
- **Trop grand** : le bon passage est noyé, le vecteur devient vague, et tu paies à chaque lecture.

Un bon point de départ : 200 à 500 tokens, coupés aux endroits naturels.

@code chunk.py

```out
'Guide of the flat > Heating\nTurn the valve at the bottom left. It takes 20 minutes.'
'Guide of the flat > Leaving\nLeave before 11 am.'
'Guide of the flat > Leaving\nA late check-out costs 15 euros.'
```

Chaque morceau commence par son adresse : *Guide de l'appartement > Départ*. C'est peu de choses, et ça change beaucoup : le vecteur sait de quoi on parle, et le modèle aussi.

## Trois améliorations qui valent le coup

1. **Un peu de recouvrement** : répéter une ou deux phrases d'un morceau à l'autre, quand le texte n'a pas de titres.
2. **Chercher petit, donner grand** : on cherche avec un petit morceau précis, puis on donne au modèle la section entière qui l'entoure.
3. **Ajouter le contexte** : faire écrire par un petit modèle une phrase qui situe chaque morceau, avant de calculer son vecteur. Anthropic appelle ça *contextual retrieval*, et a mesuré nettement moins de recherches ratées.

## Avant de découper, nettoyer

Un PDF avec ses en-têtes répétés, un tableau transformé en bouillie, un menu de site web dans chaque page : aucun réglage ne rattrape ça. Ouvre dix morceaux au hasard et lis-les. Si **toi**, tu ne comprends pas, le modèle non plus.

!trap Ne coupe jamais un tableau au milieu. Les lignes sans leur en-tête sont des nombres sans nom. Garde-le entier, ou répète l'en-tête dans chaque morceau.

@links
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval) : la méthode et ses chiffres.
- [Évaluer le découpage, par Chroma](https://www.trychroma.com/research/evaluating-chunking)

? Un morceau dit : « Il est possible jusqu'à 13 h. » Quel est le problème ?
- Il est trop long | Au contraire.
+ On ne sait pas de quoi il parle | Ajoute le titre, ou garde la phrase d'avant.
- Il manque l'heure | Elle y est. C'est le sujet qui manque.

? Que fais-tu en premier pour juger ton découpage ?
+ J'ouvre dix morceaux au hasard et je les lis | En cinq minutes, tu vois les en-têtes répétés et les tableaux cassés.
- Je change de base vectorielle | Elle rangera les mêmes mauvais morceaux.
- Je prends les plus grands possibles | Le bon passage serait noyé.

? « Chercher petit, donner grand », ça veut dire…
- prendre un petit modèle, puis un grand | Ici, on parle de morceaux de texte.
- donner toutes les pages au modèle | Seulement la section autour du bon morceau.
+ trouver avec un morceau précis, puis donner au modèle la section qui l'entoure | On a la précision et le contexte.

# hybrid-search
title: Mots et sens : la recherche hybride
short: Les vecteurs comprennent le sens, les mots trouvent les noms exacts. Ensemble, puis triés par un deuxième modèle, ils sont bien meilleurs.

Un client écrit : « erreur E-4012 sur la serrure ». La recherche par sens ramène trois pages sur les serrures, dont aucune sur E-4012. La recherche par mots la trouve du premier coup. L'inverse arrive aussi souvent. Alors on fait les deux.

```flow
person: La question
tool: Recherche par mots -- BM25 | tool: Recherche par sens -- vecteurs
code: Fusion des deux listes -- 50 candidats
model: Reranking -- un modèle les relit et les trie
model: Réponse -- avec les 5 meilleurs
```

## BM25, la recherche par mots

C'est la formule derrière la plupart des moteurs de recherche. Trois idées : un mot rare compte plus qu'un mot courant ; le voir deux fois, c'est mieux, mais pas deux fois mieux ; une longue page ne doit pas gagner parce qu'elle est longue. En vingt lignes :

@code search.py | class BM25 | if __name__

## Fusionner

Les scores des deux recherches ne se comparent pas : l'un va de 0 à 1, l'autre de 0 à 30. On ne regarde donc que les **rangs**. Premier d'une liste : 1/61 point. Deuxième : 1/62. On additionne. C'est la fonction `fuse`, qu'on appelle *reciprocal rank fusion*.

## Trier : le reranking

La recherche est rapide mais approximative. Un **reranker** est un modèle plus lent qui lit la question **et** le passage ensemble, et donne une note. On lui passe 50 candidats, on garde les 5 meilleurs. C'est souvent l'amélioration qui rapporte le plus pour une journée de travail.

## Réécrire la question

« Et pour le chien ? » ne se cherche pas tel quel. Avant de chercher, fais-la réécrire avec l'historique : « Les chiens sont-ils acceptés dans le studio ? ». Pour une question à plusieurs volets, fais plusieurs recherches.

!job L'ordre qui marche : d'abord BM25 (une heure de travail), mesure ; puis les vecteurs, mesure ; puis le reranking, mesure. Arrête-toi quand le gain ne vaut plus la complexité. Parfois, c'est après la première étape.

@links
- [L'article d'origine sur la fusion des rangs](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval) : les gains mesurés étape par étape.

? Quelle recherche trouve le mieux la référence « E-4012 » ?
+ La recherche par mots | Une référence n'a pas de sens, elle a une orthographe.
- La recherche par vecteurs | Elle ramène volontiers E-4021, qui lui « ressemble ».
- Les deux se valent | Pas sur les codes et les noms propres.

? Recherche par mots et par vecteurs : pourquoi fusionner les rangs plutôt que les scores ?
- C'est plus rapide | La vitesse est la même.
+ Les deux scores ne sont pas sur la même échelle | Un rang, lui, veut dire la même chose partout.
- Les scores sont secrets | On les a, mais ils ne se comparent pas.

? Que fait un reranker ?
- Il recalcule tous les vecteurs | Il ne touche pas à l'index.
- Il écrit la réponse | Ça vient après.
+ Il relit la question avec chaque candidat, et les trie mieux | Trop lent pour un million de pages, parfait pour cinquante.

# rag
title: Le RAG : répondre avec des preuves
short: Chercher les bonnes pages, les donner au modèle, lui demander de répondre avec elles et de citer. Et surtout : le laisser dire qu'il ne sait pas.

**RAG** veut dire *retrieval-augmented generation* : une génération appuyée sur une recherche. C'est la façon la plus courante de faire répondre un modèle sur des documents qu'il n'a jamais vus.

```flow
person: Une question
tool: Chercher -- les meilleures pages
model: Répondre -- avec ces pages, rien d'autre
code: Vérifier -- les sources existent
person: Une réponse -- avec ses sources
```

## En entier, en 40 lignes

@code rag.py

Regarde la deuxième ligne du prompt, celle sur le prix. Elle n'y était pas au début, et voici ce que qwen répondait :

```out
Can I leave at 1 pm? {'sources': ['G1'], 'answered': True, 'answer': 'Yes, you can leave at 1 pm.'}
```

C'est vrai, mais il manque les 15 euros et la demande à faire la veille. Le client partira à 13 h et découvrira le supplément. Notre test l'a attrapé : 0 sur 3 à cette question. On a ajouté **une phrase**, et le score total est passé de 6 sur 9 à 9 sur 9. C'est ça, le quotidien du métier.

## Les choix qui comptent

- **Citer.** Chaque affirmation vient d'une page, avec son identifiant. Et le code vérifie que cette page faisait bien partie de celles qu'on a données.
- **Avoir le droit de ne pas savoir.** Le champ `answered` est là pour ça. Quand la réponse n'est pas dans les pages, on passe la main.
- **Peu de pages, mais bonnes.** Cinq passages utiles valent mieux que trente au hasard.
- **La date.** Deux pages se contredisent ? Donne leur date et dis au modèle de croire la plus récente.

## Où ça casse

| Symptôme | Cause la plus fréquente |
|---|---|
| « Je ne sais pas », alors que la page existe | La recherche ne l'a pas trouvée |
| Une réponse à moitié juste | Le passage était coupé en deux |
| Une réponse fausse, avec la bonne page sous les yeux | Consignes floues, ou trop de pages |
| Un ancien tarif | L'index n'est pas à jour |
| Une réponse sur un autre client | Le filtre manque |

Regarde toujours **d'abord ce que la recherche a rendu**. Le plus souvent, le modèle a fait ce qu'il pouvait avec les mauvaises pages.

!trap Les pages trouvées sont du texte écrit par d'autres. Si n'importe qui peut en ajouter une, n'importe qui peut donner des ordres à ton agent. Marque-les comme des données et ne leur accorde aucun droit.

@links
- [L'article d'origine du RAG](https://arxiv.org/abs/2005.11401)
- [Citations, doc Claude](https://platform.claude.com/docs/en/build-with-claude/citations)

? L'assistant répond « je ne sais pas », alors que la page existe. Où regardes-tu d'abord ?
- Le prompt | Il n'y peut rien si la page n'est pas arrivée.
+ La liste des pages rendues par la recherche | Si la bonne n'y est pas, le problème est avant le modèle.
- La taille du modèle | Un plus gros n'inventera pas la page manquante.

? Pourquoi vérifier par le code les sources que cite le modèle ?
+ Le modèle peut citer un identifiant qu'on ne lui a jamais donné | Une source inventée est pire que pas de source.
- Pour faire plus court | Ça ajoute une ligne, au contraire.
- Le modèle ne sait pas citer | Il sait, mais il se trompe parfois.

? Que faire quand la réponse n'est dans aucune page ?
- Laisser le modèle répondre avec ce qu'il sait | Il inventera un horaire très crédible.
- Rendre une page au hasard | Le client sera moins aidé qu'avec un aveu honnête.
+ Le dire, et passer la question à une personne | C'est une bonne réponse. Prévois-la dans ton schéma.

# agentic-search
title: Laisser l'agent chercher
short: Au lieu d'une seule recherche avant de répondre, l'agent cherche, lit, reformule et recommence. Plus lent, mais il s'en sort sur les questions difficiles.

« Est-ce que les clients qui ont eu une panne de chauffage en janvier sont revenus ? » Aucune page ne contient la réponse. Il faut trouver les pannes, puis les clients, puis leurs séjours suivants. Un RAG classique fait *une* recherche et répond avec ce qu'il a. Un agent en fait dix.

## La même chose, avec une boucle

Donne au modèle un outil `search(query)` et un outil `open(page)`. Il cherche, lit, comprend qu'il lui manque un nom, relance avec ce nom. C'est la boucle que tu connais, appliquée à des documents. On parle de **recherche agentique**, ou *agentic RAG*.

| | Une recherche, puis la réponse | L'agent cherche |
|---|---|---|
| Question simple | Rapide, peu cher | Trop pour ce que c'est |
| Question en plusieurs étapes | Échoue souvent | C'est fait pour |
| Délai | Une à trois secondes | Dix secondes à plusieurs minutes |
| Coût | Fixe | Variable, à plafonner |

## Pas toujours besoin de vecteurs

Les agents qui codent cherchent souvent avec de simples commandes : lister les fichiers, chercher un mot avec `grep`, ouvrir le bon. Pas d'index à construire, rien de périmé. Quand la première recherche rate, l'agent essaie un autre mot, comme toi. Sur des millions de documents ou des textes où les mots varient, un bon moteur redevient indispensable.

## Les graphes

Pour des questions sur des *relations* (« quels fournisseurs dépendent de cette usine ? »), certains construisent un graphe : des entités reliées entre elles. **GraphRAG** en est l'exemple le plus connu. C'est puissant, mais long à construire et à tenir à jour. Commence sans, et regarde si tes questions le réclament vraiment.

## Aider l'agent à bien chercher

- Un résultat de recherche contient **un titre, une date et un extrait**, pas la page entière.
- Une recherche vide dit quoi essayer : « aucun résultat pour *chaudière*, essaie *chauffage* ».
- Une limite de recherches, et la consigne de **répondre avec ce qu'il a** en disant ce qui manque.

!job Beaucoup de produits combinent les deux : une recherche simple d'abord, et si rien de convaincant ne sort, on passe la question à l'agent. La plupart des questions restent rapides.

@links
- [Un système de recherche à plusieurs agents](https://www.anthropic.com/research/multi-agent-research-system)
- [GraphRAG](https://microsoft.github.io/graphrag/)

? Quelle question réclame une recherche agentique ?
- « À quelle heure est le départ ? » | Une seule page, une seule recherche.
- « Quel est le code du wifi ? » | Pareil.
+ « Les clients qui ont eu une panne sont-ils revenus ? » | Chaque recherche dépend du résultat de la précédente.

? Pourquoi un agent qui code peut-il se passer d'index vectoriel ?
+ Il cherche un mot, regarde, et recommence avec un autre | Les fichiers sont là, à jour, et il peut faire plusieurs essais.
- Il connaît déjà le code par cœur | Il ne l'a jamais vu.
- Les vecteurs ne marchent pas sur du code | Ils marchent, mais on peut souvent s'en passer.

? L'agent a fait 15 recherches sans trouver. Que doit-il faire ?
- Continuer jusqu'à trouver | Ça peut ne jamais arriver, et chaque essai coûte.
+ Répondre avec ce qu'il a, et dire ce qui manque | Une réponse partielle et honnête est utile.
- Donner la réponse la plus probable | C'est inventer, avec 15 recherches de retard.

# measure-search
title: Mesurer sa recherche
short: Note la recherche et la réponse séparément. Cinquante questions avec leurs bonnes pages suffisent pour savoir ce qui progresse.

« Ça a l'air mieux. » Tu changes le découpage, tu essaies trois questions, tu es content. Le lendemain, un collègue en essaie trois autres. Pour en sortir, il faut des chiffres, et **deux jeux de chiffres** : un pour la recherche, un pour la réponse.

## Le jeu de questions

Cinquante lignes, à la main, avec de vraies questions si tu en as :

```json
{"question": "On peut partir à 13 h ?", "pages": ["G1"], "facts": ["13 h", "15 euros", "la veille"]}
{"question": "Il y a une piscine ?", "pages": [], "facts": []}
```

Garde des questions **sans réponse** : c'est là qu'on voit si l'assistant invente.

## Noter la recherche

- **Rappel à k** (*recall@k*) : parmi les bonnes pages, combien sont dans les k premières ? C'est le chiffre le plus important. Une page absente ne sera jamais lue.
- **Précision à k** : parmi les k premières, combien sont bonnes ? Trop bas, et le modèle se noie.
- **MRR** : la bonne page est-elle en tête ? 1 si elle est première, 1/2 si deuxième, 1/3 si troisième, et on fait la moyenne.

```py
def recall(found, right, k=5):
    return len(set(found[:k]) & set(right)) / len(right)

def reciprocal_rank(found, right):
    return next((1 / rank for rank, page in enumerate(found, 1) if page in right), 0)
```

Ces calculs ne coûtent rien et se lancent en une seconde. Tu peux donc essayer vingt réglages dans l'après-midi.

## Noter la réponse

Trois questions, de préférence avec un [[llm-judge|modèle juge]] vérifié par une personne :

1. **Fidèle** : tout ce qui est écrit est-il dans les pages ?
2. **Complète** : les informations attendues y sont-elles ?
3. **À propos** : répond-elle à la question posée ?

## Lire le résultat

| Recherche | Réponse | Ce qu'il faut travailler |
|---|---|---|
| Mauvaise | Mauvaise | Découpage, recherche hybride, reranking |
| Bonne | Mauvaise | Consignes, nombre de pages, modèle |
| Mauvaise | Bonne | Méfiance : le modèle répond de mémoire |

La dernière ligne surprend toujours. Une réponse juste sans la bonne page est un coup de chance qui ne durera pas.

@links
- [Ragas](https://docs.ragas.io) : ces mesures, prêtes à l'emploi.
- [Évaluer un RAG, par Hugging Face](https://huggingface.co/learn/cookbook/en/rag_evaluation)

? La bonne page n'est jamais dans les cinq premières. Quel chiffre le montre ?
+ Le rappel à 5 | Il compte les bonnes pages présentes dans les cinq premières.
- La fidélité de la réponse | Elle juge le texte, pas la recherche.
- La précision | Elle dit s'il y a du bruit, pas ce qui manque.

? La recherche est bonne et la réponse mauvaise. Que travailles-tu ?
- Le découpage | Les bonnes pages arrivent déjà.
+ Les consignes, le nombre de pages données, ou le modèle | Le problème est après la recherche.
- La base vectorielle | Elle fait son travail.

? Pourquoi garder des questions sans réponse dans le jeu de test ?
- Pour l'agrandir | Ce n'est pas la quantité qui compte.
- Pour piéger les collègues | Presque : c'est l'assistant qu'on piège.
+ Pour voir s'il sait dire « je ne sais pas » | Sans elles, un assistant qui invente aurait une très bonne note.
