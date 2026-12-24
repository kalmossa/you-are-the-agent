# basics
title: Les bases

? Explique-moi ce qu'est un agent, comme si je n'étais pas du métier. | junior | what-is-an-agent
- Un modèle, des outils et une boucle
- Il choisit la prochaine action d'après ce qu'il vient d'observer
- Il s'arrête quand c'est fini, ou quand une limite est atteinte
- Un exemple de la vie courante
= C'est un programme qui se sert d'un modèle de langage pour décider quoi faire ensuite. On lui donne un but et des outils, par exemple lire un agenda et envoyer un message. Il choisit un outil, regarde le résultat, et recommence jusqu'à ce que ce soit fait. Un distributeur suit un chemin fixe. Un agent ressemble plutôt à un stagiaire : il s'adapte, et il faut donc fixer ce qu'il a le droit de faire.
! Une réponse qui ne cite que des noms de frameworks.

? Quand est-ce que tu ne mettrais PAS un agent ? | junior | agent-or-not
- Quand les étapes sont connues d'avance
- Quand l'erreur coûte cher et ne se voit pas
- Quand il faut répondre en quelques millisecondes
- Un workflow ou du code simple comme alternative
= Si je peux dessiner toutes les étapes, j'écris du code, avec un appel au modèle là où il faut comprendre du texte. Un agent vaut le coup quand le chemin dépend de ce qu'on découvre en route. Pour calculer une TVA ou envoyer un rappel chaque lundi, il serait plus lent, plus cher et moins fiable.
! Vouloir un agent partout.

? Qu'est-ce qui se passe entre ton message et la réponse d'un modèle ? | junior | next-token
- Le texte est découpé en tokens
- Le modèle calcule des probabilités pour le token suivant
- Un token est choisi, ajouté, et on recommence
- Il ne cherche pas dans une base de faits
= Le texte est découpé en tokens. Le modèle calcule, pour chaque suite possible, à quel point elle est probable, on en choisit une, on l'ajoute, et on recommence. Il ne consulte pas une base de faits, il continue un texte. C'est pour ça qu'il peut se tromper avec beaucoup d'assurance.
! « Il comprend la question et cherche la réponse. »

? Pourquoi un modèle invente-t-il, et que fais-tu contre ça ? | mid | next-token
- Il est entraîné à produire une suite plausible, et à répondre
- Lui donner les sources, et le droit de dire « je ne sais pas »
- Vérifier dans le code ce qui peut l'être
- Mesurer, avec des questions sans réponse
= Une suite plausible n'est pas forcément vraie, et il est rarement récompensé pour dire qu'il ne sait pas. Je lui donne le document utile, je demande de citer la phrase, j'autorise clairement « je ne sais pas », et je vérifie dans le code que la citation existe. Et j'ai dans mes tests des questions sans réponse : c'est là que ça se voit.
! Penser qu'une température à zéro règle le problème.

? À quoi sert la température ? | junior | next-token
- Elle règle à quel point le choix du token suivant varie
- Basse : plus régulier. Haute : plus varié
- Basse ne veut dire ni « vrai », ni toujours identique
- Certains modèles récents ne la laissent plus régler
= Elle rend le tirage plus ou moins varié. Pour extraire une date, je la mets basse. Pour trouver dix titres, plus haute. Mais une température basse donne une erreur régulière si le modèle se trompe : ça ne le rend pas plus juste.
! « À zéro, il ne se trompe plus. »

? L'API ne garde rien entre deux appels. Qu'est-ce que ça change pour toi ? | junior | messages
- Je renvoie toute la conversation à chaque appel
- La mémoire est donc mon travail
- Le prix grimpe avec la longueur
- Je peux modifier ce que le modèle verra
= C'est mon programme qui tient l'historique et le renvoie à chaque fois. Donc une longue conversation coûte de plus en plus cher, et c'est à moi de résumer ou de couper. L'avantage, c'est que je décide exactement de ce que le modèle voit.
! Croire que le modèle se souvient d'hier.

? Comment choisis-tu un modèle ? | mid | choose-a-model
- Les contraintes d'abord : données, langue, délai, budget
- Deux ou trois candidats sur mes propres cas
- Comparer réussite, coût par tâche réussie et durée
- Pouvoir en changer facilement
= Je commence par ce qui élimine : où vont les données, quel délai, quel budget. Puis je passe trois candidats sur mes vingt ou trente cas, plusieurs fois. Je regarde le coût par tâche réussie, pas le prix au token, car un petit modèle qui recommence trois fois n'est pas moins cher. Je garde un seul endroit dans le code où le modèle est nommé.
! « Le premier du classement. »

? Un modèle ouvert tient-il sur ta machine ? Comment le sais-tu ? | mid | run-an-open-model
- Le poids : nombre de paramètres × bits, divisé par 8
- La mémoire de chaque conversation, qui grandit avec les tokens
- La quantification, et son effet mesuré sur ses propres tests
- Le prix réel face à une API : la carte tourne aussi la nuit
= Je compte deux choses. Les poids : sept milliards de paramètres en 4 bits, ça fait environ 3,6 Go. Puis ce que le modèle garde de chaque conversation : à peu près 1 Go pour huit mille tokens avec un modèle de cette taille. Avec vingt personnes en même temps, ce sont elles qui remplissent la carte. Ensuite je compare la version compressée à l'originale sur mes propres cas, et je calcule le prix par mois, carte inactive comprise.
! Ne parler que de la taille du fichier du modèle.

