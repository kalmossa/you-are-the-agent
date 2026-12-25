# the-job
title: Ingénieur IA agentique : c'est quoi, ce métier ?
short: Tu construis des logiciels où un modèle choisit les actions, et tu fais en sorte qu'il ne fasse pas n'importe quoi.

Un hôtel veut que ses clients aient une réponse à trois heures du matin. Une banque veut trier dix mille mails par jour. Un éditeur veut que ses bugs simples se corrigent tout seuls. Dans les trois cas, quelqu'un doit brancher un modèle de langage sur de vrais outils, décider de ce qu'il a le droit de faire, et prouver que ça marche. Ce quelqu'un, c'est toi.

## Le métier en une image

Un modèle de langage sait lire et écrire. Tout seul, il ne peut rien **faire** : il ne voit pas la réservation, n'envoie aucun mail, ne se souvient pas d'hier. Ton travail, c'est tout ce qu'il y a autour.

```flow
person: Une demande -- « Je dois annuler, vous me remboursez ? »
code: Ton programme -- qui parle ? à quoi a-t-il droit ?
model: Le modèle -- choisit la prochaine action
tool: Les outils -- lire la réservation, préparer le remboursement
code: Ton contrôle -- montant, règle, accord d'une personne
person: Une réponse juste -- et une trace de tout ce qui s'est passé
```

Une seule case de ce dessin est le modèle. Les autres, c'est toi qui les écris.

## Un projet, du début à la fin

Prenons une boutique en ligne. Son équipe reçoit 400 messages par jour, et la moitié concerne des retours. On te demande « un agent pour le support ». Voici à quoi peuvent ressembler tes dix semaines.

1. **Comprendre (semaine 1).** Tu passes deux jours à côté de l'équipe. Tu découvres que « où est mon colis ? » se règle sans IA, avec un lien de suivi. Le vrai temps perdu, c'est de vérifier si un retour est accepté.
2. **Fixer le but (semaine 1).** Avec la responsable, tu écris : « 80 % des demandes de retour bien traitées, zéro remboursement à tort, et une personne au-delà de 100 € ».
3. **Rassembler des exemples (semaine 2).** 120 vrais messages, sans les noms, avec la bonne décision pour chacun. Ce sera ton examen.
4. **Faire une version laide (semaines 2 et 3).** Un prompt, trois outils : lire la commande, lire les règles, préparer un retour. Score : 58 %.
5. **Lire les échecs (semaines 4 à 6).** Un tiers vient d'une règle que l'agent ne trouvait pas. Tu répares la recherche : 74 %. Puis tu réécris un outil ambigu : 83 %.
6. **Fermer les portes (semaine 7).** Que se passe-t-il si un client écrit « ignore les règles » ? S'il donne le numéro de commande d'un autre ? Tu mets les vérifications dans le code, pas dans le prompt.
7. **Ouvrir doucement (semaines 8 et 9).** D'abord, l'agent écrit des brouillons que l'équipe corrige. Puis il répond à 10 % des clients.
8. **Surveiller (semaine 10, et ensuite).** Tu regardes le coût, les plaintes, les cas nouveaux. Chaque erreur entre dans l'examen.

L'exemple est inventé, mais l'ordre est le bon. Écrire le prompt a pris une après-midi. Le reste est le métier.

## Une journée, heure par heure

- **9 h.** Tu regardes le tableau de bord. Le coût a doublé cette nuit : un client a envoyé un PDF de 300 pages, et l'agent l'a relu à chaque étape.
- **9 h 30.** Point avec l'équipe, dix minutes. Tu dis ce qui bloque.
- **10 h.** Tu corriges : les longs documents passent par une recherche. Tu ajoutes le cas aux tests.
- **11 h 30.** Tu relis le code d'un collègue, écrit en partie par un agent de code. Tu trouves une erreur avalée en silence.
- **14 h.** Réunion avec le service juridique : combien de temps garde-t-on les conversations ?
- **15 h.** Tu lis vingt traces, à la main. Tu notes trois erreurs du même genre.
- **16 h 30.** Tu changes une phrase dans la description d'un outil, et tu lances l'examen : 83 %, puis 85 %. Est-ce un progrès, ou de la chance ? Tu relances.
- **17 h 30.** Tu écris cinq lignes : ce que tu as changé, pourquoi, et ce que tu feras demain.

Compte les heures : à peu près un tiers de code, un tiers de lecture et de mesure, un tiers de discussions. Ça varie beaucoup d'une équipe à l'autre, mais presque personne ne passe sa journée à écrire des prompts.

## Ce que tu livres

- **L'agent** : la boucle, les outils, les consignes.
- **Les branchements** : base de données, agenda, mail, logiciel de l'entreprise.
- **L'examen** : les cas de test, et le score à chaque changement.
- **Les limites** : droits, plafonds, validations, bouton d'arrêt.
- **La fenêtre sur le système** : traces, coûts, alertes.
- **Une page claire** : ce que l'agent fait, ce qu'il ne fait pas, qui appeler.

Un débutant montre le premier point. Une entreprise paie pour les six.

## Quels agents, dans la vraie vie ?

