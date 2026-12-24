# tokens
title: Les tokens : ce que le modèle lit vraiment
short: Le modèle ne voit ni lettres ni mots, mais des morceaux de texte. Tu paies au morceau, et la place est comptée.

Demande à un modèle combien il y a de « r » dans « fraise ». S'il hésite, ce n'est pas qu'il est bête : il ne voit pas les lettres. Avant d'arriver au modèle, ton texte est découpé en morceaux, les **tokens**, et chaque morceau devient un numéro.

Voici de vrais comptes, mesurés avec qwen3.5:9b :

| Texte | Tokens |
|---|---|
| `hello` | 1 |
| `The invoice was paid yesterday.` | 6 |
| `La facture a été payée hier.` | 8 |
| `anticonstitutionnellement` | 4 |
| `12/24/2026` | 10 |
| 🎄 | 3 |
| Quatre espaces | 1 |
| `{"name": "read_mail", "arguments": {"id": 42}}` | 17 |

## Ce qu'on y apprend

- **Un mot fréquent tient en un token.** Un mot rare est coupé en morceaux.
- **Le français coûte un peu plus cher que l'anglais** pour dire la même chose, parce que les modèles ont vu plus d'anglais. D'autres langues coûtent bien plus.
- **Les chiffres et la ponctuation mangent de la place.** Une date : dix tokens. Un gros JSON plein d'accolades et de guillemets : beaucoup.
- **Chaque modèle a son découpage.** Un compte fait pour l'un ne vaut pas pour l'autre.

Pour une estimation à la louche : quatre caractères par token en anglais, un peu moins en français. Pour un vrai compte, lis le nombre que l'API te rend après chaque appel, ou utilise l'outil de comptage du fournisseur.

## Le prix

Les fournisseurs affichent un prix par million de tokens, et il y en a deux : l'**entrée** (ce que le modèle lit) et la **sortie** (ce qu'il écrit), souvent cinq fois plus chère. Pour un agent, c'est pourtant l'entrée qui domine : il relit toute la conversation à chaque étape.

```py
def price(read, written, price_in, price_out):  # les prix sont par million
    return (read * price_in + written * price_out) / 1_000_000

price(40_000, 500, 1.0, 5.0)  # 0.0425 : la lecture fait 94 % de la note
```

!trap « Réponds en moins de mots » fait baisser la petite moitié de la facture. Si ton agent coûte cher, regarde d'abord ce qu'il relit : règles interminables, descriptions d'outils, vieux résultats jamais retirés.