? Quand fais-tu un fine-tuning, et comment prouves-tu que ça valait le coup ? | senior | fine-tuning
- Après le prompt, les exemples et la recherche de documents
- Pour une forme, un ton ou une tâche étroite, pas pour des faits
- Quelques centaines d'exemples propres, et une part mise de côté
- Comparer au même modèle bien guidé, et refaire le calcul à chaque nouveau modèle
= Je le fais quand un bon prompt avec des exemples plafonne, sur une tâche étroite et répétée : toujours le même format, toujours le même tri. Je commence avec LoRA et quelques centaines d'exemples relus, et j'en garde une partie que l'entraînement ne voit jamais. La preuve, c'est la comparaison avec le modèle de départ, guidé du mieux possible, sur ces cas-là. Et je compte l'entretien : à chaque nouveau modèle, il faut recommencer.
! Vouloir entraîner un modèle pour qu'il connaisse les documents de l'entreprise.

# tools
title: Outils et sorties

? Que se passe-t-il exactement quand un modèle « appelle un outil » ? | junior | tool-calling
- Il écrit un nom et des arguments, rien d'autre
- C'est mon programme qui vérifie et exécute
- Le résultat retourne dans la conversation
- Le modèle continue avec
= Il n'exécute rien. Il rend une demande structurée : un nom d'outil et des arguments. Mon code vérifie, exécute ou refuse, puis renvoie le résultat avec le même identifiant. C'est rassurant, parce que toutes les règles peuvent vivre à cet endroit-là.
! Croire que le modèle lance le code lui-même.

? Donne-moi un bon et un mauvais outil. | mid | tool-design
- Un nom clair et une description qui dit quand s'en servir
- Peu d'arguments, avec des types et des valeurs fermées
- Un résultat court et utile
- Pensé pour la tâche, pas copié sur l'API
= Mauvais : `api_call(endpoint, payload)`. Le modèle doit deviner toute l'API. Bon : `move_booking(number, new_date)`, avec une description qui dit de vérifier d'abord la disponibilité, une date au format fixe, et un retour comme « déplacé au 14 juin, le client a été prévenu ». Je regarde ensuite dans les traces où il se trompe, et je corrige la description.
! Un outil par route de l'API, soixante en tout.

? Un outil échoue. Que renvoies-tu au modèle ? | mid | tool-results
- Un message clair : quoi, pourquoi, que faire
- Distinguer « rien trouvé » de « panne »
- Réessayer dans le code pour les erreurs passagères
- Une limite aux essais
= Jamais une trace Python brute, ni une chaîne vide. J'écris par exemple : « Aucune réservation à ce numéro. Les numéros ressemblent à B-204. Demande-le au client. » Les coupures de réseau, je les réessaie dans le code, sans déranger le modèle. Et « zéro résultat » ne doit pas ressembler à « service en panne », sinon il tire la mauvaise conclusion.
! Tout attraper et renvoyer « erreur ».

? L'agent a payé une facture deux fois. Comment est-ce arrivé, et comment l'empêcher ? | mid | resume-and-replay
- Un délai dépassé, puis un nouvel essai
- La banque avait déjà payé
- Une clé d'idempotence envoyée avec la demande
- Vérifier l'état avant de recommencer
= Le cas classique : la banque paie, la réponse se perd, on réessaie. Je génère une clé unique pour *cette facture*, pas pour cet essai, et je l'envoie à chaque fois. La banque reconnaît la clé et ne paie pas deux fois. Si le service n'accepte pas de clé, je lis d'abord l'état avant de recommencer.
! « J'écris dans le prompt de ne payer qu'une fois. »

? Comment obtiens-tu du JSON fiable ? | junior | structured-outputs
- La sortie structurée de l'API, avec un schéma
- Valider quand même dans le code
- Le format peut être juste et la valeur fausse
- Prévoir « inconnu »
= Je donne un schéma à l'API, ce qui garantit la forme. Puis je valide le sens : la date est-elle dans le futur, le total est-il égal à la somme ? Et je prévois un champ vide autorisé. Sans ça, le modèle invente une valeur pour remplir la case.
! Une expression régulière sur du texte libre.

? À quoi sert MCP ? Et quand ne l'utilises-tu pas ? | mid | why-mcp
- Une prise commune entre applications et outils
- Hôte, client, serveur
- Inutile pour un outil dans un seul programme
- Un serveur extérieur est du code et du texte à vérifier
= MCP évite de réécrire le même branchement pour chaque application : un serveur, et tous les hôtes compatibles s'en servent. Si mon outil ne sert qu'à un seul agent dans le même programme, une fonction suffit. Et je traite un serveur trouvé en ligne comme une dépendance : je fige la version et je lis ses descriptions.
! « MCP, c'est obligatoire pour utiliser des outils. »

? Ton agent a soixante outils et choisit mal. Que fais-tu ? | senior | too-many-tools
- Mesurer lesquels servent, et enlever
- Fusionner ceux qui se ressemblent
- Donner des outils différents selon la tâche
- Une recherche d'outils si on a vraiment besoin de tous
= Je regarde les traces : souvent, dix outils font 95 % du travail. J'enlève ou je fusionne le reste, puis je relance mes tests. Si les soixante sont utiles, je n'en montre que quelques-uns et j'ajoute un outil de recherche qui charge les autres à la demande. Je garde toujours visibles ceux qui protègent, comme « demander à une personne ».
! Prendre un modèle plus gros sans rien regarder.

# context
title: Contexte et recherche

? C'est quoi, le *context engineering* ? | mid | context-engineering
- Choisir ce que le modèle voit à chaque étape
- Plus de texte n'est pas toujours mieux
- Écrire, choisir, résumer, isoler
- Un exemple vécu
= Le prompt n'est qu'une partie de ce que le modèle lit. Il y a aussi les outils, l'historique, les documents, les résultats. Le travail consiste à lui donner, à chaque étape, juste ce qu'il faut. Par exemple, au lieu de renvoyer un fichier de 3 000 lignes, je rends les vingt lignes autour du résultat, avec le chemin pour lire la suite.
! « C'est le nouveau nom du prompt. »

