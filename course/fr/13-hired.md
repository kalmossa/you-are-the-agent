# business-value
title: Est-ce que ça vaut le coup ?
short: Choisir le bon problème, compter ce qu'il rapporte, l'expliquer sans jargon, et faire en sorte que les gens s'en servent. C'est ce qui distingue un projet d'une démo.

« On voudrait un agent IA. » Pour quoi faire ? « Pour l'innovation. » Trois mois plus tard, l'agent est superbe et personne ne l'ouvre. Seize annonces sur dix-huit demandent quelqu'un qui sait parler au métier. Voilà pourquoi.

## Choisir le problème

Passe une demi-journée à côté des gens qui font le travail. Regarde, ne propose rien. Puis pose quatre questions :

1. **Ça arrive souvent ?** Dix fois par jour, pas dix fois par an.
2. **C'est agaçant ?** Les gens t'aideront s'ils veulent s'en débarrasser.
3. **Se tromper est-il réparable ?** Commence là où une erreur coûte une excuse, pas un procès.
4. **Sait-on dire si c'est réussi ?** Sinon, tu ne pourras rien prouver.

Et la cinquième, la plus honnête : **est-ce qu'un formulaire, une règle ou un bon tri suffirait ?** Si oui, [[agent-or-not|fais ça]]. On se souviendra de toi comme de la personne qui a fait gagner trois mois.

## Compter

@demo value

Le piège de ce calcul, c'est le taux de réussite. Une demande mal traitée coûte *plus* cher qu'avant : il faut la rattraper, et s'excuser. Et compte ce qui reste après la mise en ligne : la surveillance, les mises à jour, une journée par semaine de quelqu'un.

« Du temps gagné » n'est pas encore de l'argent. Que feront les gens de ces heures ? Demande-leur, et écris la réponse.

## Expliquer

| Ne dis pas | Dis plutôt |
|---|---|
| « On a un RAG hybride avec reranking » | « Il cherche dans vos procédures et montre la page » |
| « Le rappel est de 0,92 » | « Sur cent questions, il trouve la bonne page 92 fois » |
| « Le modèle hallucine parfois » | « Deux fois sur cent, il se trompe. Voici comment on le voit » |
| « C'est probabiliste » | « Deux fois la même question, deux phrases différentes, même réponse » |

Annonce le taux d'erreur **avant** qu'on te le demande. C'est ce qui fait qu'on te croira sur le reste.

## Écrire ses choix

Une page par décision importante : le contexte, ce qu'on a choisi, **ce qu'on a écarté et pourquoi**, ce qui nous ferait changer d'avis. Ça s'appelle un **ADR** (*architecture decision record*). Dans six mois, quelqu'un demandera « pourquoi pas LangGraph ? ». Ce sera peut-être toi.

## Du pilote à l'habitude

```flow
code: Une maquette -- une semaine, dix vrais cas
person: Un pilote -- cinq personnes volontaires, un mois
code: La production -- traces, tests, droits, arrêt
person: L'habitude -- formation, retours, quelqu'un à qui parler
```

Beaucoup de projets meurent entre la première case et la troisième, parce que la maquette a trop bien marché et que personne n'avait compté le reste. Décide **avant** le pilote du chiffre qui fera dire oui, et de celui qui fera dire non.

!job Le poste de **forward deployed engineer** est exactement ça : chez le client, du besoin flou jusqu'à la production. Si tu aimes autant écouter que coder, cherche ces annonces.

## Le calcul honnête
« L'agent fait gagner 10 minutes par demande, 2 000 demandes par mois, donc 333 heures. » Ce chiffre est presque toujours faux. Retire :

- les demandes où il échoue, et le temps de **rattraper** ;
- le temps de relecture ;
- les demandes qui se réglaient déjà toutes seules ;
- le coût des appels et de l'entretien.

Avec 70 % de réussite, 2 minutes de relecture sur toutes, et 5 minutes pour rattraper un échec : 14 000 − 4 000 − 3 000 = 7 000 minutes, soit 117 heures. C'est trois fois moins, et c'est toujours très bien. Surtout, personne ne pourra démonter ton chiffre.

Demande enfin ce que devient ce temps. S'il ne sert à rien de précis, le gain restera sur le papier.

!try Dans cet exemple, qu'est-ce qui rapporte le plus : passer de 70 à 80 % de réussite, ou relire en 1 minute au lieu de 2 ?

