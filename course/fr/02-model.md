# tokens
title: Les tokens : ce que le modèle lit vraiment
short: Le modèle ne voit ni lettres ni mots, mais des morceaux de texte. Tu paies au morceau, et la place est comptée.

Demande à un modèle combien il y a de « r » dans « fraise ». S'il hésite, ce n'est pas qu'il est bête : il ne voit pas les lettres. Avant d'arriver au modèle, ton texte est découpé en morceaux, les **tokens**, et chaque morceau devient un numéro. Ce découpage s'appelle la *tokenization*.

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

## Comment on fabrique un découpage
On part des caractères, ou même des octets. On cherche la paire la plus fréquente dans une montagne de textes, et on la colle : `t` + `h` devient `th`. Puis on recommence, des dizaines de milliers de fois. À la fin, on a un **vocabulaire** : les mots courants entiers, et des morceaux pour tout le reste. Cette méthode s'appelle **BPE** (*byte pair encoding*).

Ça explique plusieurs bizarreries. L'espace fait partie du mot suivant. Une majuscule change le découpage. Une faute de frappe coûte plus de tokens que le mot juste. Et une langue peu présente dans les textes de départ se retrouve hachée en petits bouts.

!try Un agent garde un tableau de 200 clients en JSON, où chaque ligne répète `"customer_name"`, `"customer_email"` et `"customer_city"`. Comment réduire sans perdre d'information ?

!answer Passe au CSV : les noms de colonnes sont écrits une fois au lieu de 200. On gagne souvent autour de la moitié. Encore mieux, demande-toi si le modèle a besoin des 200 lignes : un outil `find_customer(name)` qui en rend une seule coûte presque rien. Compresser vient après supprimer.