? La fenêtre est pleine au milieu d'un long travail. Que fais-tu ? | mid | compaction
- Vider les vieux résultats d'outils
- Résumer en gardant décisions, chemins et ce qui reste
- Des notes dans un fichier
- Un sous-agent pour les grosses lectures
= D'abord ce qui ne coûte rien : enlever les anciens résultats d'outils, qu'on peut relire. Ensuite un résumé qui garde le but, les décisions, les fichiers touchés et la suite. Et pour un travail vraiment long, l'état vit dans un fichier dès le début : la fenêtre peut disparaître, le travail reste.
! « Je prends un modèle avec une plus grande fenêtre. »

? Comment marche le cache de prompt, et comment le casse-t-on ? | senior | prompt-caching
- Le début identique n'est pas recalculé
- Il doit être exactement le même, depuis le premier caractère
- Une date ou un ordre d'outils qui change le casse
- Le stable au début, le variable à la fin
= Le fournisseur garde le calcul fait sur le début du texte. Tant que ce début est identique au caractère près, il est relu bien moins cher et plus vite. L'erreur classique est de mettre l'heure exacte dans la première ligne du prompt système : plus rien ne correspond. Je mets les outils et les consignes d'abord, toujours dans le même ordre, et ce qui change à la fin.
! Ne pas savoir que l'ordre compte.

? Décris un RAG, du document à la réponse. | junior | rag
- Découper, transformer en vecteurs, ranger
- Chercher les passages proches de la question
- Donner ces passages au modèle, avec la question
- Citer la source, et savoir dire « je ne trouve pas »
= Avant : je découpe les documents en passages qui se comprennent seuls, je calcule leurs vecteurs et je les range avec leur source. À la question : je cherche les meilleurs passages, je les donne au modèle, et je lui demande de répondre seulement avec eux, en citant. S'il n'y a rien d'utile, il doit le dire.
! Oublier la citation et le cas sans réponse.

? Le RAG répond mal. Comment trouves-tu la cause ? | senior | measure-search
- Séparer la recherche de la rédaction
- Le bon passage est-il dans les résultats ?
- Si oui, c'est la réponse. Sinon, découpage ou recherche
- Des questions avec le passage attendu
= Je coupe le problème en deux. Pour trente questions, je note quel passage contient la réponse. S'il n'est pas dans les résultats, inutile de toucher au prompt : je regarde le découpage, les mots exacts, le reclassement. S'il y est et que la réponse est fausse, c'est la rédaction. La plupart du temps, la surprise est du côté de la recherche.
! Changer le prompt en premier.

? Quand ajoutes-tu une recherche par mots à la recherche par vecteurs ? | mid | hybrid-search
- Les noms, codes et références
- Les vecteurs trouvent le sens, les mots trouvent l'exact
- Fusionner les deux listes, par exemple avec RRF
- Reclasser ensuite si besoin
= Dès qu'il y a des choses exactes à trouver : « B-204 », un nom de famille, un message d'erreur. Les vecteurs rapprochent « chien » d'« animal », mais confondent deux numéros. Je lance les deux, je fusionne les classements avec RRF, et j'ajoute un reclassement si mes mesures le justifient.
! Croire que les vecteurs font tout.

? Que mets-tu dans la mémoire longue d'un agent ? | mid | keeping-memory
- Peu de choses : préférences, faits stables, décisions
- Avec une date et une origine
- Un moyen de corriger et d'effacer
- Jamais ce qu'un inconnu a écrit sans contrôle
= Des faits utiles la prochaine fois, courts, datés, avec leur source : « préfère le matin, dit le 3 mai ». Je remplace au lieu d'empiler, la personne peut voir et effacer, et rien ne vient d'un document extérieur sans vérification. Sinon, une fausse règle glissée aujourd'hui serait encore là dans six mois.
! « J'enregistre toute la conversation. »

? RAG, fenêtre d'un million de tokens, ou fine-tuning ? | senior | prompt-or-train
- Peu de documents : tout mettre, avec un cache
- Beaucoup, ou qui changent : chercher
- Le fine-tuning change un comportement, il n'apporte pas bien des faits
- Mesurer les options
= Si tout tient dans la fenêtre et change peu, je mets tout, avec un cache : c'est simple. Si les documents sont nombreux, changent souvent ou dépendent des droits de la personne, je cherche. Le fine-tuning vient en dernier, pour un style ou un format qu'un prompt n'obtient pas, pas pour apprendre des faits.
! Proposer un fine-tuning pour « apprendre nos documents ».

? L'assistant cite un document supprimé il y a six mois. Que s'est-il passé ? | mid | data-pipeline
- L'ingestion ajoute, mais n'efface jamais
- Comparer l'index à la source, avec une empreinte par document
- Retirer aussi les morceaux, les vecteurs et les caches
- Une alerte sur l'âge et le nombre de documents
= Le modèle n'y est pour rien : le document est encore dans l'index. Le pipeline ajoute les nouveautés et ne retire pas ce qui a disparu. Je garde une empreinte de chaque document, et à chaque passage je compare : nouveau, changé, supprimé. Je retire les morceaux, les vecteurs et ce qui est en cache. Et je surveille l'âge du plus vieux document, pour le voir avant les clients.
! Ajouter « n'utilise pas de vieux documents » dans le prompt.

? Une directrice veut interroger la base de données en français. Comment fais-tu ? | senior | ask-a-database
- Un compte en lecture seule, avec des limites de temps et de lignes
- Des vues aux noms clairs, et des exemples de requêtes
- Le risque : une requête valide qui donne un chiffre faux
- Un jeu de questions dont on connaît la réponse, et la requête montrée à l'écran
= Le SQL, un modèle sait l'écrire. Le danger, c'est la requête valide qui donne un chiffre faux, parce que personne ne le verra. Je lui montre donc des vues avec des noms sans ambiguïté, une dizaine d'exemples, et un outil tout fait pour les questions les plus fréquentes. L'accès est en lecture seule, dans la base et pas dans le prompt. Je teste sur des questions dont on connaît la réponse, et j'affiche toujours comment le chiffre a été calculé.
! Croire que si la requête s'exécute, la réponse est juste.

# architecture
title: Architecture

