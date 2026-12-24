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

## Une matinée pour choisir le sien
Les classements publics mesurent des textes qui ne sont pas les tiens. Fais plutôt ceci : 50 questions réelles, le bon passage pour chacune, trois modèles d'embedding. Pour chaque question, le bon passage est-il dans les cinq premiers ? Un seul chiffre par modèle, sur tes textes.

Quatre détails changent parfois plus que le choix du modèle :

- certains veulent un mot devant (« query: », « passage: »). L'oublier fait chuter les résultats ;
- un texte plus long que la limite est coupé, **sans prévenir** ;
- des vecteurs plus courts prennent moins de place, pour une perte souvent faible ;
- changer de modèle oblige à **tout** recalculer : deux modèles ne parlent pas la même langue.

!try Pour la recherche, « L'appartement accepte les chiens » et « L'appartement n'accepte pas les chiens » sont presque identiques. Pourquoi, et que faire ?

!answer Un embedding capte surtout le **sujet**, et les deux parlent de chiens et d'appartement. La négation pèse peu. Il ne faut donc pas lui demander de trancher : la recherche ramène les deux passages, et c'est le modèle, en les lisant, qui répond. Pour un oui ou non important, garde un vrai champ `pets_allowed` et filtre dessus.

@links
- [MTEB](https://huggingface.co/spaces/mteb/leaderboard) : le classement des modèles d'embeddings, par langue et par tâche.
- [Sentence Transformers](https://sbert.net) : la bibliothèque Python pour en faire tourner chez toi.
- [Embeddings, doc Gemini](https://aistudio.google.com/docs/embeddings) : un modèle d'embeddings par API, avec ses réglages.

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

## Régler un index approché
Un index approché est rapide parce qu'il ne regarde pas tout. L'un des plus courants, **HNSW**, ressemble à un réseau de routes : des autoroutes entre grandes zones, puis des routes, puis des rues. On part de l'autoroute et on se rapproche.

Il a surtout un bouton : combien de voisins explorer pendant la recherche. Plus haut, on retrouve mieux, et on attend plus. Pour le régler, prends 200 questions, calcule la **vraie** réponse avec une recherche exacte, et compare. « L'index retrouve 97 % des vrais voisins en 8 ms » est une phrase d'ingénieur.

Et sous environ cent mille vecteurs, une recherche exacte est souvent assez rapide. Pas d'index, pas de réglage, aucun oubli.

!try Tu filtres sur « studio B-204 », puis tu demandes les dix plus proches. L'index te rend deux résultats, alors qu'il en existe trente. Pourquoi ?

!answer L'index a d'abord cherché les plus proches **parmi tous** les studios, puis enlevé ceux qui ne vont pas. Il n'en restait que deux. Solutions : une base qui filtre pendant la recherche, un index par client quand ils sont gros, ou une recherche exacte sur le petit groupe déjà filtré. Trente lignes, ça se compare en un clin d'œil.

@links
- [pgvector](https://github.com/pgvector/pgvector)
- [Qdrant, les filtres](https://qdrant.tech/documentation/search/filtering/)
- [Faiss](https://github.com/facebookresearch/faiss) : la bibliothèque de Meta pour chercher vite parmi des millions de vecteurs.
- [Chroma](https://docs.trychroma.com) : une base de vecteurs simple à lancer sur son ordinateur.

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

## Regarder ses morceaux
Personne ne le fait, et c'est là que se cachent la moitié des problèmes. Affiche trente morceaux au hasard et lis chacun **seul**, comme si tu ne savais rien du document. Est-ce que ça veut dire quelque chose ?

Tu verras des morceaux qui commencent par « Il est donc interdit de… » sans dire quoi. Un tableau coupé, avec des chiffres sans titre de colonne. Un pied de page répété cent fois. Une table des matières, championne de toutes les recherches parce qu'elle contient tous les mots.

Pour chacun, un remède simple : ajouter le titre de la section devant, garder un tableau entier, supprimer ce qui se répète.

!try Un contrat de 40 pages a des articles numérotés, qui se renvoient les uns aux autres (« sous réserve de l'article 12 »). Comment le découper ?

!answer Un article par morceau, quelle que soit la longueur, avec le titre du contrat et du chapitre devant. Note les renvois dans une information à côté : `refers_to: [12]`. Quand on trouve l'article 5, on ajoute l'article 12 au contexte. Couper tous les 500 tokens séparerait la règle de son exception, ce qui est la pire erreur possible sur un contrat.

@links
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval) : la méthode et ses chiffres.
- [Évaluer le découpage, par Chroma](https://www.trychroma.com/research/evaluating-chunking)
- [Text splitters, doc LangChain](https://docs.langchain.com/oss/python/integrations/splitters) : les découpages tout prêts, par type de document.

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

# data-pipeline
title: Alimenter la recherche, et la garder à jour
short: Lire, nettoyer, découper, ranger, puis recommencer chaque nuit. Un assistant qui cite un tarif de l'an dernier a un problème de tuyauterie, pas de modèle.

Le nouveau tarif est en ligne depuis lundi. Jeudi, l'assistant cite encore l'ancien. On change le prompt, on change le modèle. Rien. Le vrai coupable : personne n'a relancé l'indexation. Dans un vrai projet de [[rag|RAG]], la moitié du travail est là.

## La chaîne

```flow
data: Les sources -- dossiers, wiki, tickets, base
code: Extraire -- du texte propre, avec ses titres
code: Découper -- et noter d'où ça vient
model: Calculer les vecteurs
data: L'index -- avec les droits et la date
```

On appelle ça un pipeline d'**ingestion**, ou un **ETL** (*extract, transform, load*). Le mot est ancien, le métier aussi : profite de ce que les ingénieurs data savent déjà.

## Extraire : le vrai travail

| Source | Le piège | Le remède |
|---|---|---|
| PDF | Deux colonnes lues comme une seule, tableaux en bouillie | Un outil qui comprend la page, comme Docling |
| Page scannée | Pas de texte du tout | De la reconnaissance de caractères (OCR), et une relecture des nombres |
| Wiki, site | Menus et pieds de page répétés partout | Garder le contenu principal |
| Mails, tickets | Cinq fois la même conversation citée | Garder le dernier message utile |
| Tableur | Des lignes sans leur en-tête | Une phrase par ligne, ou [[ask-a-database|une base]] |

Ouvre vingt résultats au hasard et lis-les. C'est la meilleure heure du projet.

## Mettre à jour sans tout refaire

Calculer les vecteurs de dix mille pages chaque nuit coûte pour rien quand trois ont changé. On garde une **empreinte** de chaque document, et on compare.

@code sync_documents.py | def sync | if __name__

```out
first day  {'added': 3, 'changed': 0, 'removed': 0, 'same': 0}
second day {'added': 0, 'changed': 1, 'removed': 1, 'same': 1}
a guest reads ['A late check-out costs 20 euros.']
```

Trois choses à remarquer :

- **`removed`**. L'oubli le plus courant. Un document supprimé à la source doit disparaître de l'index, sinon l'assistant le citera pendant des années.
- **`readers`**. Les droits voyagent *avec* le document. Et on filtre **avant** de chercher : la fiche des salaires n'arrive jamais jusqu'au modèle.
- Le même programme peut tourner dix fois de suite sans rien abîmer.

## Quand le lancer ?

La nuit, si une journée de retard ne gêne personne. À chaque changement, si la source sait prévenir (un *webhook*). Au moment de la question, pour ce qui bouge sans arrêt : un stock ou un prix ne va pas dans un index, il se lit avec un outil. Pour enchaîner et surveiller tout ça, les équipes utilisent souvent Airflow, Dagster ou Prefect. Une tâche planifiée suffit pour commencer.

## Le surveiller comme un produit

Quatre chiffres : combien de documents, l'âge du plus ancien, combien ont échoué cette nuit, combien de morceaux vides. Un fichier illisible va dans un dossier « à regarder », il ne bloque pas les autres. Et si 40 % des documents disparaissent d'un coup, on s'arrête et on demande : c'est sans doute la source qui est en panne.

!trap Changer de modèle de vecteurs oblige à **tout** recalculer : les anciens et les nouveaux ne se comparent pas. Prépare le nouvel index à côté, teste-le, puis bascule.

## Garder le chemin de chaque phrase
Un client conteste une réponse. Tu dois pouvoir remonter : cette phrase vient de ce morceau, de cette page, de cette **version** du fichier, lue tel jour. Sans ce fil, chaque plainte devient une enquête.

Range donc avec chaque morceau : l'adresse de la source, sa version, la date de lecture, la version de ton programme de découpage, et **qui a le droit de le lire**. Ce dernier point est souvent oublié : un document confidentiel, une fois découpé, se retrouve dans les réponses de tout le monde.

Et quand tu améliores ton découpage, construis le nouvel index **à côté** de l'ancien. Compare-les sur tes questions, bascule, garde l'ancien une semaine.

!try La nuit dernière, l'import a lu 0 document, sans erreur. Ce matin, le programme a conclu que tous avaient été supprimés, et a vidé l'index. Comment l'éviter ?

!answer Une règle de bon sens avant toute suppression : si plus de 10 % des documents disparaissent d'un coup, on n'efface rien et on prévient quelqu'un. Un dossier vide est bien plus souvent une panne de connexion qu'un vrai ménage. Et marque comme supprimé au lieu de supprimer : revenir en arrière prend alors une minute.

@links
- [Docling](https://docling-project.github.io/docling/) : transformer des PDF, Word et images en texte bien rangé. Libre.
- [Unstructured](https://docs.unstructured.io) : la même idée, avec beaucoup de connecteurs.
- [Dagster](https://docs.dagster.io) et [Airflow](https://airflow.apache.org/docs/) : enchaîner, relancer et surveiller.

? L'assistant cite un document supprimé il y a six mois. Où est le bug ?
- Dans le modèle, qui s'en souvient | Il n'a rien retenu, il l'a lu ce matin.
+ Dans l'ingestion, qui n'efface jamais | Elle ajoute les nouveautés et oublie de retirer.
- Dans le prompt | Aucune consigne ne corrige un index périmé.

? Où vérifier que Paul a le droit de lire une fiche ?
+ Dans l'index, avant la recherche | Ce qui n'est pas trouvé ne peut pas fuiter.
- Dans le prompt : « ne montre pas les salaires » | Il les a déjà lus, et il peut se faire piéger.
- Après la réponse, en la relisant | Trop tard, et facile à rater.

? Une nuit, 40 % des documents ont disparu de la source. Que doit faire le pipeline ?
- Tout effacer, il suit la source | Demain, l'assistant ne saurait plus rien.
- Ignorer et ne rien dire | Le problème durerait des semaines.
+ S'arrêter et prévenir quelqu'un | Un changement aussi gros est presque toujours une panne.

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

## Pourquoi fusionner des rangs, pas des notes
La recherche par mots donne une note comme 14,2. Celle par le sens, 0,83. Les additionner n'a aucun sens : ce ne sont pas les mêmes unités. La fusion par **rang** contourne le problème : premier ici, troisième là.

```py
def fuse(*rankings, k=60):
    scores = {}
    for ranking in rankings:
        for place, item in enumerate(ranking, 1):
            scores[item] = scores.get(item, 0) + 1 / (k + place)
    return sorted(scores, key=scores.get, reverse=True)

print(fuse(["a", "b", "c"], ["c", "a", "d"]))  # ['a', 'c', 'b', 'd']
```

`a` gagne : bien placé des deux côtés. Le nombre 60 adoucit l'écart entre le premier et le deuxième, pour qu'une seule liste ne décide pas de tout.

!try Ta recherche hybride est moins bonne que la recherche par le sens seule. Comment est-ce possible ?

!answer La recherche par mots ramène peut-être du bruit : un texte français sans traitement des accents ou des pluriels, ou des mots trop courants. La fusion lui donne la moitié des voix. Mesure chacune à part, puis répare la plus faible, ou donne-lui moins de poids. Ajouter une méthode n'améliore rien toute seule.

@links
- [L'article d'origine sur la fusion des rangs](https://cormack.uwaterloo.ca/cormacksigir09-rrf.pdf)
- [Contextual retrieval](https://www.anthropic.com/research/contextual-retrieval) : les gains mesurés étape par étape.
- [Hybrid search, Elastic](https://www.elastic.co/docs/solutions/search/hybrid-search) : la même recette dans un moteur de recherche très répandu.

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

## Quand la réponse est fausse, où chercher ?
Suis la question comme un colis, et arrête-toi au premier endroit où ça casse :

1. **La réponse est-elle dans les documents ?** Sinon, aucun réglage n'y fera rien.
2. **Est-elle dans un morceau lisible ?** Regarde le découpage.
3. **Ce morceau est-il trouvé ?** Regarde la recherche.
4. **Est-il dans le contexte, et bien placé ?** Regarde le tri et le nombre.
5. **Le modèle s'en est-il servi ?** Alors seulement, regarde le prompt.

La plupart des gens commencent par l'étape 5, parce que c'est la plus facile à modifier. Compte tes échecs par étape sur trente questions : tu sauras où passer ta semaine.

!try La question est « Peut-on arriver à minuit ? ». Le guide dit « Arrivée de 15 h à 22 h ». L'agent répond « Je n'ai pas trouvé ». Quelle étape ?

!answer Vérifie d'abord l'étape 3 : « minuit » et « 15 h à 22 h » ne se ressemblent pas forcément pour la recherche. Si le morceau est bien trouvé, c'est l'étape 5 : la consigne « réponds seulement si c'est écrit » est prise trop au pied de la lettre. Précise : « tu peux déduire ce qui suit directement du texte ». Puis revérifie qu'il n'invente pas ailleurs.

@links
- [L'article d'origine du RAG](https://arxiv.org/abs/2005.11401)
- [Citations, doc Claude](https://platform.claude.com/docs/en/build-with-claude/citations)
- [Advanced RAG, Hugging Face](https://huggingface.co/learn/cookbook/en/advanced_rag) : un RAG complet en Python, étape par étape.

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

## Savoir quand s'arrêter de chercher
Un agent qui cherche a deux défauts opposés. Il s'arrête à la première page, qui avait tort. Ou il cherche encore quand il a déjà la réponse.

Fais-lui écrire un petit carnet pendant la recherche : ce que je dois trouver, ce que j'ai trouvé et **où**, ce qui manque, ce qui se contredit. À chaque tour, la question devient simple : la case manquante vaut-elle une recherche de plus ?

Pour les faits importants, demande deux sources **indépendantes**. Attention : dix articles qui recopient le même communiqué comptent pour une seule source. Remonter à l'origine, l'étude, la loi, l'annonce officielle, vaut mieux que d'accumuler.

!try Deux sources sérieuses se contredisent sur un chiffre. Que doit faire l'agent ?

!answer Pas la moyenne, et pas choisir en silence. D'abord regarder si elles parlent de la même chose : même année, même pays, même définition ? C'est l'explication la plus fréquente. Sinon, donner les deux, avec leur date et leur origine, et dire laquelle semble la plus proche de la source première. « Je ne peux pas trancher » est une vraie réponse.

@links
- [Un système de recherche à plusieurs agents](https://www.anthropic.com/research/multi-agent-research-system)
- [GraphRAG](https://microsoft.github.io/graphrag/)
- [Self-RAG](https://arxiv.org/abs/2310.11511) : un modèle qui décide lui-même s'il doit chercher.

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

# ask-a-database
title: Interroger une base en français
short: Le modèle écrit du SQL sans effort. Le danger n'est pas l'erreur affichée, c'est la requête qui marche et qui donne un chiffre faux.

« Combien d'argent reste-t-il à recevoir ? » La réponse n'est dans aucun document. Elle est dans une table, et il faut l'additionner. Pour les chiffres, on ne cherche pas un passage : on pose une question à la base. C'est le **text-to-SQL**.

## Le montage

```flow
person: Une question
model: Écrit une requête -- avec le schéma sous les yeux
code: La lance -- en lecture seule, avec des limites
model: Corrige -- si la base renvoie une erreur
person: Le chiffre, et la requête pour vérifier
```

@code ask_database.py | def run | if __name__

Regarde où sont les protections : dans la **base**. Même si quelqu'un piège le modèle, `DELETE` répond `not authorized`. En production, ajoute un compte en lecture seule et une copie de la base, pour ne pas ralentir la vraie.

## Le chiffre faux

On a posé la question à un petit modèle, avec la table telle quelle : un prix, et une colonne `paid` à 0 ou 1. Voici un de ses essais :

```sql
SELECT flat, SUM(price - paid) AS remaining_amount
FROM bookings GROUP BY flat;
```

Il a soustrait 1 du prix. La requête est valide, la base ne dit rien, et le studio affiche 449 euros à recevoir au lieu de 180. Personne ne le remarquera.

Expliquer mieux la colonne n'a pas suffi. Ce qui a aidé, c'est une **vue** : la même table, avec des noms qui ne laissent pas de doute.

```sql
CREATE VIEW stays AS SELECT id, flat, guest, arrives,
  price * paid AS money_received,
  price * (1 - paid) AS money_missing
FROM bookings;
```

Sur cinq questions, ce petit modèle a eu bon **une fois** avec la table, **trois fois** avec la vue. Un grand modèle fait mieux, mais la leçon reste : on améliore d'abord ce qu'il lit. Les entreprises appellent ça une **couche sémantique** : un endroit où « chiffre d'affaires » a une définition, et une seule.

## Avec deux cents tables

- **Montre-lui peu de choses.** Cherche d'abord les cinq tables utiles, puis donne leur schéma.
- **Donne des exemples** : dix questions avec leur bonne requête. C'est ce qui aide le plus.
- **Explique les valeurs** : « `status` vaut `C` pour confirmé, `X` pour annulé ».
- **Un outil par question fréquente.** `revenue_by_month(year)` a toujours raison. Garde le SQL libre pour le reste.

## Dire la vérité sur la réponse

Affiche la requête, ou une phrase qui la résume : « J'ai additionné les séjours non payés, annulations exclues. » C'est souvent là que la personne dit « ah non, compte-les aussi ».

!trap Ton test ne doit pas comparer les requêtes, car deux écritures différentes peuvent être justes. Il compare les **résultats**, sur une petite base dont tu connais les réponses par cœur.

## Un dictionnaire pour les mots de la maison
« Combien de clients actifs ce mois-ci ? » Actif, c'est connecté ? Qui a payé ? Et le mois, à quelle heure commence-t-il ? Dans une entreprise, trois personnes donnent trois chiffres, et chacune a raison selon sa définition.

Écris ces définitions **une seule fois**, avec les gens concernés, sous forme de vues dans la base : `active_customers`, `monthly_revenue`. L'agent lit les vues, pas les tables brutes. On appelle ça une **couche sémantique**.

Le bénéfice dépasse l'IA : les tableaux de bord et les humains utilisent enfin la même définition. Et tu peux tester : la vue est du SQL fixe, relu une fois pour toutes.

!try L'agent répond « 1 284 € de revenus en mars ». Que doit-il ajouter pour qu'on puisse lui faire confiance ?

!answer La définition utilisée (« réservations payées, sans les remboursements »), la période exacte, l'heure de lecture des données, et la requête, repliée mais visible. Avec ça, une comptable repère en dix secondes que les taxes sont comprises. Sans ça, elle doit te croire, et elle aura raison de ne pas le faire.

@links
- [L'autorisation dans SQLite](https://www.sqlite.org/c3ref/set_authorizer.html) : refuser une action dans la base elle-même.
- [La sécurité par ligne, PostgreSQL](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) : chacun ne voit que ses lignes.
- [BIRD](https://bird-bench.github.io) : un banc d'essai connu du text-to-SQL, pour mesurer où en sont les modèles.

? Une requête s'exécute sans erreur. Que sais-tu ?
- Que le chiffre est juste | Elle peut soustraire 1 du prix et rester valide.
+ Que la syntaxe est bonne, rien de plus | Le sens se vérifie avec des cas dont on connaît la réponse.
- Que le modèle a compris la question | Il a peut-être compris autre chose.

? Le modèle se trompe souvent sur une colonne mal nommée. Le meilleur remède ?
+ Une vue avec des noms clairs | On corrige ce qu'il lit, pour toutes les questions à la fois.
- « Fais très attention » dans le prompt | Il fait déjà de son mieux avec ce qu'il lit.
- Plus d'essais jusqu'à ce que ça passe | Une réponse fausse passe du premier coup.

? Où mets-tu l'interdiction d'effacer ?
- Dans le prompt | Un texte piégé peut la contourner.
- Dans un message à l'équipe | Le modèle ne lit pas vos messages.
+ Dans les droits de la base | Elle refuse, quoi que demande le modèle.

# knowledge-graphs
title: Suivre les liens : les graphes
short: Certaines réponses ne sont dans aucun passage : elles sont dans les relations entre plusieurs. Un graphe sert à ça, et il coûte assez cher pour bien y réfléchir.

« L'ascenseur du 12 est en panne. Qui faut-il prévenir ? » Une fiche parle de l'ascenseur. Une autre dit que le loft est au 12. Une troisième, que Nora dort au loft. Aucune ne contient la réponse. Il faut **suivre les liens**, un par un.

## Des points et des flèches

Un **graphe de connaissances** range des choses et leurs relations :

```flow
data: L'ascenseur
data: L'immeuble du 12 -- il l'utilise
data: Le loft -- il est dans l'immeuble
person: Nora et Mia -- elles y dorment
```

La recherche par le sens trouve ce qui *ressemble* à la question. Un graphe trouve ce qui y est *relié*. Nora ne ressemble pas du tout à un ascenseur.

## Commence sans base spéciale

Une table avec trois colonnes et une requête qui se rappelle elle-même font déjà le travail :

```sql
WITH RECURSIVE touched(name, steps) AS (
  SELECT 'lift', 0
  UNION
  SELECT links.a, steps + 1 FROM links JOIN touched ON links.b = touched.name
  WHERE steps < 4
)
SELECT name, steps FROM touched;
```

```out
lift 0 · building 12 1 · Loft 2 · Mia 3 · Nora 3
```

Une base de graphes comme **Neo4j** devient utile quand il y a des millions de liens, ou des questions à six étapes. Son langage s'appelle Cypher, et un modèle l'écrit comme il écrit du SQL, avec les [[ask-a-database|mêmes pièges]].

## Et GraphRAG ?

C'est une méthode publiée par Microsoft. Un modèle lit tous tes documents, en sort les personnes, les lieux et leurs liens, regroupe ce qui va ensemble, puis écrit un résumé de chaque groupe. On peut alors répondre à deux sortes de questions :

- **locales** : « Que sait-on de ce fournisseur ? » On part de lui et on regarde autour.
- **globales** : « Quels sont les grands thèmes de ces mille comptes rendus ? » On lit les résumés des groupes. Un RAG classique échoue là-dessus, car aucun passage ne parle de l'ensemble.

## Le prix

| | RAG classique | Graphe |
|---|---|---|
| Préparer | Un vecteur par morceau | Un modèle lit tout, parfois plusieurs fois |
| Mettre à jour | Facile | Délicat : un nom change, dix liens bougent |
| Se tromper | Un mauvais passage | « M. Martin » et « Paul Martin » : une personne ou deux ? |

La dernière case, savoir si deux noms désignent la même chose, est le vrai travail. Elle ne disparaît pas parce qu'un modèle s'en occupe.

## Comment décider

Prends trente vraies questions. Compte celles qui demandent de relier deux documents ou plus. Moins de cinq ? Reste au RAG, avec une [[agentic-search|recherche en plusieurs étapes]] : l'agent suivra les liens lui-même. Beaucoup, et les liens existent déjà dans une base (clients, contrats, pièces) ? Utilise **ces liens-là** : ils sont justes, eux.

!job « Et pourquoi pas un graphe ? » est une question fréquente. Une bonne réponse commence par le nombre de questions qui en ont besoin.

## Mettre d'accord les noms
Dans tes documents, il y a « N. Martin », « Nora Martin », « Mme Martin » et « Nora ». Une personne, ou trois ? Tant que ce n'est pas réglé, ton graphe est faux : les liens partent de points différents.

Ce travail s'appelle la **résolution d'entités**. Dans l'ordre : comparer d'abord ce qui identifie vraiment, un mail, un numéro ; puis rapprocher les noms semblables ; puis demander à un modèle, avec le contexte ; et faire trancher les cas douteux par une personne.

Garde toujours la trace de **pourquoi** deux points ont été réunis. Une mauvaise fusion est pire qu'un doublon : elle donne à quelqu'un l'histoire d'un autre, et il faut pouvoir la défaire.

!try Deux clients s'appellent « Paul Durand », à Lille. Mails différents, même téléphone. Une ou deux personnes ?

!answer Tu ne peux pas le savoir, et c'est la bonne réponse. Ce peut être une personne avec deux mails, ou un père et son fils sur la même ligne. Ne fusionne pas : ajoute un lien « peut-être la même personne », avec la raison. L'agent peut alors demander, au lieu de lire la facture du père au fils.

@links
- [GraphRAG](https://microsoft.github.io/graphrag/) : la méthode, le code et ses modes de recherche.
- [Neo4j](https://neo4j.com/docs/) : la base de graphes la plus connue.
- [Graphiti](https://help.getzep.com/graphiti/getting-started/welcome) : un graphe qui retient *quand* une chose était vraie, pour la mémoire d'un agent.

? « Quels clients sont touchés par la panne de ce fournisseur ? » Pourquoi un RAG simple peine-t-il ?
- La question est trop longue | Sa longueur n'y change rien.
+ La réponse est répartie sur plusieurs fiches reliées | Aucune ne ressemble à la question à elle seule.
- Il lui faut un plus grand modèle | Un grand modèle ne lit que ce qu'on a trouvé.

? Tes contrats sont déjà reliés aux clients dans une base. D'où viennent les liens de ton graphe ?
- D'un modèle qui relit tous les PDF | Cher, et il se trompera parfois.
- De la recherche par le sens | Elle donne des ressemblances, pas des liens.
+ De la base, qui les connaît déjà | Ils sont exacts et déjà à jour.

? Deux questions sur trente ont besoin de relier des documents. Que fais-tu ?
+ Tu gardes le RAG et tu laisses l'agent chercher en plusieurs fois | Beaucoup moins de travail pour deux questions.
- Tu construis un graphe complet | Un gros chantier pour 7 % des cas.
- Tu ignores ces deux questions | L'agent peut souvent y répondre en deux recherches.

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

## Fabriquer le jeu de questions en une après-midi
Pas de vraies questions ? Commence ainsi : prends 50 morceaux au hasard, et demande à un modèle d'écrire, pour chacun, une question dont la réponse s'y trouve. Relis tout. Jette celles qui recopient les mots du texte : elles sont trop faciles, et personne ne parle comme ça.

Ajoute ensuite à la main ce qu'un modèle ne pense jamais à écrire : des fautes, des questions de trois mots, deux demandes en une, et dix questions **sans réponse** dans tes documents. Ces dernières mesurent si l'agent sait se taire.

Dès que de vraies personnes s'en servent, remplace petit à petit ces questions par les leurs.

!try Le bon passage est trouvé 92 fois sur 100 dans les cinq premiers, mais 55 fois seulement en première place. Est-ce grave ?

!answer Ça dépend de la suite. Si tu donnes cinq passages au modèle, 92 % compte, et le reste n'est qu'un peu de bruit. Si tu affiches un seul résultat à une personne, c'est mauvais. La bonne réponse : ajouter un reranking, qui remet les cinq dans l'ordre. C'est exactement son métier, et le gain se mesure tout de suite.

@links
- [Ragas](https://docs.ragas.io) : ces mesures, prêtes à l'emploi.
- [Évaluer un RAG, par Hugging Face](https://huggingface.co/learn/cookbook/en/rag_evaluation)
- [Evaluation measures, Wikipedia](https://en.wikipedia.org/wiki/Evaluation_measures_%28information_retrieval%29) : toutes les mesures d'une recherche, avec leurs formules.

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