@links
- [Tokenizer d'OpenAI](https://platform.openai.com/tokenizer) : colle un texte, vois les morceaux.
- [Le cours de Hugging Face sur les tokenizers](https://huggingface.co/learn/llm-course/fr/chapter6/1) : comment on les fabrique, en français.

? Pourquoi un modèle peut-il se tromper en comptant les lettres d'un mot ?
- Il n'a jamais appris à compter | Il compte plutôt bien des choses qu'il peut voir.
+ Il reçoit des morceaux de mots, pas des lettres | Le mot « fraise » est un ou deux numéros pour lui. Les lettres n'y sont plus.
- Il lit trop vite | La vitesse n'a rien à voir.

? Un agent de vingt étapes coûte trop cher. Où regardes-tu d'abord ?
- La longueur de ses réponses | C'est la petite partie, même si chaque token y est plus cher.
+ Ce qu'il relit à chaque étape | Les règles, les outils et l'historique sont relus vingt fois.
- La langue de l'interface | Ça joue un peu, mais rien à côté des relectures.

? Tu as compté 1 000 tokens avec le modèle A. Combien pour le modèle B ?
- 1 000 aussi | Chaque famille de modèles a son propre découpage.
+ Il faut recompter avec B | Le même texte peut faire nettement plus ou nettement moins.
- Le nombre de mots | Un mot vaut souvent plus d'un token.

# next-token
title: Il devine la suite, un morceau à la fois
short: Un modèle calcule la probabilité de chaque suite possible, en choisit une, et recommence. Ça explique ses talents et ses inventions.

Un modèle de langage ne fait qu'une chose : à partir d'un texte, il donne une probabilité à chaque token qui pourrait venir après. On en choisit un, on l'ajoute au texte, et on recommence. Une réponse de cent tokens, c'est cent fois ce petit calcul.

@demo temperature

## La température

C'est le réglage que tu viens de bouger. À **0**, on prend toujours le plus probable. Plus on monte, plus on laisse leur chance aux autres. Pour appeler des outils ou extraire des données, reste bas. Pour trouver dix idées de noms, monte un peu.

Deux précisions utiles :

- Même à 0, deux appels identiques peuvent donner des textes différents, à cause de la façon dont les serveurs regroupent les calculs. Ne construis rien qui dépende d'une réponse au mot près.
- Certains modèles récents ne laissent plus régler la température. Ils proposent un niveau d'effort à la place. Regarde la doc du tien.

## Pourquoi il invente

Rien dans ce calcul ne dit « c'est vrai ». Ça dit « c'est une suite probable ». Demande-lui le numéro de réservation de Nora : une suite de chiffres est très probable après « Le numéro est », et il en écrit une. On appelle ça une **hallucination**. Ce n'est pas une panne, c'est le fonctionnement normal, appliqué à une question dont il n'a pas la réponse.

Trois remèdes, qu'on verra tous en détail :

1. Lui donner l'information, par un outil ou un document.
2. Lui dire qu'il a le droit de répondre « je ne sais pas ».
3. Vérifier avec du code ce qui peut l'être.

## Et le transformer ?

C'est le nom de l'architecture qui fait ce calcul. L'idée à retenir : l'**attention**. Pour chaque token, le modèle regarde tous ceux d'avant et décide lesquels comptent. Dans « Nora a perdu sa clé, elle appelle l'hôte », c'est l'attention qui relie « elle » à Nora. Deux conséquences pour toi :

- le modèle peut utiliser n'importe quelle partie du texte, même très loin en arrière ;
- plus il y a de texte, plus il y a de choses entre lesquelles partager cette attention. On y revient avec le [[context-rot|contexte qui se dégrade]].

Le modèle a appris à faire ça sur une énorme quantité de textes, jusqu'à une date donnée. Ce qui s'est passé après, il ne le connaît pas, sauf si tu le lui donnes à lire.

@links
- [Le transformer illustré](https://jalammar.github.io/illustrated-transformer/) : l'explication en dessins que tout le monde cite.
- [Réseaux de neurones, par 3Blue1Brown](https://www.3blue1brown.com/topics/neural-networks) : si tu veux voir les maths bouger.

? Tu veux que ton agent choisisse le bon outil de la façon la plus régulière possible. Quelle température ?
+ Proche de 0 | On garde les choix les plus probables, avec le moins de hasard.
- Proche de 1 | Utile pour des idées variées, pas pour choisir un outil.
- Ça n'a aucun effet | Si, justement : elle décide de la part de hasard.

? Le modèle donne un numéro de réservation qui n'existe pas. Pourquoi ?
- Il ment pour rendre service | Il n'a pas d'intention : il écrit une suite probable.
- Sa base de données est abîmée | Il n'a pas de base de données où chercher.
+ Une suite de chiffres était probable à cet endroit, et rien ne lui a donné le vrai | Donne-lui un outil pour chercher, et le droit de dire qu'il ne sait pas.

? À température 0, peux-tu compter sur une réponse identique mot pour mot ?
- Oui, toujours | En pratique, de petites différences arrivent quand même.
+ Non, écris du code qui accepte des variations | Compare le sens ou les champs, pas la phrase exacte.
- Oui, avec un modèle payant | Payant ou gratuit, le phénomène est le même.

# context-window
title: La fenêtre de contexte
short: Tout ce que le modèle peut lire et écrire en une fois tient dans un espace limité. Ce qui n'y est pas n'existe pas.

Imagine un bureau. Tu ne peux travailler qu'avec les papiers posés dessus. Quand il est plein, il faut en ranger un pour en poser un autre. La **fenêtre de contexte** est ce bureau, mesuré en tokens.

```flow
data: Les règles -- toujours là
data: Les outils -- leurs descriptions
person: La conversation -- depuis le début
tool: Les résultats -- souvent le plus gros
model: La réponse -- elle prend de la place aussi
```

Tout est dedans : les règles, la description des outils, chaque message, chaque résultat, les documents, **et la réponse à venir**. Si la fenêtre fait 200 000 tokens et que tu en remplis 199 000, il reste mille tokens pour répondre.

## Des tailles très différentes

Les grands modèles en ligne vont de 200 000 à un million de tokens, parfois plus. Un modèle sur ton ordinateur est souvent réglé bien plus bas pour tenir en mémoire : avec Ollama, c'est `num_ctx`, et dans notre fichier `llm.py` on a mis 8 192.

!trap Quand la fenêtre d'Ollama déborde, il coupe le début sans prévenir. Ton agent « oublie » ses règles et tu cherches pendant une heure. Compare toujours le nombre de tokens lus avec la taille réglée.

## La limite de sortie

C'est un deuxième plafond, sur la réponse seule. Il s'appelle `max_tokens`, `max_output_tokens` ou `num_predict` selon les API. Quand le modèle l'atteint, il s'arrête **au milieu d'une phrase**, ou au milieu d'un JSON. L'API te le dit : la raison d'arrêt vaut `length` ou `max_tokens` au lieu de `stop`.

```py
if answer["done_reason"] == "length":
    raise ValueError("Réponse coupée : augmente la limite ou demande plus court")
```

Lis toujours cette raison d'arrêt avant d'utiliser la réponse. C'est une ligne, et elle t'évite des bugs incompréhensibles.

## Plus grand n'est pas gratuit

Une fenêtre d'un million de tokens ne veut pas dire qu'il faut la remplir. Plus tu mets de texte, plus c'est cher, plus c'est lent, et plus le modèle risque de passer à côté de l'essentiel. Le bon réflexe : mettre **ce qu'il faut pour l'étape en cours**, et rien d'autre. Tout le [[context-engineering|chapitre 5]] est là-dessus.

@links
- [Fenêtres de contexte, doc Claude](https://platform.claude.com/docs/en/build-with-claude/context-windows)

? Qu'est-ce qui occupe la fenêtre de contexte ?
- Seulement le dernier message | Le modèle relit toute la conversation à chaque appel.
- Les messages, mais pas les outils | La description des outils y est aussi, à chaque appel.
+ Tout : règles, outils, messages, résultats et réponse | C'est un seul espace partagé.

? Le JSON reçu s'arrête au milieu d'un mot. Que vérifies-tu d'abord ?
- La température | Elle joue sur le choix des mots, pas sur la longueur.
+ La raison d'arrêt | `length` ou `max_tokens` veut dire que la limite de sortie a coupé la réponse.
- La clé d'API | Avec une mauvaise clé, tu n'aurais rien reçu.

? Ton agent local oublie ses règles après dix messages. Quelle est la cause la plus probable ?
+ La fenêtre réglée est trop petite et le début est coupé | Compare les tokens lus à `num_ctx`.
- Le modèle s'est lassé | Il ne se fatigue pas : chaque appel est neuf.
- Le fichier du modèle est abîmé | Il répondrait n'importe quoi dès le premier message.

# reasoning-models
title: Les modèles qui réfléchissent
short: Certains modèles écrivent un brouillon avant de répondre. Meilleur sur les problèmes durs, plus lent et plus cher sur les faciles.

Pose un problème à quelqu'un et exige la réponse dans la seconde : il se trompera plus que si tu lui laisses une feuille de brouillon. Un modèle de **raisonnement** a appris à écrire ce brouillon. Il produit d'abord des tokens de réflexion, puis la réponse.

## Ce que ça change pour toi

- **La qualité** monte sur ce qui demande plusieurs pas : maths, code, planification, consignes qui se contredisent.
- **Le temps** monte aussi : quelques secondes, parfois des minutes avant le premier mot visible.
- **Le prix** suit, car les tokens de réflexion sont facturés comme de la sortie, même quand on ne te montre qu'un résumé.

## Régler l'effort

La plupart des API ont un bouton : `effort`, `reasoning_effort` ou `think`, avec des niveaux comme *low*, *medium* et *high*. Sur les modèles récents, il ne règle pas seulement la longueur du brouillon : à effort bas, le modèle appelle aussi moins d'outils et explique moins.

| Travail | Effort |
|---|---|
| Ranger un message dans une case | Aucun ou bas |
| Répondre avec une page sous les yeux | Bas |
| Choisir entre plusieurs outils, étape par étape | Moyen |
| Trouver la cause d'un bug, planifier une migration | Haut |

Ne devine pas : essaie deux niveaux sur [[first-eval|tes cas de test]], et garde le plus bas qui réussit.

## Dans une boucle d'agent

Le modèle réfléchit, demande un outil, lit le résultat, réfléchit encore. Beaucoup d'API te rendent ses blocs de réflexion dans la réponse. Si la doc te demande de les renvoyer à l'appel suivant, fais-le **sans y toucher** : le modèle perd sinon le fil de son plan entre deux outils.

!trap Le brouillon n'est pas un aveu. Un modèle peut écrire un raisonnement et répondre pour une autre raison. Sers-t'en pour chercher un bug, pas comme une preuve que la réponse est bonne.

## Et « réfléchis étape par étape » ?

C'était l'astuce la plus connue de 2023. Avec un modèle de raisonnement, elle ne sert presque plus : il le fait déjà. Avec un petit modèle qui ne raisonne pas, demander d'écrire d'abord les étapes ou la preuve aide encore, et c'est ce qu'on fera pour les [[structured-outputs|réponses structurées]].

@links
- [Effort, doc Claude](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Modèles de raisonnement, doc OpenAI](https://developers.openai.com/api/docs/guides/reasoning)

? Tu ranges dix mille messages par jour dans quatre cases. Quel réglage essaies-tu d'abord ?
- Effort au maximum, pour être sûr | Tu paies un long brouillon pour une question facile.
+ Pas de réflexion, ou un effort bas | C'est rapide et peu cher. Monte seulement si les tests le demandent.
- Trois modèles de raisonnement qui votent | Commence par mesurer le plus simple.

? Les tokens de réflexion sont…
- gratuits, puisqu'on ne les voit pas | Ils sont produits, donc facturés.
+ facturés comme de la sortie | C'est souvent la plus grosse surprise sur la première facture.
- comptés comme de l'entrée | C'est du texte écrit par le modèle, pas lu.

? Peux-tu te servir du raisonnement affiché comme preuve que la réponse est juste ?
- Oui, il montre comment le modèle a trouvé | Il montre un texte plausible, pas forcément la vraie cause.
+ Non, vérifie la réponse elle-même | Un test, un calcul, une source : voilà des preuves.
- Oui, à effort élevé | Plus long ne veut pas dire plus fidèle.

# choose-a-model
title: Choisir un modèle
short: Pars de ta tâche et de tes contraintes, prends trois candidats, et laisse tes propres tests décider.

La mauvaise méthode : prendre le premier d'un classement. La bonne : écrire vingt exemples de *ton* problème, les faire passer à trois modèles, et regarder. Ça prend un après-midi, et tu sais enfin pourquoi tu as choisi.

## D'abord, ce qui élimine

- **Les données peuvent-elles sortir ?** Dossiers médicaux, secrets d'entreprise : parfois, il faut un hébergement précis, en Europe, ou chez toi.
- **Sait-il appeler des outils ?** Tous ne le font pas bien, surtout les petits.
- **Quelle taille de fenêtre ?** Un contrat de deux cents pages ne tient pas partout.
- **Quel délai acceptable ?** Une voix au téléphone n'attend pas dix secondes.
- **Quelles langues ? Des images ? De l'audio ?**

## Ensuite, le bon triangle

Qualité, prix, vitesse. On en obtient deux facilement. Les fournisseurs vendent en général trois tailles, du petit rapide au grand lent. L'erreur la plus courante est de prendre le grand partout. Souvent, un grand modèle décide et de petits modèles font le travail simple.

## Ouvert ou fermé ?

| | Modèle fermé, par API | Modèle à poids ouverts |
|---|---|---|
| Exemples | Claude, GPT, Gemini | Qwen, Llama, Mistral, DeepSeek, gpt-oss |
| Démarrage | Une clé et dix lignes | Une machine, ou un hébergeur |
| Données | Elles vont chez le fournisseur | Elles peuvent rester chez toi |
| Coût | Au token | Au serveur : rentable si tu l'occupes |
| Changement | Un modèle peut être retiré | Le fichier est à toi, il ne bouge plus |

« Poids ouverts » n'est pas toujours « libre » : lis la licence avant de vendre quelque chose avec.

## Le modèle ne fait pas tout

Le même modèle réussit bien mieux dans un bon harnais. Et deux modèles qui ont le même score ne se trompent pas aux mêmes endroits. On a fait jouer les missions de notre jeu à deux petits modèles : 17 réussites sur 60 pour l'un, 19 pour l'autre. Mais le premier paie la même facture deux fois, et le second invente presque une fois sur deux quand il n'a pas la réponse. Les chiffres sont sur la [page du projet](https://github.com/kalmossa/you-are-the-agent). Si tu changes de modèle, relance tes tests. Et avant de payer plus cher, améliore tes outils et ton contexte.

!job Garde une trace de ta décision : les candidats, les cas testés, les scores, le prix. Dans six mois, un nouveau modèle sortira, et tu pourras refaire la comparaison en une heure.

@links
- [Artificial Analysis](https://artificialanalysis.ai) : qualité, prix et vitesse côte à côte.
- [Arena](https://lmarena.ai) : des gens votent entre deux réponses anonymes.
- [Bibliothèque d'Ollama](https://ollama.com/library) : les modèles ouverts à essayer chez toi.

? Quel est le meilleur moyen de choisir entre trois modèles ?
- Prendre le premier du classement | Il est premier sur les questions des autres, pas sur les tiennes.
+ Les faire passer tous les trois sur vingt cas de ton problème | Tu mesures ce qui compte vraiment pour toi.
- Prendre le plus cher | Souvent, un modèle plus petit suffit.

? Une clinique refuse que ses dossiers quittent ses serveurs. Quelle piste ?
+ Un modèle à poids ouverts, installé chez elle | Les données ne sortent pas. C'est elle qui gère la machine.
- N'importe quelle API, avec un prompt « garde le secret » | Le texte part quand même chez le fournisseur.
- Aucun modèle ne convient | Des modèles ouverts tournent très bien sur site.

? Ton agent échoue 3 fois sur 10. Que fais-tu avant de prendre un modèle plus gros ?
- Rien, c'est la limite du modèle | Tu n'en sais rien tant que tu n'as pas lu les échecs.
+ Lire les échecs, puis corriger les outils, les règles et le contexte | C'est souvent là qu'est la cause, et ça ne coûte rien de plus par appel.
- Monter la température | Ça ajoute du hasard, pas de la qualité.

# prompt-or-train
title: Prompt, documents ou entraînement ?
short: Trois façons d'adapter un modèle. Dans cet ordre : le prompt, puis les documents, puis l'entraînement, seulement si les deux premiers ne suffisent pas.

« On devrait entraîner un modèle sur nos données. » Tu entendras cette phrase dans ta première semaine. La plupart du temps, la personne veut dire : « on voudrait qu'il connaisse nos documents ». Et pour ça, on n'entraîne pas.

## Trois leviers

| Tu veux… | Levier | Délai |
|---|---|---|
| Qu'il suive une consigne, un ton, un format | Le **prompt** | Une minute |
| Qu'il connaisse tes documents, à jour | Les **donner à lire** ([[rag|RAG]] ou outils) | Une journée |
| Qu'il prenne une habitude impossible à décrire, à grande échelle | L'**entraînement** (*fine-tuning*) | Des semaines |

## Pourquoi pas l'entraînement d'abord ?

Entraîner un modèle déjà prêt sur tes exemples change son *comportement* : son style, sa façon de classer, son format. C'est un mauvais moyen de lui apprendre des *faits*. Il les retient mal, il les mélange, il ne peut pas citer de source, et le jour où le prix du départ tardif change, il faut recommencer.

Il faut aussi des centaines d'exemples propres, un jeu de test, et quelqu'un pour refaire le travail à chaque nouveau modèle.

## Quand ça vaut le coup

- Une tâche étroite, répétée des millions de fois, où un petit modèle entraîné remplace un grand et divise la facture.
- Un style ou un classement que tu n'arrives pas à expliquer, mais dont tu as mille bons exemples.
- Un modèle qui doit tourner sur un petit appareil.

Deux mots que tu croiseras : **LoRA**, une façon légère d'entraîner qui n'ajoute que quelques petits réglages au modèle ; et **distillation**, quand un petit modèle apprend à imiter les réponses d'un grand. Vérifie que les conditions du fournisseur l'autorisent.

!job Quand on te demande un entraînement, réponds par une question : « Qu'est-ce qu'on a mesuré avec un bon prompt et les bons documents ? » S'il n'y a pas de chiffre, voilà ta première tâche.

@links
- [Le cours de Hugging Face](https://huggingface.co/learn/llm-course/fr) : pour le jour où tu voudras entraîner.
- [Optimiser un modèle, doc OpenAI](https://developers.openai.com/api/docs/guides/model-optimization) : dans quel ordre s'y prendre.

? Un hôtel veut que son assistant connaisse les tarifs, qui changent chaque mois. Que proposes-tu ?
- L'entraîner chaque mois | Cher, lent, et il mélangera les anciens et les nouveaux tarifs.
+ Lui donner un outil qui lit les tarifs du jour | Toujours à jour, et on peut montrer d'où vient la réponse.
- Tout écrire dans le prompt, une fois pour toutes | Ce sera faux dès le mois prochain.

? À quoi sert le mieux l'entraînement d'un modèle existant ?
+ À prendre une habitude étroite, répétée des millions de fois | Un petit modèle entraîné peut alors en remplacer un grand.
- À retenir un catalogue de produits | Les faits se donnent à lire, ils ne s'entraînent pas.
- À corriger un prompt mal écrit | Corrige le prompt : c'est gratuit et immédiat.

? Prompt, documents ou entraînement : par quoi commence-t-on ?
- L'entraînement, puisque c'est le plus puissant | C'est aussi le plus long et le plus difficile à maintenir.
- Les documents | Souvent utiles, mais une consigne claire suffit peut-être.
+ Le prompt, avec des cas de test pour le mesurer | Tu sauras vite ce qui manque vraiment.