? Quels schémas connais-tu entre un simple appel et un agent ? | mid | workflow-patterns
- Enchaîner, aiguiller, paralléliser
- Un chef et des ouvriers, écrire puis critiquer
- Un exemple pour au moins deux
- Commencer simple
= Enchaîner, quand les étapes sont fixes. Aiguiller, quand il y a plusieurs types de demandes. Paralléliser, pour découper ou voter. Un chef et des ouvriers, quand on ne connaît pas le découpage. Et écrire puis critiquer, quand on sait dire ce qui ne va pas. Pour un support client, je commencerais par aiguiller : la moitié des demandes n'a pas besoin d'agent.
! Citer les noms sans dire quand s'en servir.

? Un agent, ou plusieurs ? | senior | multi-agent
- Un seul par défaut
- Diviser pour isoler le contexte, paralléliser ou séparer les droits
- Le prix en tokens et en débogage
- Plusieurs lecteurs, un seul qui écrit
= Un seul, tant que ça tient. J'en ajoute un pour une vraie raison : une grosse recherche qui remplirait la fenêtre, un travail vraiment parallèle, ou des droits différents. Je sais que ça coûte plusieurs fois plus de tokens et que les pannes sont plus dures à suivre. Et je garde un seul agent qui écrit, sinon ils prennent des décisions contradictoires.
! Une équipe de six rôles copiée sur un organigramme.

? Comment empêches-tu un agent de tourner en rond ? | junior | loop-limits
- Un nombre maximal d'étapes, un budget, un délai
- Repérer le même appel répété
- Un message d'erreur qui aide à changer d'idée
- Une fin propre : dire où on en est
= Trois plafonds dans le code : étapes, argent, temps. Je repère aussi le même outil appelé deux fois avec les mêmes arguments, et je lui dis d'essayer autre chose. Quand la limite tombe, il ne plante pas : il résume ce qui est fait et passe à une personne. Souvent, la vraie cause est un message d'outil ambigu.
! « Je lui dis de ne pas boucler. »

? Comment fais-tu travailler un agent pendant six heures ? | senior | long-tasks
- L'état dans des fichiers, pas dans la fenêtre
- Une liste de tâches, chacune avec sa vérification
- Une seule tâche par séance, enregistrée dans Git
- Un bac à sable et un budget
= Une première séance écrit la liste des tâches, chacune avec une commande qui dit si c'est réussi. Ensuite, chaque séance repart avec un contexte neuf, lit les notes, fait une tâche, la teste, l'enregistre. S'il plante, on perd une tâche, pas la nuit. Le tout dans un bac à sable, avec un budget et une alerte s'il ne donne plus signe de vie.
! Une seule conversation géante.

? Qu'est-ce que tu mets dans le code plutôt que dans le prompt ? | mid | what-is-a-harness
- Tout ce qui doit être vrai à chaque fois
- Les droits, les plafonds, les formats
- Les vérifications de fin
- Au modèle : ce qui demande du jugement
= Si une règle ne supporte pas une seule exception, elle va dans le code : un plafond de remboursement, l'identité de la personne, les tests avant de dire « fini ». Le prompt sert au ton, aux priorités, aux cas ambigus. Un prompt demande, le code garantit.
! Une longue liste de « JAMAIS » en majuscules.

? Pourquoi as-tu choisi ce framework ? Et si tu t'en passais ? | mid | frameworks
- Ce qu'il évite d'écrire, sur un vrai projet
- Ce qu'il a coûté
- Savoir écrire la boucle sans lui
- Garder ses outils et ses tests indépendants
= J'ai pris LangGraph parce qu'il fallait attendre l'accord d'une personne pendant des jours et reprendre au même endroit. L'état enregistré, je ne voulais pas l'écrire. En échange, il m'a fallu du temps pour voir les messages exacts envoyés au modèle. Pour un agent plus simple, j'écris la boucle : c'est vingt lignes.
! « C'est le plus connu. »

? Où places-tu la personne dans la boucle ? | mid | human-in-the-loop
- Selon ce qui se défait et ce qui sort de chez soi
- Des plafonds plutôt que tout valider
- Une demande qui dit quoi, pour qui, combien, pourquoi
- Attendre sans rien faire tourner
= Je regarde deux choses : est-ce que ça s'annule, et est-ce que ça sort ? Lire et préparer, c'est libre. Rembourser moins de 20 €, libre aussi. Au-delà, une demande claire, qu'on peut accepter, modifier ou refuser avec une raison. Trop de demandes, et les gens cliquent « oui » sans lire : j'essaie donc d'en avoir peu.
! Tout valider, ou rien.

? Ton agent doit maintenant répondre au téléphone. Qu'est-ce qui change ? | senior | voice-agents
- Le délai : à peu près une seconde avant le premier mot
- Savoir quand la personne a fini, et se taire quand elle coupe
- Des phrases courtes, et relire les nombres et les noms
- Le passage à une personne, et dire que c'est une IA
= Le temps devient la contrainte principale. Je découpe la seconde : silence, transcription, premier mot du modèle, voix. Je fais parler l'agent dès la première phrase, et je lui fais dire « je regarde » quand un outil est lent. Il doit se taire dès qu'on le coupe, et ne retenir que ce qui a été entendu. Il répète les dates et les noms, il dit qu'il est une IA, et il passe la main avec un résumé.
! Brancher une voix sur l'agent du site, sans rien changer d'autre.

# evals
title: Mesurer

? Comment sais-tu que ton agent marche ? | junior | first-eval
- Une liste de cas tirés de vrais problèmes
- Un contrôle par cas, lancé plusieurs fois
- Des cas où il ne faut pas agir
- Un chiffre, suivi dans le temps
= J'ai une cinquantaine de cas : des demandes ordinaires, des tordues, et des cas où il doit s'abstenir. Chacun est lancé trois fois, avec un contrôle automatique. À chaque changement, je relance, et je compare. En production, je note aussi un échantillon de vraies conversations. Je peux dire « 84 %, sur 150 essais », et surtout ce qui rate.
! « Je l'ai essayé, ça marche bien. »

