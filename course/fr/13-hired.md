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

!nadia Merci de m'avoir accompagnée jusqu'ici. Mon studio tourne, les casseroles sont à leur place, et je dors la nuit. À ton tour de construire quelque chose. Et si ce cours t'a aidé, une étoile sur GitHub aide les autres à le trouver.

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