!answer 200 réussites de plus : 2 000 minutes gagnées, et 200 rattrapages évités, soit 1 000 de plus : **3 000**. La relecture plus rapide : 2 000 × 1 = **2 000**. La qualité gagne ici, mais améliorer l'écran de relecture prend peut-être deux jours, contre deux mois pour ces dix points. Compare toujours le gain à l'effort.

@links
- [Architecture decision records](https://adr.github.io/) : des modèles d'une page.
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents) : commencer simple, et ajouter seulement ce qui se justifie.
- [Google PAIR Guidebook](https://pair.withgoogle.com/guidebook/) : concevoir des produits avec de l'IA pour de vraies personnes.

? « On veut un agent pour l'innovation. » Ta première réponse ?
- « Très bien, LangGraph ou CrewAI ? » | La question du framework vient bien plus tard.
+ « Quel travail vous pèse le plus en ce moment ? » | On part d'un problème, et il aura un chiffre.
- « Impossible sans vos données » | Vrai plus tard, mais tu n'as pas encore de problème.

? L'agent traite 1 000 demandes par mois. Que faut-il soustraire au temps gagné ?
+ Le temps passé à rattraper ses erreurs et à le surveiller | Sans ça, le calcul est toujours flatteur.
- Rien, c'est du temps gagné | Il y a toujours un reste à payer.
- Le temps passé à le construire, tous les mois | Celui-là ne se paie qu'une fois.

? Quand fixe-t-on le chiffre qui décide du succès du pilote ?
- À la fin, selon les résultats | On trouve alors toujours un chiffre qui arrange.
- Pas besoin, on verra bien | Et on discutera pendant des mois.
+ Avant de commencer, avec les gens du métier | Chacun sait alors ce que oui et non veulent dire.

# projects
title: Six projets qui prouvent quelque chose
short: Un bon projet résout un vrai problème, mesure son résultat et montre ses échecs. Un seul, fini, vaut mieux que huit commencés.

« J'ai fait un chatbot avec LangChain. » Le recruteur en a vu trente cette semaine. « J'ai fait un agent qui range les factures de mon club. Il en classe 91 sur 100, et voici les 9 qu'il rate. » Là, il pose une question.

## Ce qui fait la différence

1. **Un vrai problème**, même petit, avec une vraie personne qui s'en sert.
2. **Un chiffre**, avec le nombre d'essais.
3. **Les échecs**, racontés honnêtement.
4. **Quelque chose à essayer** en moins d'une minute.

Remarque : le framework n'est pas dans la liste.

## Six idées, dans l'ordre

Chacune ajoute une brique à la précédente. Prends un sujet que tu connais : ton sport, ton association, le métier d'un proche.

| | Projet | Ce qu'il prouve | C'est fini quand |
|---|---|---|---|
| 1 | Une boucle d'agent sans framework, avec trois outils | Tu comprends ce qui se passe dessous | Elle gère une erreur d'outil et s'arrête toujours |
| 2 | Un assistant qui répond à partir de cinquante pages, avec ses sources | Recherche, citations, « je ne sais pas » | Trente questions notées, dont dix sans réponse |
| 3 | Un serveur MCP pour un service que tu utilises | Conception d'outils, protocole | Quelqu'un d'autre l'a installé |
| 4 | Un agent qui agit, avec validation humaine | Droits, reprise, sécurité | Il survit à un arrêt brutal, et dix attaques échouent |
| 5 | Un banc d'essai : le même agent, trois modèles | Mesure et statistiques | Un tableau avec réussite, prix, durée et fourchettes |
| 6 | L'un des précédents, en ligne pendant un mois | La production | Tu peux raconter une panne et sa réparation |

Tu n'as pas besoin des six. Le 2 et le 4, bien finis, couvrent la plupart des entretiens.

## La méthode qui évite d'abandonner

- **Une version en ligne le premier week-end**, même ridicule.
- **Dix cas de test le deuxième jour**, avant d'améliorer quoi que ce soit.
- **Une seule chose par semaine.**
- **Écris ce que tu apprends au fur et à mesure.** Ce sera ton README.

!trap Le projet trop gros. « Un assistant qui gère toute ma vie » ne sera jamais fini. « Un agent qui prépare ma liste de courses à partir du frigo » le sera dimanche.

## Couper jusqu'à pouvoir finir
Un projet meurt parce qu'il est trop gros. Décris-le en une phrase, puis coupe : **une** sorte d'utilisateur, **une** tâche, **une** source de données. Pas de comptes, pas de paiement, pas de belle page au début.

La première semaine, vise un résultat laid, mais complet : une vraie entrée, une vraie sortie, dix cas mesurés. Tout le reste s'ajoute sur quelque chose qui marche déjà. Écris aussi une liste « pas maintenant ». Les bonnes idées y vont, au lieu d'entrer dans le projet.

Le plus parlant pour un recruteur : l'histoire. « 58 % au départ. J'ai lu les échecs, la recherche ratait les tableaux. 81 % après. Voici ce qui échoue encore. »

!try Coupe ce projet : « Un assistant qui gère toute la vie administrative d'une famille. »

!answer « Il lit une photo de facture et dit quand la payer. » Une personne, une tâche, une source. Trente factures à toi, masquées, comme cas de test. Trois champs mesurés : montant, date, organisme. En deux semaines, tu as un outil qui te sert vraiment. Et « gérer toute la vie administrative » reste la dernière ligne du README, sous « la suite ».

@links
- [AI Engineering Hub](https://github.com/patchy631/ai-engineering-hub) : des dizaines d'exemples à lire pour trouver des idées.
- [12-Factor Agents](https://github.com/humanlayer/12-factor-agents)
- [Hugging Face Spaces](https://huggingface.co/spaces) : un endroit pour mettre ta démo en ligne, et en voir d'autres.

? Lequel de ces projets retient le plus l'attention ?
- Un chatbot général, avec six frameworks | On en voit partout, et on ne sait pas s'il marche.
+ Un petit agent, avec un vrai utilisateur, un chiffre et la liste de ses échecs | Il montre ta façon de travailler.
- Une idée géniale, pas encore commencée | Une idée ne se teste pas.

? Que fais-tu avant d'améliorer ton projet ?
+ J'écris une dizaine de cas de test | Sans eux, tu ne sais pas si tu améliores ou si tu casses.
- Je refais le logo | Tentant, mais non.
- J'ajoute un deuxième agent | Tu compliques avant de savoir ce qui manque.

? Ton projet rate 9 cas sur 100. Tu en parles ?
- Non, ça fait mauvais effet | On te demandera, et le silence fera pire effet.
- J'écris « environ 100 % » | Non.
+ Oui, avec l'explication | Savoir où un système échoue est exactement ce qu'on cherche.

# show-your-work
title: Montrer son travail
short: Un README qu'on comprend en trente secondes, une démo qui marche, et un CV qui dit ce que ça a changé.

Une personne ouvre ton dépôt entre deux réunions. Elle a une minute. Elle doit comprendre ce que ça fait, voir que ça marche, et trouver un chiffre. Le reste, elle le lira si ces trois choses y sont.

## L'ordre d'un bon README

1. **Une phrase** : ce que ça fait, pour qui.
2. **Une image ou une courte vidéo.**
3. **Un lien pour essayer**, sans installation si possible.
4. **Le résultat mesuré** : combien de cas, combien de réussis, avec quel modèle.
5. **Comment ça marche** : un schéma, dix lignes.
6. **Ce qui ne marche pas encore.**
7. **Comment le lancer**, en trois commandes testées sur une machine propre.

Aucune clé dans le dépôt, ni dans son historique. Vérifie-le avant de publier : effacer un fichier ne l'efface pas de Git.

## Le CV

| Avant | Après |
|---|---|
| « Développement d'un chatbot IA avec LangChain » | « Agent d'accueil pour un gîte : 84 % des questions traitées sans aide sur 200 échanges, le reste transmis au propriétaire » |
| « Maîtrise du prompt engineering » | « Jeu de 60 cas de test lancé à chaque modification » |
| « Passionné par l'IA » | *(à supprimer)* |

N'écris que des chiffres vrais, et que tu sais expliquer. Un chiffre modeste et solide bat un chiffre superbe dont tu ne sais pas d'où il sort.

Reprends aussi les mots de l'annonce, quand ils sont vrais : *RAG*, *MCP*, *évaluation*, *LangGraph*. Beaucoup de CV sont d'abord triés par recherche de mots.

## Écrire en public

Un article qui raconte **un** problème et sa solution vaut dix publications sur « l'avenir de l'IA ». « Mon agent payait deux fois, voici pourquoi » : voilà un bon titre. Il te sert trois fois : tu comprends mieux, on te trouve, et tu as une histoire prête pour l'entretien.

Contribuer à un projet libre marche aussi très bien. Commence par corriger une doc fausse ou reproduire un bug signalé.

!job Prépare trois histoires de deux minutes : un bug difficile, un choix que tu regrettes, une fois où les chiffres t'ont donné tort. Presque toutes les questions sur ton expérience se répondent avec l'une des trois.

## La démo de trois minutes
On te dira : « Montrez-moi. » Prépare toujours la même suite :

1. **le problème**, en une phrase et une personne : « Yasmine répond quarante fois à la même question » ;
2. **un cas simple** qui marche, en vrai ;
3. **un cas piégé** : l'agent refuse, ou demande ;
4. **les chiffres**, et comment tu les as eus ;
5. **ce qui échoue encore**, et ce que tu ferais ensuite.

Les points 3 et 5 font la différence : presque personne ne les montre. Garde une vidéo de secours, car le réseau tombera en panne ce jour-là. Et entraîne-toi avec quelqu'un qui n'est pas du métier : là où il fronce les sourcils, simplifie.

!try Réécris cette ligne de CV : « Développement d'un chatbot IA avec LangChain, RAG, Pinecone et Docker. »

!answer « Assistant qui répond aux voyageurs d'un logement : 86 % de bonnes réponses sur 120 vraies questions, passage à une personne sinon. Recherche hybride, évaluations à chaque changement. » Ce que ça fait, un chiffre avec sa mesure, puis deux choix techniques. N'écris que des nombres que tu peux expliquer : c'est la première chose qu'on te demandera.

@links
- [Oh Shit, Git!?!](https://ohshitgit.com/fr) : pour réparer un dépôt sans pleurer.
- [Retirer un secret de Git, doc GitHub](https://docs.github.com/fr/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [Make a README](https://www.makeareadme.com) : ce qu'un bon README contient, avec un modèle.

? Que met-on tout en haut d'un README ?
+ Une phrase qui dit ce que ça fait et pour qui | La personne décide en quelques secondes si elle continue.
- La liste des technologies | Elle vient après : on veut d'abord savoir à quoi ça sert.
- L'histoire du projet | Très bien, mais plus bas.

? Tu as publié une clé d'API, puis supprimé le fichier. Est-ce réglé ?
- Oui, le fichier n'est plus là | Il est toujours dans l'historique.
- Oui, si personne ne l'a vu | Des robots cherchent ces clés en permanence.
+ Non : je révoque la clé, puis je nettoie l'historique | La révoquer est la seule chose qui protège vraiment.

? Quelle ligne de CV choisis-tu ?
- « Expert en IA générative » | Ça ne se vérifie pas.
+ « 84 % des questions traitées sans aide, sur 200 échanges » | C'est précis, et ça lance la conversation.
- « 100 % de satisfaction » | Personne n'y croit.

# design-interview
title: L'entretien de conception
short: On te donne un problème flou et quarante-cinq minutes. Ce qu'on regarde, c'est ta façon de réfléchir. Voici un ordre qui marche.

« Concevez un agent de support pour un opérateur de trains. » Silence. La tentation est de dessiner tout de suite cinq agents et une base de vecteurs. Résiste. Les bons candidats commencent par poser des questions.

## Un plan en huit étapes

1. **Clarifier** (5 min). Qui s'en sert ? Combien de demandes ? Qu'est-ce qu'une réussite ? Quelle est la pire erreur possible ?
2. **Faut-il un agent ?** (2 min). Dis à voix haute ce qui peut rester du simple code.
3. **Le chemin d'une demande** (10 min). Du message à la réponse, au tableau, pour le cas le plus courant.
4. **Les outils et les droits** (5 min). Trois à six outils, avec leurs arguments. Lesquels modifient quelque chose ? Lesquels demandent un accord ?
5. **Le contexte et les données** (5 min). Ce que le modèle voit, d'où ça vient, ce qui est gardé.
6. **Mesurer** (7 min). Les premiers cas de test, les correcteurs, la surveillance.
7. **Ce qui peut casser** (6 min). Injection, panne, boucle, mauvaise réponse, client en colère.
8. **Le prix et la vitesse** (5 min). Un calcul rapide, à voix haute.

Les étapes 6 et 7 sont celles que la plupart des gens oublient. Ce sont aussi celles qu'on retient.

## Des phrases qui aident

- « Avant de dessiner, je voudrais savoir ce qui se passe si l'agent se trompe. »
- « Je commence par la version la plus simple, puis je vous dis ce qui me ferait la compliquer. »
- « Ça, je le mets dans le code, pas dans le prompt, parce que ça doit être vrai à chaque fois. »
- « Je ne sais pas. Voilà comment je le vérifierais. »

La dernière est l'une des meilleures réponses qui existent.

## Les autres épreuves

- **Du code** : souvent écrire une boucle d'agent, un appel d'outil, un petit correcteur. Entraîne-toi à la refaire sans aide.
- **Un exercice à la maison** : rends moins de fonctions, avec des tests et un paragraphe sur ce que tu ferais ensuite.
- **La relecture d'un agent cassé** : lis la trace dans l'ordre, trouve la *première* erreur.
- **Tes projets** : on creusera jusqu'à ce que tu dises « je ne sais pas ». C'est normal, c'est le but.

!job La page [Entretien](../entretien/) a des dizaines de questions avec ce qu'on attend, cinq cas de conception corrigés et des bugs à trouver. Réponds **à voix haute**, avant de lire. C'est désagréable, et c'est ce qui marche.

## Un sujet, déroulé
« Concevez un agent pour le support d'une boutique en ligne. » Une bonne réponse commence par des questions, avec une hypothèse pour chacune :

- combien de demandes ? *disons 3 000 par jour* ;
- lesquelles ? *la moitié : « où est mon colis ? »* ;
- le pire ? *rembourser à tort, montrer la commande d'un autre*.

Tu peux alors trancher. Suivi de colis : du code et un appel, pas d'agent. Retours et litiges : un agent avec quatre outils, l'identité prise dans la connexion, une limite de remboursement, une personne au-delà. Mesure : 100 vraies demandes, avec l'état final vérifié. Mise en ligne : d'abord des brouillons relus par l'équipe.

Dis à voix haute ce que tu **ne** fais pas, et pourquoi. C'est ce qu'on retient.

!try On te coupe : « Et si le modèle tombe en panne ? » Réponds en trente secondes.

!answer « Le suivi de colis continue, il peut se passer du modèle. Pour le reste, on bascule vers un second fournisseur, testé sur les mêmes cas. S'il tombe aussi, la demande va dans la file de l'équipe, et le client reçoit un délai honnête. Un disjoncteur évite d'attendre à chaque fois. Et on répète cette panne une fois par trimestre, sinon on découvrira que le secours ne marche pas. »

@links
- [AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/), le livre de Chip Huyen : la meilleure vue d'ensemble pour préparer un entretien.
- [Designing Data-Intensive Applications](https://dataintensive.net), de Martin Kleppmann : pour tout ce qui n'est pas l'IA.
- [The System Design Primer](https://github.com/donnemartin/system-design-primer) : les bases de l'entretien de conception, hors IA.

? « Concevez un agent de support. » Quelle est ta première phrase ?
- « Je prendrais LangGraph et une base de vecteurs » | Tu réponds avant de connaître le problème.
+ « Qui l'utilise, combien de fois, et quelle est la pire erreur ? » | Toute la suite dépend de ces réponses.
- « Je commence par l'agent orchestrateur » | Peut-être qu'il n'en faut aucun.

? On te pose une question dont tu ignores la réponse. Que dis-tu ?
+ « Je ne sais pas, voici comment je le vérifierais » | C'est ce que tu ferais au travail.
- J'invente avec assurance | C'est exactement le défaut qu'on reproche aux modèles.
- Je change de sujet | Ça se voit toujours.

? Dans un entretien de conception, quelles étapes oublie-t-on le plus souvent ?
- Le dessin et les outils | C'est là que tout le monde se précipite.
- Le nom du projet | On s'en passe très bien.
+ La mesure et ce qui peut casser | En parler sans qu'on te le demande te distingue.

# keep-learning
title: Rester à jour sans s'épuiser
short: Les outils changent tous les mois, les idées beaucoup moins. Apprends les secondes, et trie les premiers.

Lundi, un nouveau framework « change tout ». Mercredi, un modèle « écrase la concurrence ». Vendredi, un protocole est « mort ». Si tu suis tout, tu n'apprends rien. Il faut un filtre.

## Ce qui ne bouge pas

La boucle. Le contexte limité. Les droits. Les essais répétés. Les traces. Lire ses échecs. Un développeur qui maîtrise ça adopte n'importe quel outil nouveau en deux jours. Tout ce cours est bâti là-dessus.

## Quatre questions devant une nouveauté

1. **Quel problème règle-t-elle ?** Est-ce que je l'ai ?
2. **Qui le dit ?** Quelqu'un qui la vend, ou quelqu'un qui s'en sert ?
3. **Est-ce que ça marche sur mes vingt cas ?** Une heure suffit pour le savoir.
4. **Est-ce que ça sera là dans six mois ?** Sinon, attends.

## Une routine tenable

- **Dix minutes par jour** : une ou deux sources, pas vingt.
- **Une heure par semaine** : essayer *une* chose, avec ses propres cas.
- **Un après-midi par mois** : relire les notes de version des outils que tu utilises vraiment.

## Des sources qui valent le temps

| Source | Pour |
|---|---|
| [Simon Willison](https://simonwillison.net) | Des essais honnêtes, presque chaque jour |
| [Anthropic Engineering](https://www.anthropic.com/engineering) | Des agents en vrai, avec les erreurs |
| [Hamel Husain](https://hamel.dev) | Mesurer et améliorer |
| [Latent Space](https://latent.space) | Le métier, par ceux qui le font |
| [La doc de MCP](https://modelcontextprotocol.io) | Le protocole, à la source |
| [Hugging Face, cours sur les agents](https://huggingface.co/learn/agents-course) | Un autre cours gratuit, avec des exercices |

Et la meilleure de toutes : les traces de ton propre agent.

## Et maintenant ?

Tu as lu le cours. C'est la moitié facile. Choisis **un** problème agaçant autour de toi, et mets une première version en ligne ce week-end. Elle sera bancale. Tu écriras dix cas de test, tu liras ses erreurs, tu la répareras. À la troisième réparation, tu fais ce métier.

!yasmine Merci de m'avoir accompagnée jusqu'ici. Mon studio tourne, les casseroles sont à leur place, et je dors la nuit. À ton tour de construire quelque chose. Et si ce cours t'a aidé, une étoile sur GitHub aide les autres à le trouver.

## Lire un article de recherche en vingt minutes
Pas de la première à la dernière ligne :

1. **résumé et conclusion** : qu'affirment-ils ?
2. **figures et tableaux** : de combien, et par rapport à quoi ?
3. **la méthode, en diagonale** : pourrais-je l'expliquer avec un dessin ?
4. **les limites** : souvent la partie la plus honnête ;
5. **le code** : existe-t-il ? quelqu'un d'autre a-t-il retrouvé le résultat ?

Puis écris trois lignes : l'idée, la preuve, « est-ce que ça change quelque chose pour moi ? ». La plupart du temps, la réponse est non, et c'est très bien. Tu auras passé vingt minutes, et pas une semaine.

!try Un article annonce « 30 % d'erreurs en moins » avec une nouvelle méthode de mémoire. Quelles questions avant de l'essayer ?

!answer 30 % de quoi : de 40 à 28 erreurs sur 100, ou de 10 à 7 ? Comparé à quoi : une vraie solution actuelle, ou une version volontairement faible ? Sur combien de cas, avec combien d'essais ? À quel coût, en tokens et en secondes ? Et ton agent a-t-il seulement un problème de mémoire ? Si tes traces n'en montrent pas, range l'article et passe à la suite.

@links
- [Le code de ce cours](https://github.com/kalmossa/you-are-the-agent) : une erreur, une idée ? Ouvre une *issue*.
- [La carte AI Agents de roadmap.sh](https://roadmap.sh/ai-agents) : pour vérifier ce que tu sais déjà.

? Un nouveau framework fait le buzz. Quelle est ta première question ?
- Combien a-t-il d'étoiles ? | Elles mesurent la curiosité.
+ Quel problème règle-t-il, et est-ce que je l'ai ? | La plupart du temps, tu peux continuer ta journée.
- Comment réécrire mon projet avec ? | Attends d'avoir une raison.

? Qu'est-ce qui restera vrai le plus longtemps ?
+ Contexte limité, droits réduits, essais répétés | Les outils passent, ces idées restent.
- La syntaxe d'un framework | Elle changera sans doute avant l'été.
- Le classement des modèles | Il change presque chaque mois.

? Tu as fini le cours. Quelle est la meilleure suite ?
- Le relire une deuxième fois | Relire donne l'impression de savoir.
- Attendre la prochaine version des modèles | Il y en aura toujours une autre.
+ Construire une petite chose utile, et la mettre en ligne | C'est en réparant ses erreurs qu'on apprend le reste.