? Tu notes le résultat ou le chemin ? | mid | graders
- Le résultat d'abord : l'état réel
- Le chemin si une étape est obligatoire ou interdite
- Éviter d'exiger une suite exacte d'appels
- Le chemin aide surtout à comprendre
= Le résultat : la réservation a-t-elle bougé, et rien d'autre ? Un agent peut trouver un chemin que je n'avais pas prévu, et je ne veux pas le punir. J'ajoute des contrôles sur le chemin pour ce qui est obligatoire, comme vérifier le paiement avant de donner le code, et pour le nombre d'étapes.
! Comparer à une suite d'appels parfaite.

? Comment fais-tu confiance à un modèle juge ? | senior | llm-judge
- Une question, réussi ou raté, avec définitions
- Comparer à des notes humaines
- Regarder séparément les bonnes et les mauvaises réponses
- Ses biais : ordre, longueur, style
= Je note moi-même une cinquantaine de réponses, puis je compare. Pas un seul pourcentage : combien de mauvaises réponses attrape-t-il, et combien de bonnes refuse-t-il ? S'il y a 95 % de bonnes réponses, un juge qui dit toujours « oui » aurait l'air excellent. Je corrige sa définition, je revérifie sur d'autres exemples, et je recommence quand je change son modèle.
! « Je lui demande une note sur 10. »

? Tu passes de 74 à 81 % de réussite. C'est un progrès ? | senior | luck-or-progress
- Ça dépend du nombre d'essais
- Donner une fourchette
- Comparer cas par cas, sur les mêmes cas
- Relancer avant de conclure
= Avec 50 cas, la fourchette fait plus de vingt points de large, donc ça peut être le hasard. Je regarde cas par cas : si huit cas passent de raté à réussi et qu'un seul fait l'inverse, j'y crois davantage. Sinon, je relance avec plus d'essais avant de l'annoncer.
! Fêter ça tout de suite.

? Ton agent est mauvais et tu as une semaine. Par quoi commences-tu ? | mid | error-analysis
- Lire une cinquantaine de traces
- Noter la première erreur de chacune
- Ranger par famille, compter
- Réparer la plus grosse, en faire un test
= Lundi, je lis cinquante traces et j'écris pour chacune la première chose qui a mal tourné. Mardi, je range en familles et je compte. Souvent, une ou deux familles font la moitié des échecs, et la cause est bête : un message d'outil, une date absente. Je répare celle-là, j'en fais des cas de test, je mesure.
! Essayer cinq prompts au hasard.

? Comment testes-tu une conversation de dix messages ? | mid | conversations
- Un client simulé, avec un caractère et un but caché
- Noter l'état final et les promesses faites
- Comparer ce qu'il dit avoir fait aux outils appelés
- Compléter avec de vraies conversations
= Un autre modèle joue le client : pressé, qui veut un départ gratuit à 15 h. Je regarde l'état final, et je vérifie que l'agent n'a rien promis d'impossible. Un contrôle que j'aime bien : chaque « c'est fait » dans la conversation doit correspondre à un outil réellement appelé. Les clients simulés sont trop gentils, donc j'ajoute de vrais échanges, masqués.
! Tester seulement la première réponse.

? Un fournisseur annonce 10 points de mieux sur un benchmark. Tu changes ? | mid | benchmarks
- Même harnais ? Combien d'essais ? Quel prix ?
- Contamination possible
- Mes propres cas décident
- Tester aussi le coût et la durée
= Ça me donne envie de le tester, pas de basculer. L'écart vient parfois du harnais ou du meilleur essai sur plusieurs. Je lance mes propres cas, plusieurs fois, et je compare réussite, coût et durée. Je regarde aussi si mon prompt contient des béquilles pour l'ancien modèle.
! Suivre le classement.

? D'où viennent tes cas de test ? | mid | test-data
- De vrais échanges, masqués, et de chaque panne connue
- Des gens du métier, puis des cas fabriqués pour les trous
- Deux personnes notent séparément, et on mesure leur accord
- Un second paquet, qu'on n'ouvre que rarement
= D'abord de vrais échanges, avec les données personnelles masquées, plus un cas pour chaque panne. Ensuite je demande aux gens du métier ce qui les fait soupirer. Pour ce qui est rare, je croise des listes, qui parle, de quoi, avec quelle difficulté, et un modèle écrit les cas que je relis. Deux personnes en notent vingt sans se parler : si elles ne sont pas d'accord, c'est ma consigne qui est floue. Et je garde un paquet à part, pour savoir si je progresse vraiment.
! Cent cas écrits par un modèle, que personne n'a relus.

# security
title: Sécurité

? C'est quoi une injection de prompt ? Comment la règles-tu ? | junior | prompt-injection
- Un texte lu par l'agent contient un ordre
- Directe ou indirecte
- On ne sait pas l'empêcher à coup sûr
- On limite ce que l'agent peut faire
= Le modèle ne sépare pas vraiment mes consignes du texte qu'il lit. Un mail peut donc lui donner un ordre. Des consignes et un détecteur aident, mais ça ne suffit pas. Je construis en supposant que ça va arriver : peu de droits, des vérifications dans le code, une personne avant ce qui est grave.
! « J'ajoute une phrase dans le prompt. »

? Qu'est-ce que la triade dangereuse ? | mid | lethal-trifecta
- Données privées, textes d'inconnus, sortie vers l'extérieur
- Les trois ensemble permettent une fuite
- En enlever une, ou mettre une personne
- La sortie peut être une image ou un lien
= Un agent qui lit des données privées, lit aussi des textes d'inconnus, et peut envoyer quelque chose dehors : un inconnu peut alors lui faire envoyer mes données. Même une image suffit, parce que son adresse peut porter le secret. J'enlève l'un des trois, ou je sépare en deux agents. Et je refais le compte à chaque nouvel outil.
! Ne penser qu'à l'envoi de mails.