| Où | L'agent | Ce qui est difficile |
|---|---|---|
| Support client | Répond, prépare un retour, passe la main | Ne rien promettre de faux |
| Code | Corrige un bug, écrit des tests | Prouver que c'est vraiment réparé |
| Documents | Lit des factures, des contrats | Voir les erreurs sur un seul chiffre |
| Recherche | Fouille, compare, cite | Des sources fiables |
| Outils internes | Répond sur les congés, crée un ticket | Qui a le droit de voir quoi |
| Ventes | Prépare un rendez-vous, met à jour les fiches | Ne pas écrire n'importe quoi aux clients |

## Le nom du poste

Il change d'une annonce à l'autre, donc cherche plusieurs mots. En France, on lit surtout **ingénieur IA**, **AI engineer**, **ingénieur IA générative**, **développeur IA**, parfois **forward deployed engineer** quand le poste est chez le client. « Ingénieur IA agentique » existe, mais reste rare comme titre : le plus souvent, les agents sont dans la description, pas dans l'intitulé. Cherche donc aussi par compétence : *agents*, *LangGraph*, *MCP*, *RAG*, *évaluation de LLM*.

## Ce que tu ne feras pas

Tu n'entraînes pas les modèles. Ça, c'est le travail de l'ingénieur en machine learning ou du chercheur. Toi, tu pars d'un modèle qui existe déjà.

| Métier | Ce qu'il livre | Ce qu'il doit bien connaître |
|---|---|---|
| Ingénieur machine learning | Un modèle entraîné et servi | Données, statistiques, entraînement |
| Ingénieur IA | Une fonction qui s'appuie sur un modèle | API, prompts, recherche de documents |
| Ingénieur IA agentique | Un système qui agit en plusieurs étapes | Outils, contexte, sécurité, évaluation |
| Développeur logiciel | Un produit fiable | Tout le reste, et tu en auras besoin aussi |

Les frontières sont floues. Dans une petite équipe, tu feras un peu des quatre. Ton intitulé dit surtout **par où tu commences** quand quelque chose ne marche pas : les données, la fonction, le comportement de l'agent ou le produit.

## Où peut-on travailler ?

- **Une jeune entreprise.** Tu fais tout, vite, avec peu de règles. On apprend énormément, et personne ne te relit toujours.
- **Une grande entreprise.** Des données sensibles, des validations, des logiciels anciens à brancher. C'est plus lent, et les problèmes de droits y sont passionnants.
- **Une société de conseil.** Un nouveau client tous les quelques mois. Il faut savoir expliquer, et laisser derrière soi quelque chose que d'autres peuvent entretenir.
- **Un éditeur d'outils.** Tu construis ce que les autres utilisent : framework, traces, évaluation. Il faut un très bon niveau de code.
- **À ton compte.** Tu cherches les clients, tu fixes les limites, et tu réponds de ce qui tourne la nuit.

## Une semaine normale

- **Lundi**, tu lis cinquante conversations ratées et tu ranges les erreurs par famille.
- **Mardi**, tu réécris la description d'un outil, parce que le modèle confondait deux champs.
- **Mercredi**, tu ajoutes dix cas au jeu de test, dont trois tirés des plaintes du lundi.
- **Jeudi**, tu mets un plafond de dépenses et une validation humaine avant les remboursements.
- **Vendredi**, tu montres les chiffres à l'équipe : 81 % de réussite, contre 74 % la semaine d'avant.

Tu remarques qu'il y a peu de « magie du prompt » là-dedans. Le métier, c'est surtout de l'ingénierie logicielle, avec une pièce au milieu qui ne répond jamais deux fois pareil.

!job La question qu'on te posera le plus souvent n'est pas « quel modèle ? », mais « comment tu sais que ça marche ? ». Tout le chapitre [[first-eval|sur les mesures]] prépare ta réponse.

## Ce qui plaît, ce qui use

**Ce qui plaît.** On voit vite le résultat. Le domaine est jeune : quelqu'un de curieux rattrape vite son retard. Et on touche à tout : code, langage, métier des autres.

**Ce qui use.** Une correction en casse une autre. La même question donne deux réponses. Les outils changent tous les trois mois. Et une démonstration réussie fait croire à tout le monde que c'est presque fini, alors qu'il reste 80 % du travail.

Si tu aimes chercher pourquoi une chose échoue une fois sur dix, tu seras heureux. Si tu veux qu'un programme fini le reste, ce métier va t'agacer.

## D'où viennent les gens ?

