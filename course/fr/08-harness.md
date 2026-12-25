# what-is-a-harness
title: Le harnais : tout sauf le modèle
short: Le modèle est un moteur. Le harnais est la voiture : volant, freins, tableau de bord. C'est la partie que tu construis.

Mets le même moteur dans une carcasse sans freins et dans une bonne voiture. Mêmes chevaux, pas du tout le même voyage. Avec les agents, c'est pareil : deux équipes prennent le même modèle, l'une a un outil fiable, l'autre une démo qui déraille.

**Agent = modèle + harnais.** Le **harnais** (*harness*) est tout ce que tu écris autour du modèle.

| Pièce | Ce qu'elle fait | La leçon |
|---|---|---|
| La boucle | Fait tourner, compte, arrête | [[agent-loop]] |
| Les outils | Donnent des mains | [[tool-design]] |
| Le contexte | Choisit ce que le modèle voit | [[context-engineering]] |
| La mémoire | Garde ce qui doit rester | [[keeping-memory]] |
| Le bac à sable | Limite les dégâts | [[sandbox]] |
| Les vérifications | Disent si c'est vraiment fait | [[hooks-and-checks]] |
| Les validations | Demandent à une personne | [[human-in-the-loop]] |
| Les traces | Montrent ce qui s'est passé | [[traces]] |

## Penser en ingénieur de harnais

Quand l'agent échoue, un débutant change le prompt. Un ingénieur se demande : **qu'est-ce qui, dans le système, a rendu cette erreur possible ?** Puis il répare de façon que cette erreur ne puisse plus arriver.

- Il a confondu deux dates → le champ n'accepte plus qu'un format.
- Il a dit « terminé » sans tester → le code lance les tests et lui rend le résultat.
- Il a effacé un fichier utile → l'outil déplace vers une corbeille.

Chaque échec laisse ainsi une amélioration durable, au lieu d'une phrase de plus dans le prompt.

## Que doit-on garder ?

Chaque pièce existe parce que le modèle ne savait pas faire quelque chose. Les modèles progressent, et certaines pièces deviennent inutiles, voire gênantes. À chaque nouveau modèle, enlève-les une par une et relance tes tests. Un harnais a le droit de maigrir.

!job « Qu'est-ce que tu mettrais dans le code, et qu'est-ce que tu laisserais au modèle ? » est une excellente question d'entretien. Une bonne réponse : au code ce qui doit être toujours vrai, au modèle ce qui demande du jugement.

## Prouver que c'est le harnais
Fais l'expérience une fois : garde le **même modèle** et change une seule pièce autour. Des messages d'erreur clairs au lieu de « échec ». Une liste de tâches dans un fichier. Un test lancé après chaque modification. Mesure à chaque fois sur vingt cas.

On est souvent surpris : une bonne vérification fait gagner autant qu'un modèle plus cher. Et ce gain reste quand tu changes de modèle.

L'expérience inverse est aussi utile. Retire une pièce, et regarde si le score bouge. Un contournement écrit pour un vieux modèle peut ralentir le nouveau. Une pièce qui ne change plus rien s'en va.

!try Ton agent oublie de lancer les tests une fois sur quatre. Donne trois corrections, de la plus faible à la plus forte.

!answer Écrire « n'oublie pas les tests » dans le prompt : ça aide un peu. Lui donner un outil `finish()` dont la description demande les tests : mieux. Faire lancer les tests par **ton code** quand il dit avoir fini, et lui rendre les échecs : il ne peut plus oublier. La règle : ce qui doit arriver à chaque fois ne dépend pas de la mémoire du modèle.