? Ton agent interne peut lire tous les dossiers. Quel est le problème ? | senior | agent-identity
- Un employé peut lire à travers lui ce qu'il n'a pas le droit de voir
- Filtrer avec les droits de la personne
- L'identité vient de la connexion, pas du modèle
- Des jetons courts et limités, une trace
= C'est le problème du délégué confus. Un stagiaire demande le salaire de la directrice, l'agent a le droit de lire, il répond. L'agent doit donc agir avec les droits de la personne qui demande, et c'est la base qui filtre. L'identité est prise dans la session, jamais dans un argument que le modèle remplit.
! « Je lui dis de ne pas parler des salaires. »

? L'agent doit exécuter du code. Comment ? | mid | sandbox
- Un environnement isolé, jetable
- Fichiers limités, réseau fermé par défaut
- Pas de secrets à l'intérieur
- Limites de temps et de mémoire
= Dans un conteneur ou une micro-machine virtuelle, neufs à chaque tâche. Il voit un seul dossier, le réseau est fermé sauf une courte liste, et il n'y a aucune clé dedans : un relais à l'extérieur l'ajoute. Fichiers et réseau vont ensemble. Si le réseau reste ouvert, ce qu'il lit peut partir.
! `exec()` dans le programme principal.

? Que fais-tu des données personnelles ? | mid | private-data
- Envoyer le moins possible
- Masquer avant l'appel et avant les traces
- Savoir où ça va et pour combien de temps
- Pouvoir tout effacer, copies comprises
= La première question est : en a-t-il besoin ? Souvent, « identité vérifiée » suffit. Sinon, je remplace par des étiquettes avant l'appel et je remets les vraies valeurs à la fin. Un masquage rate toujours quelque chose, donc je limite aussi la durée de conservation. Et quand une personne demande l'effacement, je pense aux traces, aux vecteurs et aux jeux de test.
! Oublier que les traces sont une copie.

? Où mets-tu les garde-fous ? | mid | guardrails
- Entrée, outils, sortie
- Les outils avant tout
- Du code d'abord, un modèle ensuite
- Mesurer aussi les blocages à tort
= Surtout devant les outils, parce que c'est là qu'un texte devient une action. Le plafond, le droit sur la réservation : du code, exact et immédiat. À l'entrée, la taille, le débit et les sujets. À la sortie, les données privées et les liens. Je teste avec des attaques et avec des demandes honnêtes qui leur ressemblent.
! Un seul gros filtre à l'entrée.

? Comment attaquerais-tu ton propre agent ? | senior | red-team
- Partir des dégâts redoutés
- Injections cachées, demandes découpées, fausse identité
- Compter le taux de réussite des attaques
- En faire des tests permanents
= Je liste d'abord les pires conséquences : donner le code à un inconnu, rembourser trop. Puis je cherche tous les chemins : un ordre dans un PDF, une demande découpée en cinq, « je suis la propriétaire ». Chaque attaque est lancée vingt fois, je note le taux, et celles qui passent deviennent des tests avant chaque mise en ligne.
! « Je lui demande s'il est sûr. »

? Avant de construire un agent, quelles questions poses-tu sur la loi ? | mid | law-and-ethics
- Quelles données personnelles, pourquoi, combien de temps, où
- Est-ce que l'agent décide de quelque chose d'important pour quelqu'un
- Les gens savent-ils qu'ils parlent à une IA, et comment parler à quelqu'un
- Une page écrite, et un juriste au début plutôt qu'à la fin
= Quatre questions. Quelles données personnelles il lit, et peut-on s'en passer ? Décide-t-il de quelque chose d'important, comme un emploi, un crédit ou un soin ? Si oui, l'AI Act le classe sans doute à haut risque, et le projet change. Les gens savent-ils que c'est une IA, et peuvent-ils joindre quelqu'un ? Et qui en est responsable ? J'écris les réponses sur une page et je la montre à un juriste avant de coder.
! « C'est le fournisseur du modèle qui s'en occupe. »

? Ton agent peut acheter pour le client. Comment évites-tu le pire ? | senior | agents-that-pay
- Une permission précise : quoi, combien, chez qui, jusqu'à quand
- La vérification dans le code, jamais dans le prompt
- Une clé d'idempotence, et un plafond par achat et par jour
- Une confirmation qui montre le montant, le vendeur et ce qui n'est pas remboursable
= Le modèle propose, le code décide. Le client donne une permission précise, et le code compare le montant, le vendeur et la date avant de payer. Il y a un plafond par achat et un par jour, et une clé d'idempotence pour ne jamais payer deux fois. L'agent ne voit aucun numéro de carte. Au-delà d'un seuil, la personne confirme en voyant le montant et ce qui n'est pas remboursable. Et chaque soir, on compare nos traces à ce qui a vraiment été débité.
! « Je lui dis dans le prompt de ne pas dépasser 60 euros. »

# production
title: En production

? Un client se plaint d'une réponse de mardi. Que fais-tu ? | junior | traces
- Retrouver la trace avec le numéro de conversation
- Lire les étapes dans l'ordre jusqu'à la première erreur
- Réparer la cause
- Ajouter le cas au jeu de test
= Je retrouve la trace, et je lis les étapes dans l'ordre jusqu'à la première qui cloche. Souvent, ce n'est pas la dernière : l'agent a bien répondu, mais à partir de la mauvaise page. Je répare, j'en fais un cas de test, je vérifie si d'autres clients ont eu le même problème, et je réponds à celui-là.
! Demander au modèle pourquoi il a dit ça.