@links
- [Tokenizer d'OpenAI](https://platform.openai.com/tokenizer) : colle un texte, vois les morceaux.
- [Le cours de Hugging Face sur les tokenizers](https://huggingface.co/learn/llm-course/fr/chapter6/1) : comment on les fabrique, en français.
- [tiktoken](https://github.com/openai/tiktoken) : la bibliothèque d'OpenAI pour compter les tokens de ses modèles en Python.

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

## Les autres boutons

| Réglage | Ce qu'il fait | Quand y toucher |
|---|---|---|
| `top_p` | Ne garde que les tokens les plus probables, jusqu'à un total, 0,9 par exemple | À la place de la température, pas en même temps |
| `max_tokens` | Coupe la réponse à cette longueur | Toujours, pour tenir le coût |
| `stop` | Arrête d'écrire dès que ce texte apparaît | Pour un format fixe |
| `frequency_penalty`, `presence_penalty` | Rendent les répétitions plus rares | Rarement : ils peuvent abîmer du code ou du JSON |

La longueur maximale est un couperet, pas une consigne : la phrase s'arrête au milieu. Si tu veux une réponse courte, demande-la courte. Et regarde toujours la **raison de fin** renvoyée par l'API : elle te dit si le modèle avait terminé.

## Et le transformer ?

C'est le nom de l'architecture qui fait ce calcul. L'idée à retenir : l'**attention**. Pour chaque token, le modèle regarde tous ceux d'avant et décide lesquels comptent. Dans « Nora a perdu sa clé, elle appelle l'hôte », c'est l'attention qui relie « elle » à Nora. Deux conséquences pour toi :

- le modèle peut utiliser n'importe quelle partie du texte, même très loin en arrière ;
- plus il y a de texte, plus il y a de choses entre lesquelles partager cette attention. On y revient avec le [[context-rot|contexte qui se dégrade]].

Le modèle a appris à faire ça sur une énorme quantité de textes, jusqu'à une date donnée. Ce qui s'est passé après, il ne le connaît pas, sauf si tu le lui donnes à lire.

## La même chose, en tout petit
Voici un modèle de langage complet, en quelques lignes. Il compte quel mot suit quel mot, puis tire au sort.

```py
import random
from collections import defaultdict

text = "le chat dort . le chien dort . le chat mange .".split()
after = defaultdict(list)
for word, following in zip(text, text[1:]):
    after[word].append(following)

word = "le"
for _ in range(6):
    print(word, end=" ")
    word = random.choice(after[word])
```

Il écrit « le chien dort . le chat ». Un grand modèle fait la même chose, avec deux différences énormes : il regarde **tout** le texte d'avant au lieu d'un mot, et il a appris sur une bonne partie de ce que l'humanité a écrit. Mais il choisit toujours la suite, un morceau à la fois, et ne peut pas effacer ce qu'il vient d'écrire.

!try Dans ce petit modèle, quelle est la probabilité de « chat » après « le » ? Et que donnerait une température très basse ?

!answer Deux fois sur trois : `after["le"]` contient chat, chien, chat. Une température très basse choisirait toujours le plus probable, donc « chat », à chaque fois : un texte sans surprise, qui peut tourner en rond. Une température haute rapprocherait les chances de chat et de chien.

@links
- [Le transformer illustré](https://jalammar.github.io/illustrated-transformer/) : l'explication en dessins que tout le monde cite.
- [Réseaux de neurones, par 3Blue1Brown](https://www.3blue1brown.com/topics/neural-networks) : si tu veux voir les maths bouger.
- [Transformer Explainer](https://poloclub.github.io/transformer-explainer/) : un petit modèle qui tourne dans ton navigateur, à regarder calculer.
- [LLM Visualization](https://bbycroft.net/llm) : le même genre de modèle, en 3D, opération par opération.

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

## Faire son budget
Traite la fenêtre comme une valise. Avant de coder, écris ce que tu y mets :

| Morceau | Tokens |
|---|---|
| Règles | 1 500 |
| Descriptions d'outils | 4 000 |
| Documents trouvés | 6 000 |
| Historique | 10 000 |
| Réserve pour la réponse | 4 000 |

Deux choses sautent aux yeux. Les outils pèsent souvent plus que les règles. Et il faut garder une **réserve** : si la fenêtre est pleine au moment d'écrire, la réponse est coupée.

Fixe un plafond à chaque ligne, et mesure-le dans le code. Un débordement se voit alors tout de suite, au lieu d'arriver au quarantième échange d'un client.

!try Ton agent fait 30 étapes, et chaque résultat d'outil ajoute 2 000 tokens. Il part de 5 000. Combien lit-il en tout, sans cache ?

!answer À l'étape n, il relit 5 000 + 2 000 × (n − 1). En additionnant les 30 étapes : 150 000 + 2 000 × 435 = 1 020 000 tokens. Un million, pour une conversation qui n'en contient « que » 63 000 à la fin. Le coût grandit avec le **carré** du nombre d'étapes. Voilà pourquoi raccourcir les résultats rapporte autant.

@links
- [Fenêtres de contexte, doc Claude](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [L'état d'une conversation, doc OpenAI](https://developers.openai.com/api/docs/guides/conversation-state) : la même idée chez un autre fournisseur.
- [Long context, doc Gemini](https://aistudio.google.com/docs/long-context) : ce que change une très grande fenêtre, et ses limites.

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

## Que faire de ce qu'il pense ?
Le texte de réflexion est tentant à lire, et à croire. Prudence : il ne raconte pas toujours la vraie raison de la réponse. Des chercheurs ont montré qu'un modèle peut utiliser un indice sans jamais le mentionner. Sers-t'en pour **chercher** une erreur, pas comme une preuve.

Trois règles pratiques :

- ne le montre pas tel quel à un client : il contient des essais, des doutes, parfois des données ;
- garde-le dans la trace, avec les mêmes protections que le reste ;
- pendant une suite d'appels d'outils, renvoie-le au fournisseur si la documentation le demande. Sinon, le modèle perd le fil entre deux étapes.

!try Tu as 4 tâches : traduire une phrase, planifier un voyage avec six contraintes, extraire une date, trouver pourquoi un test échoue. Lesquelles méritent de la réflexion ?

!answer Le voyage et le test : il y a plusieurs pistes, et on peut se tromper en route. Traduire et extraire se font d'un coup ; réfléchir y ajoute surtout de l'attente. La bonne question : « est-ce qu'une personne prendrait un brouillon ? »

@links
- [Effort, doc Claude](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Modèles de raisonnement, doc OpenAI](https://developers.openai.com/api/docs/guides/reasoning)
- [Thinking, doc Gemini](https://aistudio.google.com/docs/thinking) : le même réglage chez Google.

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

## Le test d'une heure
Les classements te donnent trois candidats. Pour choisir, fais ton propre test :

1. prends 30 vraies demandes, dont 10 difficiles ;
2. lance-les sur les trois modèles, avec le **même** prompt ;
3. mélange les réponses et note-les **sans savoir** de qui elles viennent ;
4. calcule le coût et la durée par demande réussie.

L'étape 3 change tout. Quand on connaît la marque, on note la marque. Et refais ce test à chaque sortie d'un modèle : avec les cas déjà prêts, il prend vraiment une heure. Cette petite collection vaut plus cher que n'importe quel abonnement.

!try Modèle A : 90 % de réussite, 1 centime par essai. Modèle B : 98 %, 5 centimes. Un échec coûte 2 € de travail humain. Lequel choisis-tu ?

!answer Pour 100 demandes. A : 1 € d'appels et 10 échecs, soit 21 €. B : 5 € d'appels et 2 échecs, soit 9 €. Le modèle « cinq fois plus cher » revient deux fois moins cher. Si un échec ne coûtait que 10 centimes, A gagnerait : 2 € contre 5,20 €. Le prix d'une erreur décide, pas le prix du token.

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

# run-an-open-model
title: Faire tourner un modèle ouvert
short: Des modèles se téléchargent et tournent chez toi. La question n'est pas « est-ce possible ? », mais « est-ce que ça rentre, et est-ce que ça vaut le coup ? »

Un modèle, c'est un gros fichier de nombres : ses **poids**. Quand l'éditeur les publie, tu peux les télécharger et les faire tourner sur ta machine. Tout le code de ce cours a été essayé comme ça, avec un petit modèle, sur un ordinateur portable.

« Poids ouverts » ne veut pas dire « fais ce que tu veux ». Lis la **licence** : Apache 2.0 et MIT permettent presque tout, d'autres limitent l'usage commercial ou le nombre d'utilisateurs.

## Est-ce que ça rentre ?

C'est la mémoire de la carte graphique (**GPU**) qui décide. Deux choses la remplissent : les poids, et ce que le modèle garde de chaque conversation en cours.

@demo fits

Le calcul tient en deux lignes. Les chiffres viennent de la fiche publique de chaque modèle.

@code fits.py

```out
Mistral-7B-v0.3  16 bits,  1 at once: 14.5 +  1.0 = 15.5 GB
Mistral-7B-v0.3   4 bits,  1 at once:  3.6 +  1.0 =  4.7 GB
Mistral-7B-v0.3   4 bits, 20 at once:  3.6 + 21.0 = 24.6 GB
Qwen3-32B         4 bits, 20 at once: 16.4 + 41.9 = 58.3 GB
```

La troisième ligne surprend toujours : à vingt conversations, ce ne sont plus les poids qui coûtent, ce sont **les gens**. Prévois encore 10 à 20 % de marge.

## Quantifier

Par défaut, chaque poids est écrit sur 16 bits. Le **quantifier**, c'est l'arrondir sur 8 ou 4 bits. Le fichier devient deux à quatre fois plus petit, et le modèle perd un peu en justesse. À 4 bits, c'est souvent acceptable, mais « souvent » n'est pas une mesure : relance [[first-eval|tes évaluations]] sur la version quantifiée, pas sur l'originale.

## Les programmes qui servent un modèle

| Outil | Pour quoi |
|---|---|
| **Ollama**, **LM Studio**, **llama.cpp** | Ton ordinateur : une commande, une personne |
| **vLLM**, **SGLang** | Un serveur : beaucoup de demandes à la fois |

La différence tient à un mot, *batching*. Un serveur comme vLLM fait avancer des dizaines de réponses ensemble au lieu de les traiter une par une. Tous parlent à peu près la même langue que l'API d'OpenAI, donc ton code ne change presque pas.

Tu croiseras aussi des modèles **MoE** (*mixture of experts*). Ils ont beaucoup de poids, mais n'en utilisent qu'une petite partie à chaque mot. Ils sont rapides pour leur taille. Il faut quand même loger *tous* les poids.

## Est-ce que ça vaut le coup ?

Oui, si les données n'ont pas le droit de sortir, si le volume est énorme et régulier, s'il faut marcher sans réseau, ou si tu as un petit modèle [[fine-tuning|entraîné pour toi]]. Sinon, fais le compte honnêtement : une carte louée coûte le même prix la nuit, quand personne ne parle, et quelqu'un doit la surveiller.

!trap Un petit modèle qui répond bien aux questions peut être mauvais pour appeler des outils. Teste-le sur *ton* travail, avec tes outils, avant de compter les économies.

## Un utilisateur, ou cent ?
Sur ton ordinateur, tu mesures la vitesse d'**une** réponse. Sur un serveur, c'est le **débit** qui compte : combien de tokens par seconde pour tout le monde.

Un bon serveur ne traite pas les demandes une par une. Il les met en **lot** et fait avancer tout le monde d'un token à la fois. Quand une réponse se termine, une nouvelle prend sa place aussitôt : c'est le *continuous batching*. Cent utilisateurs vont alors presque aussi vite que dix.

Ce qui remplit la mémoire, à ce moment-là, ce n'est plus le modèle mais le **cache KV** : les notes que le modèle garde sur chaque conversation. Longues conversations, moins d'utilisateurs à la fois.

!try Une carte graphique louée coûte 2 € de l'heure et sort 1 000 tokens par seconde quand elle est pleine. Quel est le prix du million de tokens ? Et si elle n'est utilisée que 5 % du temps ?

!answer Une heure donne 3,6 millions de tokens, donc environ 0,56 € le million. À 5 % d'utilisation, le même million coûte 11 €. C'est tout le secret : un modèle chez soi n'est économique que s'il travaille presque sans arrêt.

@links
- [Ollama](https://ollama.com) : le plus court chemin vers un modèle chez toi.
- [vLLM](https://docs.vllm.ai) : servir beaucoup de monde.
- [La quantification, doc Hugging Face](https://huggingface.co/docs/transformers/quantization/overview) : les méthodes et ce qu'elles coûtent.
- [Hugging Face](https://huggingface.co/models) : les modèles ouverts, avec leur fiche et leur licence.

? Un modèle tient dans ta carte pour une personne. À vingt, il plante. Pourquoi ?
- Les poids sont copiés vingt fois | Ils sont partagés par toutes les conversations.
+ Chaque conversation garde sa propre mémoire | À vingt, elle peut dépasser le poids du modèle.
- Le modèle se fatigue | Il fait le même calcul à chaque fois.

? Que fais-tu après avoir quantifié un modèle à 4 bits ?
+ Tu relances tes évaluations sur cette version-là | L'arrondi change un peu les réponses, et tu veux savoir où.
- Rien, la perte est toujours négligeable | Souvent, pas toujours, et ça dépend du travail.
- Tu montes la température pour compenser | Ça ajoute du hasard, pas de la justesse.

? Dans quel cas une API reste-t-elle le meilleur choix ?
- Quand les données ne peuvent pas quitter l'hôpital | C'est au contraire une bonne raison d'héberger.
- Quand il faut marcher sans réseau | Une API a besoin du réseau.
+ Quand le trafic est petit et irrégulier | Tu ne paies que les appels, pas la carte qui attend.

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

## Le bon diagnostic
Avant de choisir un levier, lis vingt échecs et range chacun dans une de ces trois cases :

- **il ne savait pas** : l'information n'était pas dans le contexte. Il faut des documents ;
- **il n'a pas compris** : la consigne était floue ou se contredisait. Il faut un meilleur prompt ;
- **il savait et avait compris, mais le fait mal** : le ton, un format rare, un geste très particulier. Là, l'entraînement peut aider.

La troisième case est presque toujours la plus petite. Beaucoup d'équipes entraînent un modèle pour corriger des échecs de la première, et découvrent qu'il invente avec plus d'aplomb.

!try Un assistant juridique cite une loi abrogée. Un assistant médical écrit des comptes rendus trop longs malgré la consigne. Un robot de support ignore le nouveau tarif. Quel levier pour chacun ?

!answer Loi abrogée : documents, avec une date de validité. Nouveau tarif : documents aussi, il ne peut pas deviner. Comptes rendus trop longs : d'abord le prompt, avec deux exemples de la bonne longueur ; si ça résiste sur des centaines de cas, entraîne-le sur de bons comptes rendus.

@links
- [Le cours de Hugging Face](https://huggingface.co/learn/llm-course/fr) : pour le jour où tu voudras entraîner.
- [Optimiser un modèle, doc OpenAI](https://developers.openai.com/api/docs/guides/model-optimization) : dans quel ordre s'y prendre.
- [PEFT, Hugging Face](https://huggingface.co/blog/peft) : entraîner une petite partie d'un modèle au lieu du modèle entier.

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

# fine-tuning
title: Entraîner un peu : LoRA, DPO, distillation
short: Quand le prompt et les documents ne suffisent plus, on peut donner une habitude à un modèle. Le plus dur n'est pas l'entraînement, c'est de réunir de bons exemples.

Une mutuelle reçoit deux millions de courriers par an. Un grand modèle les range très bien, mais la facture est lourde. Elle a déjà cent mille courriers bien rangés par des humains. Voilà un vrai cas pour entraîner : une tâche **étroite**, **répétée**, avec **beaucoup d'exemples justes**. Si tu hésites encore, reviens à [[prompt-or-train|la question d'avant]].

## Les mots, un par un

| Mot | Ce que ça fait | Ce qu'il te faut |
|---|---|---|
| **Fine-tuning supervisé** (SFT) | Imiter des réponses modèles | Des paires question, bonne réponse |
| **LoRA** | La même chose, en n'entraînant que de petites matrices ajoutées | Bien moins de mémoire |
| **QLoRA** | LoRA sur un modèle arrondi à 4 bits | Une seule carte, souvent |
| **DPO** | Préférer une réponse à une autre | Des paires : la choisie, la refusée |
| **RLHF** | Apprendre à partir de notes humaines, avec un modèle qui note | Une grosse équipe |
| **Distillation** | Un petit modèle imite un grand | Des réponses du grand, et le droit de s'en servir |

En pratique, tu commenceras presque toujours par du SFT avec LoRA. Le résultat est un petit fichier, un **adaptateur**, qu'on pose sur le modèle d'origine. Tu peux en avoir un par client, et l'enlever s'il est mauvais.

## À quoi ressemblent les exemples

Une ligne par exemple, au format des conversations :

```json
{"messages": [{"role": "user", "content": "Je n'ai toujours pas reçu ma carte."}, {"role": "assistant", "content": "{\"service\": \"carte\", \"urgent\": false}"}]}
```

Et pour DPO, une question avec deux réponses :

```json
{"prompt": "Mon remboursement a du retard.", "chosen": "Il part vendredi. Voici le numéro de suivi : …", "rejected": "Je comprends votre frustration et je vous présente toutes nos excuses pour…"}
```

## Le chemin

```flow
code: Mesurer l'existant -- le meilleur prompt, avec un chiffre
data: Réunir les exemples -- relus, variés, sans données privées
code: En garder 10 à 20 % de côté -- l'entraînement ne les voit jamais
model: Entraîner -- quelques heures, plusieurs essais
code: Comparer -- aux mêmes cas que le prompt
```

La deuxième case prend 80 % du temps. Quelques centaines d'exemples impeccables valent mieux que dix mille lignes copiées d'une vieille base. Si deux collègues rangent le même courrier différemment, le modèle apprendra le désaccord.

## Ce qui tourne mal

- **Il a appris par cœur.** Parfait sur les exemples, mauvais sur le reste. C'est le *surapprentissage* : arrête plus tôt, ou varie les exemples.
- **Il a oublié le reste.** Excellent pour ranger, incapable d'appeler un outil. Teste aussi ce que tu ne voulais *pas* changer.
- **Les données étaient privées.** Un modèle peut réciter ce qu'il a vu. On ne retire pas un nom d'un modèle entraîné : on recommence.
- **Le modèle de base est remplacé.** L'adaptateur ne marche qu'avec le sien. Garde tes données et ton script : ce sont eux, ton trésor.

!job En entretien, raconte la décision plus que la technique : « Le prompt plafonnait à 88 %, l'entraînement donnait 93 % pour un dixième du prix, et on gardait le grand modèle pour les cas incertains. »

## Préparer les exemples, 80 % du travail
Quelques centaines d'exemples **excellents** battent des milliers de moyens. Le modèle imite tout, y compris les défauts : si un exemple sur dix contient une formule vide, il en écrira une fois sur dix.

Contrôle quatre points avant de lancer quoi que ce soit : aucun doublon ; aucun exemple de test dans l'entraînement ; des cas où la bonne réponse est « je ne sais pas » ; aucune donnée personnelle, car un modèle peut réciter ce qu'il a vu.

Et regarde les deux courbes pendant l'entraînement. L'erreur sur les exemples appris baisse toujours. Quand l'erreur sur les **autres** remonte, arrête : il apprend par cœur.

!try Tu as 2 000 conversations de support. Avant d'entraîner, tu en lis 50 et tu en trouves 15 où l'employé se trompe. Que fais-tu ?

!answer Surtout pas lancer l'entraînement : 30 % d'erreurs enseignées, c'est un modèle qui se trompe avec assurance. Trie d'abord, avec un modèle juge puis une vérification humaine, et garde peut-être 500 bonnes conversations. Et profites-en : ces 15 erreurs montrent un problème de formation des employés, plus urgent que le modèle.

@links
- [TRL](https://huggingface.co/docs/trl/index) : la bibliothèque la plus utilisée pour SFT et DPO.
- [LoRA expliqué](https://huggingface.co/docs/peft/main/en/conceptual_guides/lora) : pourquoi si peu de paramètres suffisent.
- [Le cours de Hugging Face](https://huggingface.co/learn/llm-course/fr) : gratuit, en français, avec des carnets à lancer.
- [Unsloth](https://unsloth.ai/docs) : entraîner avec peu de mémoire.

? Que contient un adaptateur LoRA ?
- Une copie complète du modèle | C'est justement ce qu'il évite.
+ De petites matrices qui s'ajoutent au modèle d'origine | On peut le poser, l'enlever, en avoir un par usage.
- Une liste de prompts | Il change les calculs, pas le texte envoyé.

? Le modèle entraîné a 99 % sur ses exemples et 71 % sur de nouveaux. Que s'est-il passé ?
- Il lui faut plus de passages sur les mêmes exemples | Ça aggraverait le problème.
- Les nouveaux cas sont mal notés | Possible, mais ce n'est pas la première piste.
+ Il a appris par cœur | Il faut des exemples plus variés, ou s'arrêter plus tôt.

? Tu as des paires « cette réponse est meilleure que celle-là ». Quelle méthode va avec ?
+ DPO | Elle apprend directement à préférer l'une à l'autre.
- La quantification | Elle réduit la taille, elle n'apprend rien.
- Le RAG | Il donne des documents à lire, il ne change pas le modèle.