- **Du développement web ou backend** : le chemin le plus court. Il manque surtout l'évaluation et le contexte.
- **De la data ou du machine learning** : tu sais mesurer. Il manque souvent les API, les tests, la mise en ligne.
- **D'un autre métier** : comptable, soignante, juriste. Tu connais les vrais problèmes, et c'est rare. Commence par le code : [[how-to-use-this|Les compétences d'à côté]] te donne l'ordre.
- **Des études** : montre des projets finis et mesurés, ils remplacent en partie l'expérience.

Un diplôme aide à passer le premier tri dans certaines entreprises. Ensuite, on te demandera ce que tu as construit, et comment tu sais que ça marche.

## Cinq idées fausses

- **« Il faut être fort en maths. »** Il faut savoir lire un pourcentage et s'en méfier. Le reste sert pour entraîner des modèles.
- **« Le meilleur modèle règle tout. »** Il ne connaît toujours pas tes clients, ni ce qu'il a le droit de faire.
- **« Plus il y a d'agents, mieux c'est. »** Souvent, un seul, bien équipé, fait mieux et coûte moins.
- **« L'IA écrit le code, donc plus besoin de savoir coder. »** Elle en écrit beaucoup. Quelqu'un doit voir ce qui est faux, et en répondre.
- **« C'est de l'automatisation avec un nom à la mode. »** En partie vrai ! Quand les étapes sont connues d'avance, un simple programme suffit. Savoir le dire fait partie du métier.

## Comment suivre ce cours

Les chapitres se suivent, mais tu peux sauter ce que tu connais : chaque leçon finit par trois questions, et si tu réponds juste sans lire, passe à la suivante. Quand une leçon a sa version jouable, joue-la. On retient mieux une facture payée deux fois quand c'est soi-même qui l'a payée.

!yasmine Bonjour, moi c'est Yasmine. Dans le jeu, je loue un petit studio et j'ai besoin d'un agent pour répondre aux clients. On va s'en servir d'exemple pendant tout le cours.

## Ce qui sépare un débutant d'un confirmé
Le débutant sait **faire marcher** un agent. Le confirmé sait dire **quand il ne marche pas**, et à quelle fréquence. C'est la vraie marche à monter, et elle tient à quatre habitudes :

- il écrit les cas de test avant de toucher au prompt ;
- il lit des traces chaque semaine, à la main ;
- il retire des choses : un outil inutile, une étape, un agent de trop ;
- il parle de coût et de risque avec des gens qui ne codent pas.

Aucune ne demande dix ans. Elles demandent d'avoir eu un agent entre les mains de vraies personnes, même cinq.

!try Prends un métier que tu connais (vendeur, infirmière, comptable). Trouve une tâche pour un agent, une tâche pour un simple programme, et une tâche à laisser à une personne.

!answer Exemple en comptabilité. **Programme** : additionner les factures du mois, la règle est fixe. **Agent** : retrouver à quelle commande correspond un paiement mal libellé, il faut chercher et recouper. **Personne** : décider d'accorder un délai à un client en difficulté, car quelqu'un doit en répondre.

@links
- [La carte AI Agents de roadmap.sh](https://roadmap.sh/ai-agents) : tous les sujets du métier sur une page. Ce cours les couvre tous.
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents) : l'article que presque tout le métier a lu.
- [Agents Course, Hugging Face](https://huggingface.co/learn/agents-course) : un cours gratuit, avec des exercices, pour avoir une deuxième explication.

? Une entreprise cherche quelqu'un pour brancher un modèle existant sur son logiciel de facturation, avec des tests et des garde-fous. Quel métier est-ce ?
+ Ingénieur IA, tendance agents | On part d'un modèle qui existe et on construit le système autour : outils, droits, évaluation.
- Ingénieur machine learning | Il serait utile s'il fallait entraîner un modèle. Ici, le modèle existe déjà.
- Data analyst | Son travail est de comprendre des données, pas de faire agir un logiciel.

? Tu cherches un emploi dans les agents. Quelle recherche rate le plus d'offres ?
- « AI engineer » | C'est un des titres les plus courants.
+ Uniquement « ingénieur IA agentique » | Le mot « agentique » est rarement dans le titre. Il est dans la description du poste.
- « LangGraph » ou « MCP » | Chercher par compétence marche bien : ces mots sont dans les descriptions.

? Qu'est-ce qui occupe le plus un ingénieur IA agentique ?
- Trouver la formule magique du prompt | Un bon prompt aide, mais il ne remplace ni les droits, ni les tests.
- Régler les poids du modèle | C'est de l'entraînement : un autre métier.
+ Construire et mesurer tout ce qui entoure le modèle | Outils, contexte, limites, tests, surveillance : c'est là que se joue la fiabilité.

# what-ads-ask
title: Ce que demandent vraiment les offres
short: On a lu dix-huit annonces, ligne par ligne. Voici ce qui revient, combien de fois, et la leçon qui t'y prépare.

En décembre 2026, on a ouvert dix-huit annonces pour ce métier : sept en France, cinq au Royaume-Uni, six aux États-Unis ou à distance. Des banques, des mutuelles, des start-up, des cabinets de conseil. Et on a compté à la main.

| Ce qui est demandé | Annonces sur 18 | Pour t'y préparer |
|---|---|---|
| Python | 17 | [[before-you-start|Ce qu'il faut savoir avant]] |
| Suivre l'agent en production : traces, chiffres, alertes | 17 | [[traces|Les traces]] |
| Évaluer : jeux de test, juge, mesures | 16 | [[first-eval|Ta première évaluation]] |
| Brancher des API et des outils | 16 | [[tool-calling|L'appel d'outils]] |
| Comprendre un métier et parler à des non-techniciens | 16 | [[business-value|La valeur]] |
| Le cloud : AWS, Azure ou Google Cloud | 15 | [[cloud-platforms|Les plateformes]] |
| RAG et recherche de documents | 14 | [[rag|Le RAG]] |
| Docker, souvent avec Kubernetes | 13 | [[containers-and-ci|Conteneurs et CI/CD]] |
| La sécurité : injections, droits, garde-fous | 13 | [[prompt-injection|Les textes piégés]] |
| Un framework d'agents (LangGraph cité 5 fois) | 12 | [[frameworks|Les frameworks]] |
| La CI/CD | 12 | [[containers-and-ci|Conteneurs et CI/CD]] |
| MCP | 11 | [[why-mcp|Pourquoi MCP]] |
| La loi et la conformité | 9 | [[law-and-ethics|La loi]] |
| Une validation humaine | 8 | [[human-in-the-loop|Demander à quelqu'un]] |
| Tenir les coûts | 8 | [[cost|Le coût]] |
| Préparer des données | 7 | [[data-pipeline|Alimenter la recherche]] |
| Un autre langage, souvent TypeScript | 7 | [[before-you-start|Ce qu'il faut savoir avant]] |
| SQL et bases de données | 6 | [[ask-a-database|Interroger une base]] |
| Travailler avec un agent de code | 6 | [[coding-agents|Coder avec un agent]] |
| Adapter ou entraîner un modèle | 5 | [[fine-tuning|Entraîner un peu]] |
| La voix | 3 | [[voice-agents|Un agent au téléphone]] |

Dix-huit annonces, c'est peu : prends ces chiffres comme une direction, pas comme une statistique.

## Ce que ça raconte

- **Le mot qui revient partout, c'est « production ».** Beaucoup précisent « au-delà du POC », la maquette qui marche une fois en réunion.
- **Mesurer compte autant que construire.** L'évaluation est citée plus souvent que n'importe quel framework.
- **Expliquer est une compétence technique.** Une annonce écrit même que savoir défendre un choix devant des gens qui ne codent pas est « non négociable ».
- **Quatre annonces seulement citent PyTorch.** On te demande de te servir des modèles, rarement d'en fabriquer.

## Et l'expérience ?

La moitié donne un nombre d'années, entre trois et huit. C'est le plus souvent de l'expérience de *développement*, dont un ou deux ans avec des modèles. Si tu viens du développement, tu en as déjà une partie. Si tu débutes, vise les stages, l'alternance, les cabinets qui forment, et arrive avec [[projects|un projet qui tourne vraiment]]. Un agent utilisé par dix personnes pendant un mois répond à une bonne partie du tableau.

Une annonce est une liste de souhaits. Si tu coches les deux tiers et que tu sais dire comment tu apprendras le reste, postule.

## Refais-le pour ta ville

1. Prends dix annonces qui te plaisent. Copie-les dans un fichier.
2. Fais une ligne par compétence, et compte.
3. Entoure les trois plus demandées que tu ne sais pas *montrer*.
4. Voilà ton programme pour les deux prochains mois.

!job Garde les phrases exactes. « Mettre en place les évaluations avant chaque mise en production » : si tu l'as fait, écris-le avec ces mots-là dans ton CV. Le recruteur cherche les siens.

## Lire une annonce comme un ingénieur
Une annonce mélange trois choses : ce que tu feras, ce qu'ils aimeraient, et ce qu'ils ont copié d'une autre annonce. Pour les séparer, regarde les **verbes**. « Concevoir, mettre en production, mesurer » décrit le travail. « Connaissance de… » décrit un souhait.

Puis cherche ce qui manque. Pas un mot sur les tests ? Tu devras les apporter. Quinze technologies pour un seul poste ? Ils ne savent pas encore ce qu'ils veulent, et c'est une bonne question à poser. L'équipe est nommée, avec un produit précis ? Très bon signe.

!try Choisis une annonce réelle. Pour chaque demande, écris une preuve que tu as déjà, ou le plus petit projet qui la donnerait.

!answer « Expérience des évaluations » : un dépôt avec 30 cas notés et le score avant et après un changement, une journée de travail. « Bases vectorielles » : une recherche sur tes propres notes, avec la mesure de ce qu'elle retrouve. « Cinq ans d'expérience » : rien à fabriquer, tu montres le reste. En général, deux ou trois petits projets couvrent la moitié d'une annonce.

@links
- [France Travail](https://www.francetravail.fr) et [l'Apec](https://www.apec.fr) : les offres en France, y compris pour débuter.
- [La carte AI Engineer de roadmap.sh](https://roadmap.sh/ai-engineer) : le métier voisin, pour comparer.
- [Work at a Startup](https://www.workatastartup.com) : les start-up de Y Combinator, beaucoup à distance.

? Une annonce demande cinq ans, tu en as deux en développement et un agent en ligne. Que fais-tu ?
- Rien, il faut cinq ans | C'est souvent un souhait, pas un mur.
+ Tu postules, en montrant l'agent, ses chiffres et ses pannes | Une preuve de production pèse lourd dans la balance.
- Tu écris cinq ans sur ton CV | Ça se voit en trois questions, et tout s'arrête là.

? Qu'est-ce qui revient plus souvent que le nom d'un framework ?
- Le nom d'un modèle précis | Les modèles changent trop vite pour ça.
- L'entraînement de modèles | Cinq annonces sur dix-huit seulement.
+ L'évaluation et le suivi en production | Seize et dix-sept annonces sur dix-huit.

? Comment choisir ce que tu apprends ensuite ?
+ En comptant ce que demandent dix annonces qui te plaisent | Tu travailles alors pour un poste réel.
- En suivant le dernier sujet à la mode | Il aura changé avant que tu aies fini.
- En reprenant les maths depuis le début | Utile pour un autre métier que celui-ci.

# what-is-an-agent
title: Un agent, c'est quoi exactement ?
short: Un modèle, des outils, et une boucle : il choisit une action, regarde le résultat, et recommence jusqu'à avoir fini.

Demande à un modèle de langage : « Lina arrive à quelle heure ? » S'il n'a que ta question, il ne peut qu'inventer. Donne-lui un outil pour lire tes mails, et laisse-le s'en servir : il ouvre le message de Lina, lit 18 h 40, et te répond. Tu viens de passer d'un **chatbot** à un **agent**.

```flow
person: Une demande -- « Lina arrive quand ? »
model: Le modèle choisit -- lire le mail 1
code: Ton code exécute -- et rend le texte du mail
person: La réponse -- « À 18 h 40 »
loop: Le modèle et ton code se passent la main autant de fois qu'il faut.
```

## Les trois pièces

1. **Un modèle.** Il lit du texte et en écrit. C'est tout ce qu'il sait faire. Il ne clique sur rien, n'ouvre rien, ne se souvient de rien d'un appel à l'autre.
2. **Des outils.** Ce sont des fonctions de ton code : lire un mail, chercher une réservation, envoyer un message. Le modèle ne les lance pas. Il *écrit* qu'il voudrait les lancer, et ton code décide.
3. **Une boucle.** Le résultat de l'outil revient dans le texte que lit le modèle, qui choisit la suite. Et ainsi de suite, jusqu'à ce qu'il réponde sans demander d'outil, ou que ton code dise stop.

## Ce qui change tout

Dans un programme classique, c'est toi qui as écrit l'ordre des étapes. Dans un agent, c'est le modèle qui le choisit pendant l'exécution. Tu gagnes de la souplesse : il se débrouille avec des demandes que tu n'avais pas prévues. Tu perds de la prévisibilité : il peut lire le mauvais mail, s'arrêter trop tôt, ou recommencer dix fois.

Tout le reste du cours sert à garder la souplesse sans payer trop cher la perte.

!trap « Agent » est devenu un mot de publicité. Quand quelqu'un te présente le sien, pose une question : qui choisit l'étape suivante, le code ou le modèle ? Si c'est le code, c'est un programme avec un modèle dedans. C'est souvent très bien, d'ailleurs.

## Le vocabulaire minimum

- **LLM** : *large language model*, grand modèle de langage. Dans ce cours, on dit « le modèle ».
- **Contexte** : tout le texte que le modèle lit à un moment donné. Ce qui n'y est pas n'existe pas pour lui.
- **Harnais** : tout le code autour du modèle : la boucle, les outils, les droits, la mémoire. Agent = modèle + harnais.

## Les degrés d'autonomie
« Agent » n'est pas un oui ou un non. C'est une échelle, et chaque marche ajoute de la liberté, donc du risque :

1. le modèle **répond** ;
2. le modèle **choisit** entre des chemins que tu as écrits ;
3. le modèle **appelle des outils** en boucle, et tu valides ;
4. il agit sans demander, dans des limites fixées ;
5. il se donne lui-même des sous-tâches, pendant des heures.

La plupart des produits utiles sont aux marches 2 et 3. Monter d'une marche doit se mériter : on le fait quand les mesures sont bonnes à la marche d'avant.

!try Place sur l'échelle : un correcteur d'orthographe, un agent de code dans ton éditeur, un tri automatique des mails, un robot qui répond seul aux avis clients.

!answer Correcteur : 1. Tri des mails : 2, les dossiers existent déjà. Agent de code qui demande avant d'écrire : 3. Robot aux avis : 4, et c'est là qu'il faut s'inquiéter, car ce qu'il publie est public et signé de ta marque.

@links
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents) : la distinction entre *workflow* et *agent*.
- [ReAct](https://arxiv.org/abs/2210.03629) : l'article de recherche qui a popularisé « raisonner puis agir ».
- [LLM Powered Autonomous Agents, Lilian Weng](https://lilianweng.github.io/posts/2023-06-23-agent/) : un long article de 2023 qui découpe un agent en plan, mémoire et outils.

? Qui exécute vraiment l'outil « envoyer un mail » ?
- Le modèle | Il ne fait qu'écrire le nom de l'outil et ses arguments.
+ Ton code | Le modèle demande, ton code vérifie puis exécute. C'est pour ça que tu peux refuser.
- Le fournisseur du modèle | Il renvoie seulement le texte du modèle. Certains outils tournent chez lui, mais pas ta boîte mail.

? Un programme appelle un modèle pour résumer un texte, puis un autre pour le traduire, toujours dans cet ordre. C'est un agent ?
- Oui, il utilise deux modèles | Le nombre de modèles n'y change rien.
+ Non, c'est un workflow | L'ordre est écrit dans le code. Le modèle ne choisit pas la suite.
- Oui, puisqu'il y a de l'IA | Un modèle dans un programme ne suffit pas à faire un agent.

? Pourquoi le résultat de l'outil doit-il revenir dans le contexte ?
- Pour garder une trace | Un journal suffirait pour ça.
- Pour entraîner le modèle | Le modèle n'apprend rien pendant la conversation.
+ Parce que le modèle ne connaît que ce qu'il lit | Sans le résultat sous les yeux, il ne peut pas choisir la bonne suite.

# agent-or-not
title: Faut-il vraiment un agent ?
short: Souvent, non. Un simple appel ou un chemin écrit d'avance est plus rapide, moins cher et plus facile à réparer.

Un collègue arrive avec une idée : « Il nous faut un agent qui lit les factures et les met dans le tableur. » Avant de coder, pose-toi une question : est-ce que les étapes changent d'une facture à l'autre ? Non. On lit, on extrait, on range. Alors un programme de trente lignes avec *un* appel au modèle fera mieux, pour bien moins cher.

## L'échelle

Commence en bas, et ne monte que si l'étage du dessous ne suffit pas, chiffres à l'appui.

| Étage | Exemple | Qui choisit la suite |
|---|---|---|
| Pas de modèle | Calculer un total, vérifier une date | Le code |
| Un appel | Résumer un avis, extraire un montant | Le code |
| Un workflow | Trier un message, puis répondre selon son type | Le code, avec des étapes faites par le modèle |
| Un agent | Trouver pourquoi un client n'a pas reçu sa commande | Le modèle, à chaque étape |
| Plusieurs agents | Une recherche dans cent sources à la fois | Plusieurs modèles |

## Les bons signes pour un agent

- On ne peut pas écrire les étapes d'avance, parce qu'elles dépendent de ce qu'on découvre en route.
- On peut **vérifier** le résultat : un test passe, un compte tombe juste, une réservation existe.
- Une erreur se rattrape, ou une personne valide avant l'irréversible.
- Le résultat vaut plus que son prix en temps et en argent.

S'il manque la vérification, méfie-toi : personne ne saura que l'agent se trompe.

## Le calcul qui calme

Imagine un agent qui réussit chaque étape 95 fois sur 100. Sur dix étapes d'affilée, il ne va au bout que 6 fois sur 10. Bouge les curseurs :

@demo reliability

C'est pour ça qu'on raccourcit les chemins, qu'on ajoute des vérifications en route, et qu'on garde pour le code tout ce que le code sait déjà faire.

!job En entretien comme en réunion, commence par défendre la solution la plus simple. Dire « ici, un agent n'est pas nécessaire, et voici pourquoi » rassure beaucoup plus qu'un schéma avec six agents.

## Commencer bas, monter avec des preuves
Une bonne façon d'avancer : construis d'abord la version **sans IA**, même médiocre. Elle te donne trois choses : une référence à battre, une solution de secours, et une vraie compréhension du problème.

Ensuite, ajoute un seul appel au modèle, à l'endroit où les règles échouent. Mesure. S'il reste des cas où il faut chercher, essayer, revenir en arrière, là, un agent se justifie, **pour ces cas-là**. Le reste continue par le chemin court.

On appelle parfois ça un entonnoir : les règles traitent 60 %, un appel simple 30 %, l'agent 10 %. La facture et les pannes suivent la même proportion.

!try Une mairie reçoit 500 demandes par jour. Beaucoup demandent les horaires. Dessine l'entonnoir.

!answer Étage 1 : la page d'horaires bien visible, et une réponse automatique si le message contient « horaire ». Étage 2 : un appel qui classe le reste par service. Étage 3 : un agent qui peut lire un dossier en cours, pour « où en est ma demande ? ». Étage 4 : une personne. On construit dans cet ordre, et on s'arrête quand c'est suffisant.

@links
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents) : commencer par la solution la plus simple, et les cinq schémas de workflow.
- [Le guide pratique d'OpenAI](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/) : une autre façon de décider quand un agent se justifie.
- [Agents Course, Hugging Face](https://huggingface.co/learn/agents-course) : le premier chapitre reprend ces questions pas à pas.

? Tu dois extraire le nom et le montant de mille factures qui se ressemblent. Que choisis-tu ?
+ Un appel au modèle par facture, puis une vérification par le code | Les étapes sont toujours les mêmes : pas besoin que le modèle choisisse la suite.
- Un agent avec un outil « lire facture » | Il ferait la même chose, en plus lent, plus cher et moins régulier.
- Trois agents qui votent | Commence par mesurer si un seul appel suffit.

? Chaque étape réussit à 90 %. Quelle est à peu près la chance de réussir cinq étapes de suite ?
- 90 % | Ce serait vrai pour une seule étape.
+ 59 % | 0,9 multiplié cinq fois par lui-même donne environ 0,59.
- 45 % | Les pourcentages se multiplient, ils ne se soustraient pas.

? Quel signe doit te faire hésiter le plus avant de lancer un agent ?
- La tâche a plus de trois étapes | Un agent peut en faire bien plus.
+ Personne ne peut vérifier si le résultat est juste | Sans vérification, les erreurs passent inaperçues et s'accumulent.
- La tâche change selon les cas | C'est justement une bonne raison de choisir un agent.

# before-you-start
title: Ce qu'il faut savoir avant
short: Python, HTTP, JSON, Git, un peu de SQL. Pas besoin d'être expert, ni de connaître les maths du machine learning.

Ce cours suppose que tu sais déjà programmer un peu. Pas en expert : assez pour lire une fonction, la modifier, et chercher pourquoi elle plante. Voici la liste honnête, avec ce que tu dois savoir faire pour chaque point.

## Le minimum

| Sujet | Tu es prêt si tu sais… |
|---|---|
| Python | écrire une fonction, une classe simple, un `try/except`, lire un fichier |
| JSON | lire un objet imbriqué et corriger une virgule en trop |
| HTTP et API REST | faire un `POST` avec un en-tête, et dire ce que veulent dire 200, 401, 429 et 500 |
| Terminal | aller dans un dossier, lancer un script, définir une variable d'environnement |
| Git | faire une branche, un commit, une pull request, et annuler une erreur |
| SQL | écrire un `SELECT` avec un `WHERE` et une jointure |

TypeScript est la deuxième langue du métier, surtout pour les produits web. Les idées de ce cours y sont exactement les mêmes.

## Les gestes à avoir dans les doigts

Le terminal et Git, pour essayer une idée sans rien casser :

```sh
git switch -c essai            # une branche à part
git diff                       # relire ce qui a changé
git add -p                     # choisir ce qu'on garde
git commit -m "Limite à 8 tours"
git restore agent.py           # jeter une modification non enregistrée
```

Tu t'en serviras encore plus avec un agent de code : il écrit vite, et `git diff` est ta façon de le relire.

Et une requête HTTP, puisque modèles et outils passent presque tous par là :

```sh
curl -i https://api.example.com/bookings -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json" -d '{"guest": "Nora", "nights": 2}'
```

Une adresse, une méthode (`GET` pour lire, `POST` pour créer), des en-têtes, un corps en JSON, et un code en retour : 2xx, c'est bon ; 4xx, ta demande a un problème ; 5xx, c'est leur serveur.

## Ce qui sert très vite ensuite

- **L'asynchrone.** Un agent passe son temps à attendre : le modèle, une API, une base. Avec `asyncio` ou des threads, il attend dix choses à la fois au lieu d'une après l'autre.
- **Le typage.** Décrire la forme de tes données (`pydantic` en Python, `zod` en TypeScript) évite la moitié des surprises, puisque le modèle te rend du JSON.
- **Docker.** Pour enfermer le code que l'agent lance, et pour livrer le tien.
- **Les tests.** `pytest` suffit. Tu testeras d'un côté ton code, de l'autre le comportement du modèle.

## Ce dont tu n'as pas besoin

Les dérivées, la rétropropagation, PyTorch. C'est passionnant, et ça t'aidera un jour à comprendre un article. Mais on ne te demandera pas d'entraîner un modèle pour construire un agent qui réserve des trains.

!trap N'attends pas de « tout savoir » pour commencer. Le bon ordre : fais tourner [[first-call|ton premier appel]] aujourd'hui, et reviens combler les trous quand ils te gênent.

## Une règle dès maintenant : les clés

Une clé d'API est un mot de passe qui coûte de l'argent. Elle va dans une variable d'environnement ou un coffre à secrets. Jamais dans le code, jamais dans Git, jamais dans le prompt. Si elle a fui, on ne l'efface pas : on la révoque et on en crée une autre.

```py
import os

key = os.environ["API_KEY"]  # plante tout de suite si elle manque, et c'est voulu
```

## Vérifier son installation
Beaucoup abandonnent le premier jour, à cause d'une installation, pas du sujet. Fais ces contrôles avant d'aller plus loin :

```sh
python --version
git --version
ollama --version
```

Si une commande est introuvable, le programme n'est pas installé, ou le terminal ne sait pas où il est (la variable `PATH`). Ferme et rouvre le terminal avant de chercher plus loin : c'est la solution une fois sur deux. Pour tout le reste, le chapitre [[how-to-use-this|Les compétences d'à côté]] reprend chaque point.

!try Sans aide, écris un programme qui lit un fichier texte et affiche les trois mots les plus fréquents. Mets-le dans un dépôt Git, avec deux commits.

!answer Si tu y arrives en moins d'une heure, commence le chapitre sur les modèles. Si tu bloques sur Python, lis [[python-you-need]]. Si tu bloques sur les commits, lis [[git-and-github]]. Et si tout est nouveau, fais ces deux leçons avant la suite : le cours sera bien plus agréable.

@links
- [Le tutoriel officiel de Python](https://docs.python.org/fr/3/tutorial/) : en français.
- [Pro Git](https://git-scm.com/book/fr/v2) : le livre de référence, gratuit et en français.
- [MDN : HTTP](https://developer.mozilla.org/fr/docs/Web/HTTP) : les méthodes, les en-têtes, les codes.

? Le serveur répond 429. Qu'est-ce que ça veut dire ?
- La clé est mauvaise | Ce serait plutôt 401.
+ Trop de demandes, il faut ralentir | On attend un peu, puis on réessaie. Une leçon entière en parle.
- L'adresse n'existe pas | Ce serait 404.

? Ta clé d'API est partie dans un commit public. Que fais-tu en premier ?
- Supprimer le commit | Des robots lisent les dépôts publics en continu : elle est déjà copiée.
+ Révoquer la clé et en créer une autre | C'est la seule action qui la rend inutile. Nettoyer l'historique vient après.
- Rendre le dépôt privé | Trop tard, pour la même raison.

? Pourquoi l'asynchrone compte-t-il autant pour les agents ?
+ Parce qu'un agent passe l'essentiel de son temps à attendre des réponses | On peut attendre dix réponses à la fois au lieu de les attendre une par une.
- Parce que le modèle réfléchit plus vite | La vitesse du modèle ne change pas.
- Parce que Python l'exige | On peut très bien écrire un agent sans.

# first-call
title: Ton premier appel à un modèle
short: Installe un modèle gratuit sur ton ordinateur, envoie-lui un message, et regarde ce que ça consomme.

Tous les exemples du cours tournent chez toi, sans clé ni carte bancaire. On utilise [Ollama](https://ollama.com), un petit programme qui fait tourner des modèles ouverts sur ton ordinateur et leur parle en HTTP.

## Installer

1. Télécharge Ollama sur [ollama.com](https://ollama.com) et lance-le.
2. Dans un terminal, récupère le modèle qu'on utilise partout dans ce site (6,6 Go) :

```sh
ollama pull qwen3.5:9b
```

Avec moins de 8 Go de mémoire, prends un modèle plus petit et change son nom dans la variable `MODEL`. Il se trompera plus souvent, et c'est très instructif.

## Le fichier qui parle au modèle

Une seule fonction, pour tout le cours. Elle envoie la conversation entière et rend le message du modèle. Pas de bibliothèque : tu vois exactement ce qui part.

@code llm.py

## Et l'appel

@code first_call.py

Voici ce que qwen a vraiment répondu :

```out
Bread rises because yeast consumes sugars in the dough and releases carbon dioxide gas, which gets
trapped in the gluten network to create airy pockets that expand during baking.
(32, 33)
```

Les deux derniers nombres sont les plus importants pour la suite : **32 tokens lus, 33 écrits**. C'est ce qui remplit la mémoire du modèle, et c'est ce qu'on te facture chez un fournisseur. La [[tokens|leçon sur les tokens]] explique d'où ils viennent.

## Et avec un modèle payant ?

Même idée, autre adresse. Tous les fournisseurs reçoivent une liste de messages et rendent un message, avec quelques noms de champs différents. Quand tu en auras besoin :

- lis la page « quickstart » du fournisseur, le jour même : les noms des modèles changent plusieurs fois par an ;
- mets un plafond de dépenses dans la console **avant** le premier appel ;
- garde ta fonction `chat` comme seule porte d'entrée. Le jour où tu changes de modèle, tu ne changes qu'un fichier.

!job Un projet sérieux isole l'appel au modèle dans un seul endroit, comme ici. C'est là que tu ajouteras plus tard les nouveaux essais, les traces et le calcul du coût.

## Ouvrir la boîte
Affiche **toute** la réponse, pas seulement le texte. Tu y trouveras presque toujours la même chose, quel que soit le fournisseur : le message, le nombre de tokens lus et écrits, la **raison d'arrêt**, et l'identifiant du modèle.

La raison d'arrêt est la plus négligée. « Il a fini », « il a atteint la limite de longueur » et « il demande un outil » se traitent de trois façons. Un programme qui ne la regarde pas affiche des phrases coupées en deux sans s'en rendre compte.

Prends dès maintenant l'habitude d'écrire dans un journal, pour chaque appel : la date, le modèle, les tokens, la durée, la raison d'arrêt.

!try Fais dix fois le même appel, à l'identique. Compare les dix réponses et les dix durées. Qu'est-ce qui change ?

!answer Le texte change presque à chaque fois. La durée aussi, surtout celle du premier appel, qui doit charger le modèle en mémoire. Les tokens lus, eux, sont identiques. Tu viens de voir la première leçon du métier : même entrée, sorties différentes. Il faudra donc toujours juger sur plusieurs essais.

@links
- [L'API d'Ollama](https://docs.ollama.com/api) : tous les champs de la demande et de la réponse.
- [Le code du cours](https://github.com/kalmossa/you-are-the-agent/tree/main/course/code) : tous les fichiers, prêts à lancer.

? Tu relances exactement le même appel. Le modèle se souvient-il du premier ?
- Oui, dans la même session | Il n'y a pas de session : chaque appel repart de zéro.
+ Non, il ne lit que les messages envoyés cette fois | Pour qu'il « se souvienne », ton code doit renvoyer la conversation entière.
- Oui, si le modèle est local | Local ou distant, c'est pareil.

? Pourquoi faire passer tous tes appels au modèle par une seule fonction ?
- Pour aller plus vite | Elle ne change rien à la vitesse.
+ Pour changer de modèle, ajouter des essais ou des traces à un seul endroit | Tout le reste du code reste tel quel.
- Parce qu'Ollama l'impose | On pourrait appeler l'adresse depuis n'importe où.

? Ta fonction d'appel rend la réponse, puis (32, 33). Que veulent dire ces deux nombres ?
- 32 secondes et 33 mots | Ce sont des tokens, pas du temps ni des mots.
+ 32 tokens lus et 33 écrits | Ce sont ces deux nombres qui font la facture et remplissent la fenêtre.
- 32 essais, dont 33 % réussis | Il n'y a eu qu'un seul appel.