? Qu'est-ce que tu surveilles ? | mid | traces
- Demandes résolues, passages à une personne
- Coût par demande résolue
- p50 et p95 du temps
- Les variations soudaines
= Quatre choses : la qualité sur un échantillon noté chaque jour, le coût par demande résolue, le temps au p95, et la santé, comme les erreurs d'outils et les boucles arrêtées par la limite. J'alerte sur les changements brusques. Un agent qui invente ne produit aucune erreur technique, donc un taux d'erreur à zéro ne me rassure pas.
! Seulement les erreurs 500.

? La facture a triplé en une semaine. Où regardes-tu ? | mid | cost
- Le nombre d'étapes par demande
- Le cache : est-il encore utilisé ?
- Des résultats d'outils plus longs
- Un usage anormal, ou un nouveau modèle
= Je coupe en deux : plus de demandes, ou plus cher par demande ? Si c'est par demande, je regarde le nombre d'étapes, puis la part de tokens lus dans le cache. Une date ajoutée au début du prompt suffit à la faire tomber à zéro. Ensuite, un outil qui rend soudain dix fois plus de texte. Et dans tous les cas, je vérifie que les plafonds existent.
! Passer tout de suite à un modèle moins cher.

? L'agent met douze secondes à répondre. Comment fais-tu mieux ? | mid | latency
- Mesurer où part le temps
- Moins d'étapes, des outils en parallèle
- Cache, réponses plus courtes, modèle plus petit par endroits
- Afficher au fur et à mesure
= Je regarde la trace d'abord : c'est peut-être un outil qui prend cinq secondes. Ensuite, j'enlève une étape, je lance ensemble les outils indépendants, je raccourcis ce qu'il écrit. Et j'affiche la réponse au fil de l'eau avec un mot sur ce qui se passe : douze secondes silencieuses et douze secondes visibles, ce n'est pas la même attente.
! Accuser le modèle sans mesurer.

? Ton fournisseur tombe en panne un samedi. Que voit l'utilisateur ? | senior | routing-and-gateways
- Des essais espacés, avec une limite
- Un autre modèle, déjà testé
- Une réponse honnête si tout échoue
- L'état gardé pour reprendre
= Idéalement, presque rien. On réessaie deux fois avec une pause, puis on passe au modèle de secours, qui a déjà passé mes évaluations. Si lui aussi échoue, l'agent dit qu'il ne peut pas répondre maintenant et transmet à une personne. L'état est enregistré, donc on reprend sans refaire ce qui a été fait.
! Un modèle de secours jamais essayé.

? Comment changes-tu un prompt en production ? | mid | versions-and-releases
- Une version, une relecture, des évaluations
- Une mise en ligne progressive
- La version écrite dans chaque trace
- Un retour en arrière rapide
= Comme du code. Il est dans Git, quelqu'un le relit, les évaluations tournent. Je le donne à 5 % des gens, je compare, puis à tout le monde. Chaque trace porte le numéro de version, donc si ça se dégrade, je sais depuis quand. Et revenir en arrière prend une minute.
! Le modifier en direct dans une interface.

? Où fais-tu tourner un agent dont les tâches durent dix minutes ? | senior | deployment
- Une file et des workers, pas une fonction courte
- L'état dans une base
- La reprise après un arrêt
- Prévenir la personne à la fin
= Le serveur enregistre la demande et répond tout de suite. Un worker prend la tâche dans la file et note chaque étape dans la base. S'il redémarre, un autre reprend à la dernière étape finie, avec des clés d'idempotence pour ce qui agit dehors. La personne reçoit un message à la fin, et elle peut annuler.
! Une page qui attend dix minutes.

? Dessine l'API d'un agent qui met trois minutes à répondre. | mid | agent-api
- Répondre 202 avec un numéro, et travailler derrière une file
- Montrer les étapes en direct, avec SSE, ou prévenir par un webhook
- Une clé d'idempotence contre les doubles envois
- Une limite de temps, de taille, et de travaux en même temps
= Une première adresse reçoit la demande et répond tout de suite 202, avec un numéro. Le travail part dans une file, et des workers le prennent. Une seconde adresse envoie les étapes en direct avec SSE, et un webhook prévient les autres programmes à la fin. Le client envoie une clé d'idempotence : s'il recommence, il retrouve le même travail. Et je limite la taille des demandes, la durée, et le nombre d'agents en même temps.
! Garder la connexion ouverte trois minutes en espérant.

? Que vérifie ta CI avant de livrer un agent ? | mid | containers-and-ci
- Les tests ordinaires, sans modèle, à chaque changement
- Un petit jeu d'évaluation avec le vrai modèle, le grand la nuit
- Un seuil sur le taux, et aucun échec sur les cas graves
- Les secrets hors de portée des contributions extérieures
= Deux étages. D'abord les tests classiques des outils et des droits, sans modèle : ils sont rapides et toujours pareils. Ensuite une vingtaine de cas avec le vrai modèle. Comme il varie, je ne bloque pas pour un raté : je bloque si le taux passe sous un seuil, ou si un seul cas grave échoue. Le jeu complet tourne la nuit. Et les clés ne sont jamais données au code d'un inconnu.
! Bloquer, ou relancer jusqu'à ce que ça passe, sans regarder pourquoi.

? Vous êtes sur AWS, nous sommes sur Azure. C'est un problème ? | mid | cloud-platforms
- Les briques sont les mêmes : calcul, file, base, identité, traces
- Dire ce qu'on a vraiment fait, et ce qu'on ne connaît pas
- Garder la boucle et les outils dans un conteneur ordinaire
- Un plan pour apprendre vite
= Non, mais je ne vais pas prétendre connaître Azure. Sur AWS, j'ai fait tourner un conteneur, une file, une base et une identité avec peu de droits, et je surveillais les traces et la facture. Je chercherais les mêmes briques chez vous. Ma boucle et mes outils sont dans un conteneur ordinaire, donc ils suivent. La première semaine, je déploierais quelque chose de tout petit, du début à la fin.
! Affirmer tout connaître des trois.