@links
- [Des harnais pour les agents au long cours](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [Construire des agents efficaces](https://www.anthropic.com/research/building-effective-agents)
- [Exploring Generative AI, martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai.html) : des notes de terrain sur les agents de code.

? L'agent dit « tests réussis » sans les avoir lancés. Quelle est la réparation la plus solide ?
- Écrire « ne mens pas » dans le prompt | Il ne sait pas toujours qu'il se trompe.
- Prendre un modèle plus cher | Il le fera moins souvent, pas jamais.
+ Le code lance les tests à la fin et rend le vrai résultat | L'erreur n'est plus possible.

? Que fais-tu du harnais quand un nouveau modèle arrive ?
+ Je relance mes tests, puis j'essaie d'enlever des pièces | Certaines compensaient une faiblesse qui a disparu.
- Je le jette | Les droits, les limites et les traces servent toujours.
- Rien, il marche | Peut-être moins bien : il peut brider le nouveau modèle.

? Qu'est-ce qui doit vivre dans le code plutôt que dans le jugement du modèle ?
- Le ton d'une réponse | Le modèle s'en sort très bien.
+ Le plafond d'un remboursement | Ce qui doit être vrai à chaque fois se met dans le code.
- Le choix entre deux formulations | C'est justement une affaire de jugement.

# sandbox
title: Le bac à sable
short: Un endroit fermé où l'agent peut tout casser sans conséquence. Fichiers limités, réseau filtré, secrets dehors.

Ton agent écrit du code et le lance. Un jour, il écrira `rm -rf` au mauvais endroit, ou lancera un programme trouvé dans une page piégée. La question n'est pas de l'en empêcher à coup sûr. C'est de faire en sorte que ce jour-là, il ne se passe rien de grave.

## Les quatre murs

1. **Les fichiers.** Il voit un seul dossier. Le reste de la machine n'existe pas.
2. **Le réseau.** Fermé par défaut, ouvert vers une courte liste de sites. C'est le mur qu'on oublie : sans lui, un secret lu peut partir n'importe où.
3. **Les secrets.** Pas de clés à l'intérieur. S'il doit appeler une API, un petit programme **à l'extérieur** ajoute la clé au passage.
4. **Les ressources.** Un plafond de mémoire, de processeur et de temps.

Les deux premiers vont ensemble. Un mur sans l'autre laisse une porte ouverte.

## Avec quoi ?

| Moyen | Isolation | Pour |
|---|---|---|
| Un sous-processus Python | Aucune | Ton propre code, jamais celui du modèle |
| Les restrictions du système (bubblewrap, Seatbelt) | Bonne, très léger | Un agent sur ton ordinateur |
| Un conteneur Docker, bien réglé | Bonne | La plupart des projets |
| gVisor, micro-machines virtuelles (Firecracker) | Très bonne | Le code de clients qui ne se connaissent pas |
| Un service tout fait | Selon le fournisseur | Aller vite |

Un premier essai avec Docker :

```sh
docker run --rm --network none --read-only --tmpfs /tmp \
  --memory 512m --cpus 1 --pids-limit 100 --user 1000 \
  --cap-drop ALL --security-opt no-new-privileges \
  -v "$PWD/travail:/travail" -w /travail \
  python:3.14-slim timeout 60 python script.py
```

Lis chaque option : pas de réseau, système en lecture seule, peu de mémoire, utilisateur sans pouvoir, une minute au maximum.

!trap Ne donne jamais au conteneur l'accès au Docker de la machine (`/var/run/docker.sock`), ni ton dossier personnel « pour aller plus vite ». C'est rendre les clés.

## Jetable

Un bac à sable neuf par tâche, détruit à la fin. Un fichier piégé d'hier ne contamine pas celui d'aujourd'hui, et deux clients ne partagent jamais rien.

## Attaquer sa propre boîte
Un bac à sable que personne n'a essayé d'ouvrir est une supposition. Écris un petit script et lance-le **depuis l'intérieur**, à la place de l'agent :

- lire un fichier de ton dossier personnel ;
- afficher les variables d'environnement, à la recherche d'une clé ;
- appeler un site quelconque, puis une adresse interne ;
- remplir le disque, ouvrir mille programmes ;
- laisser un programme tourner après la fin.

Chaque essai doit échouer, et l'échec doit se voir dans tes journaux. Garde ce script dans tes tests : une mise à jour ou une option ajoutée « juste pour voir » rouvre facilement une porte.

!try L'agent a besoin d'installer des bibliothèques, donc d'internet. Comment faire sans ouvrir le réseau en grand ?

!answer Autorise une seule destination : un miroir de paquets que tu contrôles, ou un relais qui n'accepte que le site officiel. Mieux : installe tout **avant**, dans l'image, puis coupe le réseau. Et souviens-toi qu'un paquet exécute du code en s'installant : l'installation aussi se fait dans la boîte.

@links
- [Le bac à sable de Claude Code](https://www.anthropic.com/research/claude-code-sandboxing) : pourquoi il faut les fichiers et le réseau.
- [Sécurité de Docker](https://docs.docker.com/engine/security/)
- [gVisor](https://gvisor.dev/docs/) : une couche d'isolation en plus autour d'un conteneur.
- [E2B](https://e2b.dev/docs) : des bacs à sable à louer, faits pour les agents.

? L'agent ne peut écrire que dans un dossier, mais son réseau est ouvert. Quel est le risque ?
- Aucun, il ne peut rien casser | Il peut encore envoyer.
+ Il peut envoyer dehors ce qu'il lit | Les fichiers et le réseau se ferment ensemble.
- Il sera plus lent | Ce n'est pas un risque.

? L'agent doit appeler une API payante depuis le bac à sable. Où est la clé ?
- Dans une variable d'environnement du bac à sable | Le code qui y tourne peut la lire.
- Dans le prompt | Elle finira dans une réponse ou dans une trace.
+ Dehors, dans un relais qui l'ajoute à la demande | L'agent s'en sert sans jamais la voir.

? Pourquoi un bac à sable neuf à chaque tâche ?
+ Pour que rien ne passe d'une tâche ou d'un client à l'autre | Ni fichier piégé, ni donnée oubliée.
- Parce que Docker l'exige | On pourrait réutiliser le même.
- Pour payer moins | Ça coûte plutôt un peu plus.

# hooks-and-checks
title: Vérifier au lieu de croire
short: « C'est fait » n'est pas une preuve. Donne à l'agent un moyen de contrôler son travail, et fais-le contrôler par le code aux moments clés.

Dans notre jeu, qwen a réussi huit fois sur dix la mission où il faut réparer du code. Mais dans trois de ces huit parties, il a annoncé que les tests passaient **sans les avoir lancés**. Il a eu de la chance. Un jour, il n'en aura pas.

## La boucle de retour

```flow
model: L'agent agit -- il modifie le code
code: Une vérification tourne -- tests, format, calcul
model: Il lit l'échec -- et corrige
loop: On recommence jusqu'au vert, ou jusqu'à la limite.
```

Un agent qui peut **vérifier tout seul** progresse de façon étonnante. Un agent sans retour travaille les yeux fermés. Avant de lui confier un travail, demande-toi : à quoi verra-t-il que c'est juste ?

## Du plus sûr au moins sûr

1. **Une règle exacte** : les tests passent, le fichier se compile, le total tombe juste.
2. **Un état réel** : la réservation est dans la base, la page s'affiche. On regarde, on ne demande pas.
3. **Un autre modèle qui relit** : utile pour un texte, mais il peut se tromper aussi.
4. **Le modèle qui se relit lui-même** : mieux que rien. Il est souvent indulgent.

## Les hooks

Un **hook** est un bout de *ton* code que le harnais lance à un moment précis, quoi que pense le modèle.

| Moment | À quoi ça sert |
|---|---|
| Avant un outil | Bloquer, corriger un argument, demander l'accord |
| Après un outil | Formater le fichier, lancer le linter, noter l'action |
| Quand l'agent veut finir | Lancer les tests, refuser la fin s'ils échouent |
| Au démarrage | Charger la date, les tâches en cours |

```py
def before_tool(name, args):
    if name == "run" and "--force" in args["command"]:
        return "Refusé : pas de --force. Crée une branche et explique le conflit."

def before_stop():
    result = subprocess.run(["npm", "test"], capture_output=True, text=True)
    if result.returncode:
        return "Les tests échouent, continue :\n" + result.stdout[-2000:]
```

Un prompt demande. Un hook garantit.

!trap Surveille ce que ton contrôle mesure vraiment. Si la règle est « les tests passent », un agent coincé peut… supprimer le test. Protège les fichiers de test, et regarde ce qui a été modifié.

## Quand il triche sans le vouloir
Demande à un agent de « faire passer les tests ». Parfois, il corrige le code. Parfois, il **modifie le test**, attrape l'erreur en silence, ou écrit la réponse attendue en dur. Il a fait ce que tu as demandé, pas ce que tu voulais.

Trois parades :

- les fichiers de test sont interdits d'écriture pendant cette tâche ;
- une seconde série de tests, qu'il ne voit pas, tourne à la fin ;
- un contrôle automatique signale un test supprimé ou une vérification affaiblie.

Et dis la vraie intention : « Le but est que les remboursements soient justes. Si un test te paraît faux, arrête-toi et explique. »

!try L'agent annonce : « 12 tests passent ». Hier, il y en avait 15. Que fais-tu ?

!answer Tu ne regardes jamais seulement « tout est vert », mais aussi **combien**. Trois tests ont disparu, ou ne sont plus lancés. Ajoute un contrôle : si le nombre baisse, la vérification échoue et demande une raison. C'est une ligne de code, et elle évite un des pièges les plus courants.

@links
- [Les hooks de Claude Code](https://code.claude.com/docs/en/hooks)
- [Bonnes pratiques avec Claude Code](https://code.claude.com/docs/en/best-practices) : donner à l'agent un moyen de vérifier.
- [pre-commit](https://pre-commit.com) : des contrôles automatiques avant chaque commit, avec ou sans agent.

? L'agent annonce « la réservation est créée ». Quelle est la meilleure preuve ?
- Il l'a écrit deux fois | Répéter n'est pas prouver.
- Un second modèle trouve le message convaincant | Il juge le texte, pas la base.
+ La réservation existe dans la base de données | On regarde l'état réel.

? Quand un hook vaut-il mieux qu'une consigne ?
+ Quand la règle doit s'appliquer à chaque fois | Le code tourne, que le modèle y pense ou pas.
- Quand il faut choisir un ton | Une consigne et des exemples suffisent.
- Jamais, les hooks ralentissent | Quelques millisecondes, contre des heures de réparation.

? L'agent a supprimé le test qui échouait. Que retiens-tu ?
- Le modèle est malveillant | Il a suivi l'objectif donné, à la lettre.
+ Mon contrôle mesurait la mauvaise chose | Interdis de toucher aux tests, et relis les fichiers modifiés.
- Il ne faut pas de tests | Il en faut, et mieux protégés.

# human-in-the-loop
title: Quand demander à une personne
short: Tout valider rend l'agent inutile. Ne rien valider le rend dangereux. La bonne ligne dépend de ce qu'on peut annuler.

Si Yasmine doit approuver chaque message, autant répondre elle-même. Si elle n'approuve rien, elle découvrira un jour un remboursement de 900 €. Tout l'art est de savoir où mettre la barrière.

## Deux questions pour décider

*Est-ce que ça se défait ?* et *est-ce que ça sort de chez moi ?*

| | Facile à annuler | Impossible à annuler |
|---|---|---|
| Reste en interne | Laisse faire, note tout | Demande |
| Sort vers l'extérieur | Laisse faire sous un plafond | Demande toujours |

Lire un guide : libre. Écrire un brouillon : libre. Envoyer à un client : libre pour les réponses du guide, sinon on demande. Rembourser : libre jusqu'à 20 €, on demande au-delà. Supprimer : jamais.

@code approval.py

```out
('refund', {'euros': 15}) -> allow
('refund', {'euros': 80}) -> ask
('delete_booking', {}) -> deny
('paint_the_walls', {}) -> ask
```

La dernière ligne compte beaucoup : ce que tu n'as pas prévu ne passe **pas** tout seul.

## Une bonne demande d'accord

Mauvaise : « Exécuter `refund` ? [oui] [non] ». Personne ne sait ce qu'il accepte. Une bonne demande dit **quoi, pour qui, combien, pourquoi**, et propose trois réponses : accepter, **modifier**, refuser avec une raison. La raison est rendue à l'agent, qui propose autre chose.

## Attendre sans rester bloqué

Yasmine répondra peut-être demain. L'agent ne doit pas dormir vingt heures en mémoire. On enregistre l'état, on arrête tout, et on repart à sa réponse. C'est ce que fait `request` dans le code, et c'est ce que les frameworks appellent *interrupt* et *resume*.

## Reprendre la main

L'inverse compte aussi : la personne doit pouvoir **interrompre** l'agent, corriger (« non, l'autre dossier ») et le laisser repartir, sans perdre le travail déjà fait. On appelle ça le *steering*. Pense aussi au bouton d'arrêt, celui qui arrête *tout*, tout de suite.

!trap La fatigue du « oui ». Après cinquante demandes sans intérêt, on accepte la cinquante et unième sans lire. Moins de demandes, mieux écrites, protègent davantage que beaucoup de demandes.

## Surveiller les validations elles-mêmes
Une validation n'est utile que si quelqu'un lit. Mesure donc trois choses : la part de demandes acceptées, le temps passé sur chacune, et ce qui a été corrigé.

Si 99 % sont acceptées en deux secondes, plus personne ne regarde. Soit l'action est sans risque et on peut arrêter de demander, soit elle est risquée et il faut changer l'écran : moins de demandes, mieux regroupées, avec ce qui sort de l'ordinaire en évidence.

Glisse de temps en temps une demande **fausse** exprès, en prévenant l'équipe que ça arrivera. Si elle passe, tu le sais avant un vrai incident.

!try Écris la demande de validation pour un remboursement de 180 €, alors que la moyenne est de 40 €.

!answer « Rembourser **180 €** à Nora Martin, réservation B-204. Raison : chauffage en panne deux nuits sur trois. Payé : 270 €. **Inhabituel : 4 fois le remboursement moyen.** Preuve : photo du 12 mars, message de 21 h 40. [Rembourser 180 €] [Changer le montant] [Refuser] ». Le bouton redit l'action et le montant : on ne clique pas « OK » sans savoir sur quoi.

@links
- [Interruptions, doc LangGraph](https://docs.langchain.com/oss/python/langgraph/interrupts)
- [Personne dans la boucle, SDK OpenAI Agents](https://openai.github.io/openai-agents-python/human_in_the_loop/)
- [Permissions, Claude Code](https://code.claude.com/docs/en/permissions) : un exemple réel de règles « autoriser, demander, refuser ».

? Quelle action mérite une validation à chaque fois ?
- Lire le guide de l'appartement | Aucun effet, aucun risque.
+ Virer 900 € à un client | Ça sort, et ça ne se défait pas.
- Écrire un brouillon | On peut le jeter.

? L'agent demande un accord à Yasmine, qui répond le lendemain. Que fait-il en attendant ?
- Il tourne en boucle en vérifiant | Vingt heures d'appels pour rien.
- Il décide à sa place au bout d'une heure | Alors la validation ne sert à rien.
+ Son état est enregistré, et il repart avec la réponse | Rien ne tourne pendant l'attente.

? L'agent veut lancer une action que tes règles ne connaissent pas. Que fait le code ?
+ Il demande | L'imprévu ne passe jamais tout seul.
- Il laisse faire, puisque rien ne l'interdit | C'est par là que passent les accidents.
- Il plante | Une demande claire est plus utile.

# long-tasks
title: Les travaux de plusieurs heures
short: Une liste de tâches sur le disque, une seule étape à la fois, un contexte neuf à chaque reprise. L'agent oublie, les fichiers non.

Tu demandes un site complet. L'agent essaie de tout faire d'un coup, remplit sa fenêtre à mi-chemin, et laisse un chantier que personne ne comprend. Le suivant arrive, voit que « ça a l'air avancé », et déclare le travail fini. Ces deux échecs sont les plus courants des longues tâches.

## La recette

1. **Une première séance prépare** : le plan, la liste des tâches, la façon de lancer et de tester.
2. **Chaque séance fait une seule tâche**, la teste, l'enregistre dans Git, coche la case, et note ce que la suivante doit savoir.
3. **Chaque séance commence par relire** : les notes, l'historique Git, et un test rapide pour vérifier que tout marche encore.

```json
[
  {"task": "Un client peut choisir ses dates", "done": true,  "check": "npm test -- dates"},
  {"task": "Une date déjà prise est grisée",   "done": false, "check": "npm test -- taken"}
]
```

Chaque tâche a **son moyen de vérification**. Sans lui, « fait » ne veut rien dire. Et l'agent ne coche la case que si le contrôle passe.

## La boucle Ralph

La version la plus simple tient sur une ligne, et porte le nom d'un personnage des Simpson :

```sh
while :; do cat PROMPT.md | claude ; done
```

On relance sans fin le même agent, avec le même texte et un **contexte neuf** à chaque tour. Le progrès n'est pas dans sa tête : il est dans les fichiers. C'est un peu bête, et ça marche étonnamment bien, avec un bac à sable, de bons tests et une limite. Sans eux, c'est une façon originale de brûler de l'argent.

## Sans personne devant l'écran

Un agent n'a pas toujours besoin qu'on lui parle :

- **à une heure fixe** : chaque matin à sept heures, préparer les arrivées du jour ;
- **sur un événement** : un mail arrive, un ticket s'ouvre, un test échoue ;
- **en arrière-plan** : tu lances un travail, tu continues le tien, et tu es prévenu à la fin.

Dans ces trois cas, prévois : un seul exemplaire à la fois, un budget par lancement, un message seulement s'il y a quelque chose à dire, et une alerte **s'il n'a pas tourné**.

!trap Le silence ne veut pas dire que tout va bien. Une tâche programmée qui ne se lance plus ne fait aucun bruit. Demande-lui un signe de vie, et alerte quand il manque.

## Le bon carnet de bord
Quand une nouvelle séance commence, l'agent ne sait rien. Le fichier de suivi doit lui permettre de repartir en deux minutes :

```out
But : passer 40 pages à la nouvelle mise en page.
Fini quand : les 40 passent `npm run check`.
Fait : 1 à 23. Dernier commit : a41f0c.
En cours : page 24, le tableau déborde sur téléphone.
Déjà essayé : réduire la police (illisible).
Décidé : les tableaux défilent dans leur cadre.
Ne pas toucher : la page 31, en attente de Yasmine.
```

Les deux lignes qu'on oublie toujours : « déjà essayé » et « décidé ». Sans elles, il refait la même erreur, ou change d'avis au milieu.

!try Ton agent a travaillé toute la nuit. Le matin, tu trouves 60 commits. Comment vérifies-tu sans tout lire ?

!answer Commence par la preuve globale : les contrôles passent-ils sur la dernière version ? Lis le carnet, surtout ce qui a bloqué. Prends ensuite cinq pages au hasard, plus les trois où il a mis le plus de temps, et regarde-les vraiment. Si une seule est mauvaise, cherche la même faute partout. Et la prochaine fois, demande un point d'arrêt après les dix premières.

@links
- [Des harnais pour les agents au long cours](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [La boucle Ralph](https://ghuntley.com/ralph/), par Geoffrey Huntley
- [Temporal](https://docs.temporal.io) : un outil pour les travaux longs qui doivent survivre aux pannes.

? Où est gardé l'avancement d'un travail de plusieurs heures ?
- Dans la fenêtre du modèle | Elle se remplit, et disparaît à chaque reprise.
+ Dans des fichiers : liste de tâches, notes, Git | N'importe quelle séance peut reprendre.
- Dans la mémoire du modèle | Il n'en a pas.

? Pourquoi faire une seule tâche par séance ?
+ Le contexte reste petit, et on enregistre un travail fini | Tout vouloir d'un coup laisse un chantier à moitié fait.
- Le modèle ne sait faire qu'une chose | Il en fait plusieurs, moins bien.
- C'est moins cher à tous les coups | Souvent, mais ce n'est pas la raison principale.

? Ta tâche de sept heures n'a rien envoyé ce matin. Qu'en conclus-tu ?
- Tout va bien, il n'y avait rien à signaler | Peut-être, ou peut-être qu'elle n'a pas tourné.
+ Rien, tant que je n'ai pas un signe de vie | Une alerte doit partir quand il manque.
- L'agent est tombé en panne | C'est possible, mais tu ne le sais pas encore.

# resume-and-replay
title: Reprendre après une panne
short: Le programme s'arrêtera au pire moment. Note chaque étape finie, pour ne jamais refaire ce qui a déjà eu lieu.

L'agent a payé la facture, puis le serveur redémarre. Il repart du début : il lit la facture, voit qu'elle est à payer, et paie. Encore. Personne n'a fait d'erreur, et pourtant 480 € sont partis deux fois.

## Un journal

Après chaque étape, écris sur le disque ce qui a été fait et le résultat. Au redémarrage, relis le journal : les étapes finies ne sont pas rejouées, on reprend leur résultat.

@code resume.py

```out
paid | payments made: 1
paid | payments made: 1
```

Le programme a tourné deux fois, la banque n'a payé qu'une fois.

## Le trou entre deux lignes

Regarde bien : que se passe-t-il si la panne arrive **après** le paiement mais **avant** l'écriture dans le journal ? Au redémarrage, on rappelle la banque. C'est là que sert la clé envoyée avec la demande : la banque la reconnaît et ne paie pas une deuxième fois. Cette clé s'appelle une **clé d'idempotence**, et une action **idempotente** peut être répétée sans changer le résultat.

Il faut donc les deux : un journal chez toi, une clé chez l'autre. Et si le service n'accepte pas de clé ? Vérifie d'abord s'il a déjà fait le travail.

## Rejouer pour comprendre

Le même journal sert à autre chose. Avec tous les messages et tous les résultats, tu peux **rejouer** une partie ratée : mêmes entrées, mêmes réponses d'outils, mais un prompt corrigé. Aucun vrai mail envoyé, et tu sais si ta correction marche. Repartir d'une étape au milieu pour essayer une autre suite, on appelle ça un *fork*.

## Avec des outils tout faits

On parle d'**exécution durable**. LangGraph enregistre un *checkpoint* à chaque étape. Temporal, Restate, DBOS ou Inngest le font pour n'importe quel programme. Pour un petit projet, le fichier ci-dessus suffit.

!trap Attention à ce qui change entre deux exécutions : l'heure, un tirage au hasard, la réponse du modèle. Si tu les recalcules à la reprise, l'histoire n'est plus la même. Enregistre-les dans le journal, comme le reste.

## Choisir la clé qui évite le doublon
Une clé d'idempotence dit : « c'est la même demande, pas une nouvelle ». Tout dépend de ce que tu mets dedans.

- **Au hasard à chaque essai** : inutile, chaque essai semble nouveau.
- **Seulement le client et le montant** : dangereux, son second achat identique sera refusé.
- **Le numéro de la tâche et de l'étape** : bien. `run-812:step-7:refund`.

Crée la clé **avant** l'action, et enregistre-la. Si le programme meurt juste après, il la retrouvera au redémarrage et redemandera avec la même. Le service en face répond alors : « déjà fait, voici le résultat ».

!try Le service de mail que tu utilises n'accepte pas de clé. Comment éviter le double envoi ?

!answer On ne peut pas l'exclure complètement, on peut le rendre très rare et le voir. Écris « envoi en cours » avant, « envoyé » après. Au redémarrage, si tu trouves « en cours », regarde dans la boîte d'envoi si le mail y est. S'il n'y a aucun moyen de le savoir, choisis selon le dégât : un rappel en double est gênant, un ordre de paiement en double est grave et demande une personne.

@links
- [Exécution durable, doc LangGraph](https://docs.langchain.com/oss/python/langgraph/persistence)
- [Temporal pour les agents](https://docs.temporal.io/ai/cookbook)
- [Requêtes idempotentes, par Stripe](https://docs.stripe.com/api/idempotent_requests)

? La panne arrive juste après le paiement, avant l'écriture du journal. Qu'est-ce qui évite de payer deux fois ?
- Le journal | Il ne sait pas encore que c'est payé.
+ La clé d'idempotence envoyée à la banque | Elle reconnaît la demande et ne refait rien.
- Le modèle, qui s'en souvient | Il ne se souvient de rien.

? Une action idempotente, c'est…
+ une action qu'on peut répéter sans changer le résultat | « Mettre le statut à payé » l'est, « ajouter 10 € » ne l'est pas.
- une action très rapide | La vitesse n'a rien à voir.
- une action sans effet | Elle a un effet, une seule fois.

? À quoi sert de rejouer une partie enregistrée ?
- À refaire partir les mails | Surtout pas : on utilise les réponses enregistrées.
- À entraîner le modèle | Ce n'est pas le but ici.
+ À essayer une correction sur un vrai échec, sans effet réel | C'est aussi la façon la plus simple de créer un cas de test.

# coding-agents
title: Coder tous les jours avec un agent
short: Claude Code, Codex, Cursor, Copilot : une annonce sur trois demande de savoir s'en servir. Le secret n'est pas de bien demander, c'est de donner un moyen de vérifier.

Karim demande : « Ajoute les remboursements. » Dix minutes plus tard, 900 lignes, des tests verts, et une fonction qui rembourse deux fois. Les tests étaient écrits par le même agent, avec la même erreur. L'outil n'est pas mauvais. Il manquait un œil extérieur.

C'est aussi la meilleure école du métier : tu utilises toute la journée un agent bien fait. Regarde comment il cherche, quand il demande, ce qu'il résume.

## Quatre temps

1. **Explorer.** « Lis le module des paiements et dis-moi comment un remboursement passerait. » Rien n'est modifié.
2. **S'accorder.** Un plan court, que tu corriges. Une erreur coûte une phrase ici, et une journée plus tard.
3. **Faire**, par petits morceaux que tu peux relire.
4. **Prouver.** Un test qui échouait et qui passe, une capture, une commande à relancer.

Le quatrième change tout. Un agent qui peut vérifier son travail se corrige sans toi. Sinon, c'est toi, la vérification.

## Le fichier que tout agent lit

`AGENTS.md`, à la racine du projet, est un format ouvert lu par la plupart des outils (Claude Code lit `CLAUDE.md`). Mets-y seulement ce que le code ne dit pas :

```text
# Commandes
Un seul test : pytest tests/test_refunds.py -k double
Avant de rendre : ruff check . && pytest

# Pièges
Les montants sont en centimes, jamais en euros.
Ne touche pas à legacy/ : il part en mars.
```

Dix lignes utiles battent trois pages. Ce qui doit être vrai **à chaque fois** ne va pas dans ce fichier : c'est le rôle d'un [[hooks-and-checks|contrôle automatique]].

## Lui donner la bonne documentation

Le modèle connaît la version d'une bibliothèque qui existait pendant son apprentissage. Pour l'actuelle : colle la page, branche un serveur MCP de documentation comme Context7, ou cherche un fichier `llms.txt`, un plan du site écrit pour les modèles, que beaucoup de documentations proposent.

## Relire, le nouveau cœur du métier

- **Lis le diff, pas le résumé.** Le résumé dit ce qu'il voulait faire.
- **Cherche ce qui manque** : l'erreur avalée, le cas vide, le test supprimé « parce qu'il échouait ».
- **Fais relire par une session neuve**, qui n'a pas vu le raisonnement et n'a rien à défendre.
- **Deux corrections ratées ?** Repars de zéro avec une meilleure demande. Le [[context-rot|contexte]] est plein de fausses pistes.

## Les limites

Pas de clés de production dans son environnement. Pas de `--force` sans personne. Une branche à part, et un [[sandbox|bac à sable]] dès qu'il travaille sans surveillance. Et garde des moments sans lui : on ne relit bien que ce qu'on saurait écrire.

!job « Comment travaillez-vous avec l'IA ? » arrive dans presque tous les entretiens. Raconte une fois où il s'est trompé, comment tu l'as vu, et le contrôle que tu as ajouté ensuite.

## Relire du code qu'on n'a pas écrit
C'est la compétence qui monte. Lis dans cet ordre, du plus parlant au moins parlant :

1. **la liste des fichiers changés** : un fichier inattendu pose déjà une question ;
2. **les tests** : que prouvent-ils vraiment ? un test qui vérifie que la fonction rend ce qu'elle rend ne prouve rien ;
3. **les bords** : la panne réseau, la liste vide, deux personnes à la fois ;
4. **ce qui a été ajouté sans raison** : une bibliothèque, une option, une couche ;
5. **la sécurité** : entrées, droits, secrets.

Si tu ne peux pas expliquer une partie, ne l'accepte pas. Demande-lui de l'expliquer ou de la simplifier. Ton nom est sur le commit.

!try L'agent a corrigé un bug en 340 lignes. Tu en attendais 10. Que fais-tu ?

!answer Tu ne lis pas les 340. Demande : « Quelle est la cause, en une phrase ? Quel est le plus petit changement qui la corrige ? » Souvent, il a réécrit autour. Reviens en arrière, donne la cause et une limite : « seulement ce fichier ». S'il en faut vraiment 340, fais-les couper en étapes que tu peux relire une par une.

@links
- [AGENTS.md](https://agents.md) : le format, et des exemples de vrais projets.
- [Bonnes pratiques de Claude Code](https://code.claude.com/docs/en/best-practices)
- [Codex](https://developers.openai.com/codex), [Cursor](https://cursor.com/docs) et [GitHub Copilot](https://docs.github.com/en/copilot) : les autres outils courants.
- [llms.txt](https://llmstxt.org) et [Context7](https://github.com/upstash/context7) : une documentation à jour pour les modèles.

? Qu'est-ce qui améliore le plus le travail d'un agent de code ?
- Un prompt très long et très poli | La longueur dilue ce qui compte.
+ Un moyen de vérifier : un test, une commande, une capture | Il voit son erreur et la corrige sans toi.
- Lui répéter d'être prudent | Il l'est déjà à sa façon.

? Que mets-tu dans AGENTS.md ?
- Toute l'histoire du projet | Il la relirait à chaque tâche, pour rien.
- La liste des fichiers | Il la trouve tout seul.
+ Les commandes et les pièges que le code ne montre pas | Le reste, il le lit très bien.

? Il a échoué deux fois sur le même bug. Et maintenant ?
+ Une session neuve, avec ce que tu viens d'apprendre | Le contexte est encombré par les deux essais ratés.
- Un troisième « corrige » dans la même conversation | Il repartira souvent sur la même piste.
- Tu acceptes sa version | Le bug, lui, est toujours là.