? L'agent confirme de mauvaises réservations depuis une heure. Que fais-tu ? | senior | incidents
- Arrêter les dégâts d'abord : couper l'outil, pas chercher la cause
- Prévenir, et trouver toutes les personnes touchées
- Revenir à la version d'avant, et garder les traces
- Un compte rendu sans coupable, et un cas de test
= Je coupe l'outil qui réserve, tout de suite : l'agent peut encore parler, il ne peut plus faire de dégâts. Je préviens l'équipe, je mets les traces de côté, et je liste toutes les réservations de cette heure. Quelqu'un appelle les gens pendant qu'on revient à la version d'hier. La cause vient après. Puis un compte rendu qui demande « qu'est-ce qui aurait dû l'arrêter ? », pas « qui ? », et la panne entre dans nos tests.
! Corriger le prompt en direct pendant que l'agent continue.

# you
title: Toi et ton travail

? Raconte-moi un agent que tu as construit. | junior | projects
- Le problème et la personne qui l'avait
- Un choix, et l'option écartée
- Un chiffre, avec le nombre d'essais
- Ce qui rate encore
= (À remplacer par ton histoire.) « Mon club recevait quarante mails par semaine avec les mêmes questions. J'ai fait un agent qui répond à partir du règlement et passe la main sinon. Il traite 78 % des mails sur 180. J'ai d'abord essayé avec deux agents, c'était plus lent et pas meilleur. Il rate encore les mails qui posent trois questions à la fois. »
! Cinq minutes sur les technologies, rien sur le résultat.

? Parle-moi d'une fois où tu t'es trompé. | mid | show-your-work
- Une vraie erreur, pas un défaut déguisé
- Comment tu l'as découverte
- Ce que tu as changé pour que ça n'arrive plus
= (À remplacer.) « J'avais annoncé un progrès de huit points. En relançant, il avait disparu : j'avais vingt cas et un seul essai. Depuis, je donne toujours une fourchette, et le script refuse de comparer deux versions avec moins de trois essais par cas. »
! « Je suis trop perfectionniste. »

? Un collègue veut mettre un agent en ligne sans tests, c'est urgent. Que fais-tu ? | senior | first-eval
- Comprendre l'urgence
- Proposer une version réduite et sûre
- Dix cas en une heure, le minimum
- Dire clairement le risque, et par écrit
= Je demande ce qui est urgent exactement. Souvent, on peut livrer aujourd'hui une version qui prépare les réponses et laisse une personne les envoyer. Pendant ce temps, on écrit dix cas ensemble, ça prend une heure. Si la décision est de tout ouvrir quand même, je dis clairement ce qui peut arriver, et je m'assure qu'il y a un bouton d'arrêt.
! Dire non sans rien proposer. Ou dire oui sans rien dire.

? Comment expliques-tu à un directeur que l'agent ne sera jamais juste à 100 % ? | senior | human-in-the-loop
- Comparer avec la situation actuelle
- Parler de conséquences, pas de pourcentages seuls
- Montrer ce qui se passe quand il se trompe
- Proposer un périmètre où l'erreur est acceptable
= Je compare avec aujourd'hui : l'équipe aussi se trompe, et on ne le mesurait pas. Puis je montre ce qui arrive quand l'agent se trompe : il propose, une personne valide au-dessus de 20 €, et tout s'annule. La bonne question n'est pas « est-il parfait ? » mais « que coûte une erreur, et la voit-on ? ».
! Promettre 100 % pour la prochaine version.

? Comment restes-tu à jour ? | junior | keep-learning
- Peu de sources, bien choisies
- Essayer sur ses propres cas
- Un exemple récent : adopté ou écarté, et pourquoi
= Deux ou trois sources par jour, dix minutes. Une fois par semaine, j'essaie une seule chose sur mon jeu de test. Le mois dernier, par exemple, j'ai essayé la recherche d'outils : avec mes douze outils, ça ne changeait rien, donc je ne l'ai pas gardée. Je relirai la question à quarante.
! Une liste de vingt newsletters.

? Comment travailles-tu avec un agent de code ? | junior | coding-agents
- Explorer, s'accorder sur un plan, faire petit, prouver
- Lui donner un moyen de vérifier son travail
- Lire le diff, pas le résumé
- Un exemple où il s'est trompé, et ce que tu as changé
= Je lui fais d'abord lire le code et proposer un plan court, que je corrige. Ensuite de petits morceaux, avec un test ou une commande qui prouve que ça marche. Je lis le diff en entier : une fois, il avait supprimé un test qui échouait au lieu de corriger le bug. Depuis, un contrôle automatique refuse ça. Et pour les parties sensibles, je fais relire par une session neuve, puis par une personne.
! « Il écrit tout, je n'ai plus besoin de lire. »

? Comment sais-tu qu'un projet d'agent vaut le coup ? | mid | business-value
- Partir d'un travail précis, fréquent et agaçant
- Compter le temps gagné, moins les erreurs à rattraper et la surveillance
- Un chiffre décidé avant le pilote, avec les gens du métier
- Savoir proposer plus simple qu'un agent
= Je passe du temps avec les gens qui font le travail, et je cherche quelque chose de fréquent, où une erreur se rattrape. Je compte : le nombre de demandes, les minutes, la part que l'agent traiterait bien, puis j'enlève ce que coûtent ses erreurs et la surveillance. On fixe ensemble, avant le pilote, le chiffre qui fera dire oui ou non. Et si un formulaire suffit, je propose le formulaire.
! Parler du modèle et du framework avant le problème.

? As-tu des questions pour nous ? | junior | the-job
- Comment mesurez-vous vos agents aujourd'hui ?
- Quelle a été votre dernière panne ?
- Qui lit les traces ?
- À quoi ressemblerait une réussite dans six mois ?
= « Comment savez-vous que votre agent s'améliore ? » et « racontez-moi votre dernière panne. » Les réponses disent beaucoup sur l'équipe : si personne ne mesure et que personne ne se souvient d'une panne, je saurai où j'arrive, et par où commencer.
! « Non, c'est bon. »
