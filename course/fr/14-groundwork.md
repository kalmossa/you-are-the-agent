# how-to-use-this
title: Ce qu'il faut maîtriser à côté
short: Un ingénieur IA agentique est d'abord un développeur. Voici la liste de ce qui n'est pas de l'IA, et jusqu'où aller pour chaque point.

Regarde le code d'un vrai produit avec un agent : l'appel au modèle tient en dix lignes. Autour, il y en a des milliers d'autres : une API, une base de données, des tests, une page web, des droits. C'est du développement classique, et c'est là que beaucoup de projets cassent.

Ce chapitre ne remplace pas un cours sur chaque sujet. Il te dit **quoi savoir, jusqu'où, et où l'apprendre**.

| Sujet | Avant de commencer | Pour travailler |
|---|---|---|
| Python | Lire et modifier un script | Écrire un projet rangé et testé |
| Terminal, Git | Lancer, enregistrer, revenir en arrière | Branches, relectures, conflits |
| Web et API | Faire une requête | Écrire une API et la protéger |
| Bases de données | Un `SELECT` avec une jointure | Modéliser, indexer, migrer |
| Tests | Lire un message d'erreur | Tester chaque commit |
| Maths | Moyenne, pourcentage | Intervalle, vecteurs |
| Page web | Lire du HTML | Afficher une réponse en direct |
| Sécurité | Protéger ses clés | Droits, secrets, attaques courantes |

## Dans quel ordre ?

Python, puis terminal et Git, puis les API. Avec ces trois-là, tu peux suivre tout le reste du cours. Apprends les autres **quand un projet te les demande** : on retient mieux ce dont on vient d'avoir besoin.

## Combien de temps ?

Compte en projets plutôt qu'en heures. Tu es prêt quand tu sais faire ceci sans suivre un tutoriel : un programme qui lit une API, range le résultat dans une base, a trois tests, et vit dans un dépôt Git avec un README.

!trap Le piège du tutoriel : on en suit vingt, on comprend tout, et on ne sait rien faire devant une page blanche. Après chacun, ferme-le et refais la même chose avec un autre sujet.

!try Note-toi de 0 à 3 sur chaque ligne du tableau : 0, jamais vu ; 1, je comprends quand je lis ; 2, je sais faire en cherchant ; 3, je sais l'expliquer à quelqu'un.

!answer Vise 2 partout dans la colonne « Avant de commencer ». Tes 0 donnent l'ordre de lecture de ce chapitre. Ne cherche pas le 3 partout : la plupart des bons développeurs ne l'ont que sur trois ou quatre lignes.

@links
- [La roadmap Python](https://roadmap.sh/python) : le détail du langage, sujet par sujet.
- [La roadmap Backend](https://roadmap.sh/backend) : la carte complète du développement côté serveur.
- [The Missing Semester](https://missing.csail.mit.edu) : le cours du MIT sur les outils que l'école oublie.

? Dans un produit avec un agent, où se trouve la plus grande partie du code ?
- Dans l'appel au modèle | Il tient souvent en quelques lignes.
+ Autour : API, données, droits, tests | C'est du développement classique, et il en faut beaucoup.
- Dans le prompt | Un prompt long fait une page ou deux.

? Quand apprendre le SQL en profondeur ?
- Avant toute ligne d'IA | Tu risques de ne jamais commencer.
+ Quand un projet en a besoin | On retient mieux ce qu'on utilise tout de suite.
- Jamais, le modèle l'écrit | Il faut savoir lire ce qu'il écrit pour voir ses erreurs.

? Tu as suivi vingt tutoriels et tu bloques devant un projet vide. Que faire ?
- Un vingt et unième tutoriel | C'est le même exercice, avec le même résultat.
- Attendre d'être plus à l'aise | L'aisance vient en faisant.
+ Refaire un petit projet sans regarder, sur un autre sujet | C'est chercher par soi-même qui apprend.

# python-you-need
title: Le Python utile
short: Fonctions, dictionnaires, erreurs, environnements. Une petite partie du langage sert tous les jours.

Python est la langue la plus demandée dans ce métier. Bonne nouvelle : un agent n'utilise qu'une petite partie du langage.

## Ce que tu verras partout

```py
from dataclasses import dataclass

@dataclass
class Booking:
    number: str
    nights: int
    paid: bool = False

def unpaid(bookings: list[Booking]) -> list[str]:
    return [b.number for b in bookings if not b.paid]

print(unpaid([Booking("B-204", 2), Booking("B-205", 1, paid=True)]))  # ['B-204']
```

Tout est là : une **classe de données**, des **types** écrits à côté des noms, une **liste en une ligne**. Ajoute les dictionnaires (`{"role": "user"}`), les fichiers (`pathlib`) et le JSON (`json.loads`), et tu lis presque tout le code de ce cours.

## Les erreurs

```py
try:
    booking = find("B-999")
except KeyError:
    answer = "Cette réservation n'existe pas."
```

Attrape **l'erreur précise** que tu sais traiter. Un `except:` tout seul cache aussi tes fautes de frappe.

## Un environnement par projet

Deux projets veulent deux versions de la même bibliothèque ? Chacun a son **environnement virtuel**, un dossier à lui. Aujourd'hui, `uv` fait tout : `uv init`, `uv add pydantic`, `uv run main.py`. Il écrit aussi un fichier de verrou, avec les versions exactes, pour que ça marche pareil chez les autres.

## Ce qui vient ensuite

- **Les générateurs** (`yield`) : rendre les résultats un par un. C'est le streaming.
- **Les décorateurs** (`@tool`) : beaucoup de frameworks s'en servent pour déclarer un outil.
- **`with`** : ouvrir quelque chose et être sûr de le refermer.

!try Écris une fonction qui reçoit un texte et rend un dictionnaire : chaque mot, et combien de fois il apparaît. Sans bibliothèque.

!answer `counts = {}`, puis pour chaque mot de `text.lower().split()` : `counts[word] = counts.get(word, 0) + 1`. La méthode `get` avec une valeur par défaut évite l'erreur du premier passage. Ensuite, découvre `collections.Counter`, qui le fait en un appel.

@links
- [Le tutoriel Python](https://docs.python.org/fr/3/tutorial/) : l'officiel, en français.
- [uv](https://docs.astral.sh/uv/) : projets, versions et environnements.
- [Real Python](https://realpython.com) : des articles clairs, une notion à la fois.
- [Exercism, Python](https://exercism.org/tracks/python) : des exercices gratuits, avec des retours.

? Pourquoi éviter `except:` sans préciser l'erreur ?
- C'est plus lent | La vitesse ne change pas.
+ Ça cache aussi les erreurs que tu n'avais pas prévues | Une faute de frappe devient invisible.
- Python l'interdit | C'est permis, et c'est bien le problème.

? À quoi sert un environnement virtuel ?
+ À garder les bibliothèques d'un projet séparées des autres | Deux projets peuvent avoir deux versions différentes.
- À protéger l'ordinateur d'un code dangereux | Ce serait un bac à sable. L'environnement n'isole que les bibliothèques.
- À accélérer Python | Le programme tourne à la même vitesse.

? Que fait `yield` ?
- Il arrête le programme | La fonction se met en pause, puis reprend.
- Il rend toute la liste d'un coup | C'est le rôle de `return`.
+ Il rend une valeur à la fois | C'est ce qu'il faut pour afficher un texte au fur et à mesure.

# terminal-and-linux
title: Le terminal et Linux
short: Les serveurs n'ont pas de souris. Vingt commandes suffisent pour s'y sentir chez soi.

Ton agent finira sur une machine Linux, sans écran. Et un agent de code passe sa vie dans un terminal : pour comprendre ce qu'il fait, il faut savoir le lire.

## Les commandes de tous les jours

| Besoin | Commande |
|---|---|
| Où suis-je, qu'y a-t-il ici ? | `pwd`, `ls -la` |
| Lire un fichier, ou sa fin en direct | `less app.log`, `tail -f app.log` |
| Chercher un mot dans un dossier | `grep -rn "refund" src/` |
| Trouver un fichier | `find . -name "*.py"` |
| Voir ce qui tourne, et l'arrêter | `ps aux`, `kill 1234` |
| Place sur le disque | `df -h`, `du -sh *` |

## Brancher des commandes

Le symbole `|` donne la sortie de l'une à la suivante. Ici, les cinq erreurs les plus fréquentes d'un journal :

```sh
grep "ERROR" app.log | cut -d: -f3 | sort | uniq -c | sort -rn | head -5
```

Chaque morceau fait une petite chose. C'est la même idée que des outils bien dessinés pour un agent.

## Trois notions à avoir

- **Les droits.** Chaque fichier dit qui peut le lire, l'écrire, le lancer. « Permission denied » vient de là. Ajouter `sudo` partout n'est pas une réponse.
- **Les variables d'environnement.** `export API_KEY=…` : le programme la lit, elle n'est pas dans le code.
- **Le code de sortie.** 0, tout va bien. Autre chose, échec. C'est ainsi qu'un script, une CI ou un agent sait si ça a marché.

Pour une machine distante, c'est `ssh nom@adresse`. Sous Windows, **WSL** te donne un vrai Linux.

!trap `rm -rf` ne met rien à la corbeille. Avant de supprimer avec une étoile, lance la même chose avec `ls` pour voir la liste.

!try Compte les fichiers Python d'un projet, puis trouve les trois plus longs. Uniquement au terminal.

!answer `find . -name "*.py" | wc -l` pour compter, puis `find . -name "*.py" | xargs wc -l | sort -rn | head -4`. On demande 4 lignes parce que la première est le total. Si un nom de fichier contient une espace, il faut `find … -print0 | xargs -0 …`.

@links
- [The Missing Semester](https://missing.csail.mit.edu) : le terminal expliqué par le MIT, avec des exercices.
- [explainshell](https://explainshell.com) : colle une commande, chaque morceau est expliqué.
- [WSL](https://learn.microsoft.com/fr-fr/windows/wsl/install) : Linux dans Windows, en français.

? Un script se termine avec le code 1. Qu'est-ce que ça veut dire ?
- Il a trouvé une erreur à corriger, mais a réussi | La réussite, c'est 0.
+ Il a échoué | Tout code différent de 0 signale un échec.
- Il a tourné une fois | Le code ne compte pas les passages.

? Que fait le symbole `|` ?
+ Il donne la sortie d'une commande à la suivante | On construit un gros outil avec des petits.
- Il lance deux commandes au hasard | Elles sont reliées, pas séparées.
- Il écrit dans un fichier | Pour ça, c'est `>`.

? « Permission denied » en lançant un script. Le bon réflexe ?
- Mettre `sudo` devant | Tu lui donnes tous les droits sans savoir pourquoi il en manque.
- Réinstaller le système | Un peu fort pour un droit de fichier.
+ Regarder les droits avec `ls -l` | Souvent, il manque juste `chmod +x`.

# git-and-github
title: Git et GitHub
short: Git garde chaque version de ton travail. GitHub permet d'y travailler à plusieurs, et de le montrer.

Un agent de code vient de modifier douze fichiers, et plus rien ne marche. Avec Git, tu reviens en arrière en dix secondes. Sans, tu passes la soirée à chercher.

## Les quatre endroits

```flow
person: Tes fichiers
code: La zone de préparation -- git add
code: Ton historique -- git commit
tool: GitHub -- git push
```

La plupart des confusions viennent de là : on ne sait plus où se trouve son changement. `git status` répond toujours.

## Travailler à plusieurs

1. Tu crées une **branche** pour ton idée.
2. Tu fais de **petits commits**, avec un message qui dit pourquoi.
3. Tu ouvres une **pull request** : les autres relisent, les tests tournent.
4. On **fusionne**, et la branche disparaît.

Un **conflit**, c'est quand deux personnes ont changé la même ligne. Git te montre les deux versions, tu choisis, tu relances les tests. Ce n'est pas une panne.

## Se sortir d'affaire

| Problème | Solution |
|---|---|
| Je veux jeter mes modifications | `git restore fichier` |
| Mon dernier message est mauvais, et pas encore envoyé | `git commit --amend` |
| Un commit déjà envoyé casse tout | `git revert <commit>` |
| J'ai perdu un commit | `git reflog` |
| Quel commit a introduit le bug ? | `git bisect` |

`revert` ajoute un commit qui annule. Sur une branche partagée, préfère-le toujours à ce qui réécrit l'histoire.

!job On lira ton historique avant ton code. Dix commits clairs valent mieux qu'un seul nommé « final v2 ».

!try Sur un dépôt d'essai : crée une branche, change une ligne, enregistre. Reviens sur `main`, change **la même ligne** autrement, enregistre, puis fusionne.

!answer Tu obtiens un conflit, exprès. Ouvre le fichier : entre `<<<<<<<` et `=======`, c'est ta version de `main` ; entre `=======` et `>>>>>>>`, celle de la branche. Garde ce qu'il faut, efface les trois marques, puis `git add` et `git commit`. Après l'avoir fait une fois au calme, ça ne fait plus peur.

@links
- [Learn Git Branching](https://learngitbranching.js.org/?locale=fr_FR) : un jeu en français pour voir les branches bouger.
- [Pro Git](https://git-scm.com/book/fr/v2) : le livre de référence, gratuit et en français.
- [GitHub Skills](https://skills.github.com) : de petits cours à faire dans de vrais dépôts.

? Un commit déjà partagé casse le site. Quelle commande ?
- `git reset --hard` | Elle réécrit l'histoire que les autres ont déjà.
+ `git revert` | Elle ajoute un commit qui annule, sans rien effacer.
- `git commit --amend` | Elle ne corrige que ton dernier commit pas encore envoyé.

? Qu'est-ce qu'un conflit ?
- Une panne de Git | Git fait exactement son travail.
- Deux branches qui portent le même nom | Le nom n'y est pour rien.
+ Deux changements sur la même ligne | Git ne peut pas choisir à ta place.

? Pourquoi de petits commits ?
+ On relit et on annule un changement à la fois | Un gros mélange ne s'annule qu'en entier.
- Git refuse les gros | Il les accepte très bien.
- Pour en avoir beaucoup sur son profil | Personne de sérieux ne compte ça.

# web-and-apis
title: Le web et les API
short: Une adresse, une méthode, des en-têtes, un corps, un code. Tout ce que ton agent touche passe par là.

Quand un agent envoie un mail, lit un agenda ou appelle un modèle, il fait la même chose : une requête HTTP.

## Une demande, une réponse

| Partie | Exemple | À quoi ça sert |
|---|---|---|
| Méthode | `GET`, `POST`, `PATCH`, `DELETE` | Lire, créer, modifier, supprimer |
| Adresse | `/bookings/B-204?lang=fr` | De quoi on parle |
| En-têtes | `Authorization: Bearer …` | Qui parle, dans quel format |
| Corps | `{"nights": 2}` | Ce qu'on envoie |
| Code | `201` | Comment ça s'est passé |

Les codes à connaître : **200** réussi, **201** créé, **400** demande mal formée, **401** qui es-tu ?, **403** tu n'as pas le droit, **404** introuvable, **409** conflit, **429** trop vite, **500** le serveur a planté.

## Dessiner une API

- Des **noms** dans l'adresse, l'action dans la méthode : `POST /bookings`, pas `/createBooking`.
- Des listes **par pages**. Rendre 50 000 lignes d'un coup fait tomber le serveur, et déborder la fenêtre de l'agent.
- Une erreur **utile** : ce qui ne va pas, et quoi changer.
- Une documentation lisible par une machine : **OpenAPI**. Un agent peut s'en servir pour fabriquer ses outils.

## Prouver qui on est

- **Clé d'API** : un mot de passe pour un programme.
- **OAuth** : « je permets à cette application de lire mon agenda ». Elle reçoit un jeton limité, jamais ton mot de passe.
- **JWT** : un jeton signé, que le serveur vérifie sans aller voir une base. Signé ne veut pas dire secret : tout le monde peut lire son contenu.

## Quand c'est l'autre qui appelle

Au lieu de demander chaque minute « du nouveau ? », tu donnes une adresse et le service te prévient. C'est un **webhook**. Vérifie sa signature, et prévois de recevoir deux fois le même.

!try Choisis une API gratuite et sans clé, comme `https://api.github.com/repos/python/cpython`. Récupère le nombre d'étoiles en Python, avec un délai maximum et un message clair si ça échoue.

!answer Avec la bibliothèque de base : `urllib.request.urlopen(url, timeout=10)`, puis `json.load(reponse)["stargazers_count"]`. Attrape `HTTPError` pour un mauvais code et `URLError` pour un problème de réseau : ce ne sont pas les mêmes pannes, donc pas le même message. L'ordre compte, car la première est un cas particulier de la seconde.

@links
- [MDN : HTTP](https://developer.mozilla.org/fr/docs/Web/HTTP) : la référence, en français.
- [OpenAPI](https://learn.openapis.org) : décrire une API pour les gens et les machines.
- [Hoppscotch](https://hoppscotch.io) : essayer des requêtes dans le navigateur.

? 401 ou 403 : quelle est la différence ?
- Aucune | Les deux disent non, pas pour la même raison.
+ 401 : je ne sais pas qui tu es. 403 : je sais, et c'est non | Dans le premier cas, reconnecte-toi. Dans le second, ça ne changera rien.
- 401 vient du client, 403 du serveur | Tous les 4xx parlent d'un problème dans la demande.

? Que peut-on dire d'un JWT ?
- Son contenu est secret | Il est encodé, pas chiffré : tout le monde peut le lire.
- Il faut une base pour le vérifier | La signature suffit, c'est son intérêt.
+ On peut vérifier qu'il n'a pas été modifié | C'est le rôle de la signature.

? À quoi sert un webhook ?
+ À être prévenu au lieu de demander sans arrêt | Le service appelle ton adresse quand il se passe quelque chose.
- À accélérer une API | Il change qui appelle qui.
- À cacher une clé | Il en faut une pour vérifier la signature, justement.

# json-and-types
title: Le JSON et les types
short: Le modèle te rend du texte. Les types transforment ce texte en données dont tu es sûr.

Un modèle répond `{"nights": "deux"}`. Ton code attend un nombre. Sans contrôle, l'erreur apparaît dix fonctions plus loin, et tu cherches une heure.

## Vérifier à la porte

```py
from pydantic import BaseModel, Field

class Request(BaseModel):
    guest: str = Field(min_length=1)
    nights: int = Field(ge=1, le=30)

Request.model_validate_json('{"guest": "Nora", "nights": 90}')  # refusé : 30 au maximum
```

La règle vaut pour tout ce qui vient d'ailleurs : un modèle, un formulaire, un fichier, une autre équipe. **On vérifie à l'entrée, on fait confiance à l'intérieur.** En TypeScript, `zod` joue le même rôle.

## Les pièges du JSON

- Pas de commentaires, pas de virgule finale, des guillemets doubles.
- **Aucune date** : c'est du texte. Choisis le format ISO, avec le fuseau : `2026-12-25T09:00:00+01:00`.
- **L'argent** : `0.1 + 0.2` ne fait pas `0.3` avec des nombres à virgule. Compte en centimes, avec des entiers.
- **Absent, `null` et vide** sont trois choses. « Pas de téléphone », « on ne sait pas » et « elle a effacé le champ » ne se traitent pas pareil.

## Écrire des types, pour qui ?

Pour ton éditeur, qui complète et souligne. Pour un contrôleur (`mypy`, `pyright`), qui trouve des erreurs sans lancer le programme. Et pour les agents : une fonction bien typée devient un outil bien décrit, sans travail en plus.

!trap `json.loads` réussit ? Ça prouve que c'est du JSON, pas que c'est **le bon**. La forme et le sens se vérifient ensuite.

!try Écris le modèle d'un remboursement : un numéro de réservation, un montant, une raison parmi trois. Qu'est-ce qui doit être impossible ?

!answer Un montant négatif ou nul, un montant à virgule (utilise `amount_cents: int = Field(gt=0)`), une raison inventée (`Literal["cancelled", "problem", "goodwill"]`), un numéro d'une autre forme (`pattern=r"^B-\d+$"`). Reste ce qu'un type ne peut pas dire : « pas plus que ce qui a été payé ». Ça, c'est ton code qui le vérifie, avec la base.

@links
- [Pydantic](https://pydantic.dev/docs/) : la validation la plus utilisée en Python.
- [Zod](https://zod.dev) : l'équivalent en TypeScript.
- [JSON Schema](https://json-schema.org/learn/getting-started-step-by-step) : le format que lisent les modèles et les API.

? Où faut-il vérifier une donnée ?
- Dans chaque fonction | Le code se remplit de contrôles, et l'un d'eux sera oublié.
- À la fin, avant d'enregistrer | L'erreur a déjà fait son chemin.
+ Dès qu'elle entre dans le programme | Ensuite, tout le code peut lui faire confiance.

? Comment stocker 19,99 € ?
+ 1999, en centimes | Les entiers ne perdent rien.
- 19.99 | Les nombres à virgule font de petites erreurs qui s'additionnent.
- "19,99 €" | On ne calcule pas avec du texte.

? `json.loads` a réussi. Que sais-tu ?
- Que la réponse est juste | Rien ne le dit.
+ Que le texte est du JSON bien formé, rien de plus | La forme et le sens restent à vérifier.
- Que tous les champs sont là | Il faut un schéma pour le savoir.

# async-and-queues
title: Attendre sans bloquer
short: Un agent attend presque tout le temps. L'asynchrone et les files d'attente décident s'il fait attendre les autres.

Un appel au modèle dure huit secondes. Pendant ce temps, ton programme ne fait rien. Avec dix clients, le dernier attend plus d'une minute, alors que le processeur dort.

## Attendre à plusieurs

```py
import asyncio

async def ask(n):
    await asyncio.sleep(1)  # à la place d'un appel au modèle
    return n * 2

async def main():
    limit = asyncio.Semaphore(5)  # jamais plus de cinq à la fois
    async def careful(n):
        async with limit:
            return await ask(n)
    print(await asyncio.gather(*(careful(n) for n in range(10))))

asyncio.run(main())  # deux secondes au lieu de dix
```

`await` veut dire : « j'attends, occupe-toi d'autre chose ». Le **sémaphore** évite d'envoyer mille demandes d'un coup et de se faire refuser.

## Quel outil pour quelle attente ?

| Situation | Outil |
|---|---|
| Beaucoup d'attente réseau | `asyncio` |
| Une bibliothèque qui bloque | Des threads |
| Beaucoup de calcul | Plusieurs processus |
| Un travail de plusieurs minutes | Une **file d'attente** et des ouvriers |

## La file d'attente

Le site range la demande dans une file et répond tout de suite « c'est noté ». Un **ouvrier** (*worker*) la prend et la traite. S'il tombe, un autre la reprend. S'il y a foule, on ajoute des ouvriers.

Le prix à payer : un message peut arriver **deux fois**. L'ouvrier doit donc être [[resume-and-replay|idempotent]] : le refaire ne change rien. Et un message qui échoue toujours part dans une file à part, qu'une personne regarde.

!trap Un seul appel bloquant dans du code asynchrone, comme `time.sleep(5)` ou `requests.get`, arrête **tout le monde** pendant ce temps.

!try Lance le code ci-dessus. Change 5 en 1, puis en 10, et mesure la durée avant de lire la réponse.

!answer Avec 1 : dix secondes, chacun son tour. Avec 5 : deux secondes, deux vagues de cinq. Avec 10 : une seconde. Dans la vraie vie, ce n'est pas toi qui choisis le meilleur nombre, c'est la limite de débit du fournisseur.

@links
- [asyncio](https://docs.python.org/fr/3/library/asyncio.html) : la documentation officielle.
- [FastAPI : async et await](https://fastapi.tiangolo.com/fr/async/) : l'explication la plus claire, avec des burgers.
- [RabbitMQ, les tutoriels](https://www.rabbitmq.com/tutorials) : les files d'attente, pas à pas.

? Un agent attend dix réponses du réseau. Quel outil ?
+ `asyncio` | Il attend les dix en même temps, dans un seul programme.
- Dix processus | Ça marche, mais c'est lourd pour attendre.
- Rien, on ne peut pas aller plus vite | L'attente se partage très bien.

? Pourquoi un ouvrier doit-il être idempotent ?
- Pour aller plus vite | Ça n'a pas de rapport avec la vitesse.
- Parce que la file mélange les messages | L'ordre est un autre sujet.
+ Parce qu'un même message peut arriver deux fois | Il ne faut pas payer deux fois la même facture.

? À quoi sert le sémaphore ?
- À garder l'ordre des réponses | C'est `gather` qui les rend dans l'ordre.
+ À limiter le nombre d'appels en même temps | Sinon, le fournisseur te répond 429.
- À relancer ce qui échoue | Il compte les places, c'est tout.

# sql-and-databases
title: Les bases de données
short: Des tables, des clés, des index, des transactions. Ce qui reste quand l'agent a fini de parler.

Un agent oublie, une base non. Les réservations, les conversations, les accords donnés, les coûts : tout finit dans une base. **PostgreSQL** est un excellent choix par défaut, et **SQLite**, un simple fichier, suffit pour apprendre.

## Lire

```sql
SELECT g.name, COUNT(*) AS stays, SUM(b.nights) AS nights
FROM guests g
JOIN bookings b ON b.guest_id = g.id
WHERE b.status = 'paid'
GROUP BY g.name
HAVING COUNT(*) > 1
ORDER BY nights DESC;
```

Lis-la dans l'ordre où la base travaille : on prend les tables, on les relie, on filtre les lignes, on regroupe, on filtre les groupes, on trie.

## Quatre idées qui évitent les ennuis

- **Une chose, un endroit.** Le nom de Nora est dans `guests`, pas recopié dans chaque réservation. Sinon, il existera en trois versions.
- **Des contraintes.** `NOT NULL`, `UNIQUE`, clé étrangère : la base refuse l'impossible, même quand ton code se trompe.
- **Une transaction.** « Retirer ici, ajouter là » : les deux, ou rien.
- **Un index.** Comme celui d'un livre : on trouve sans tout lire. Il accélère la lecture et ralentit un peu l'écriture. `EXPLAIN` te dit si la base s'en sert.

## Jamais de texte collé

```py
db.execute("SELECT * FROM guests WHERE name = ?", (name,))  # bien
```

Si tu colles `name` dans la phrase, quelqu'un écrira un nom qui contient du SQL. C'est l'**injection SQL**, vieille de trente ans, et la cousine de l'[[prompt-injection|injection de prompt]]. La différence : celle-ci, on sait la supprimer complètement.

## Et les autres bases ?

**Redis** garde des valeurs en mémoire, très vite : caches, compteurs, limites. Les bases de **documents** rangent du JSON entier. Les bases de **vecteurs** cherchent par le sens, et PostgreSQL le fait aussi avec une extension.

!try Dans SQLite, crée `guests` et `bookings`, ajoute cinq lignes à chaque, et trouve les clients qui n'ont **jamais** réservé.

!answer `SELECT g.name FROM guests g LEFT JOIN bookings b ON b.guest_id = g.id WHERE b.id IS NULL;`. Un `JOIN` simple ne garde que ceux qui ont une réservation. Le `LEFT JOIN` garde tout le monde, avec du vide en face de ceux qui n'en ont pas, et c'est ce vide qu'on cherche.

@links
- [SQLBolt](https://sqlbolt.com) : apprendre le SQL dans le navigateur, un exercice à la fois.
- [Le tutoriel de PostgreSQL](https://www.postgresql.org/docs/current/tutorial.html) : court et sérieux.
- [Use The Index, Luke](https://use-the-index-luke.com/fr) : comprendre les index, en français.

? Une page met huit secondes à chercher un client par mail. Première idée ?
- Une machine plus puissante | Tu lirais toute la table, un peu plus vite.
+ Un index sur le mail | La base trouve la ligne sans tout parcourir.
- Une base de vecteurs | On cherche une valeur exacte, pas un sens proche.

? Pourquoi une transaction ?
+ Pour que plusieurs changements réussissent ensemble, ou pas du tout | Sinon, une panne au milieu laisse la moitié du travail.
- Pour aller plus vite | Ce n'est pas son but.
- Pour chiffrer les données | C'est un autre réglage.

? Comment éviter une injection SQL ?
- En interdisant les guillemets | On en trouvera toujours un autre moyen, et Mme O'Brien ne pourra plus s'inscrire.
- En demandant au modèle de faire attention | Une demande n'est pas une protection.
+ En passant les valeurs à part de la requête | La base sait alors que c'est une valeur, jamais un ordre.

# debug-and-test
title: Déboguer et tester
short: Trouver la cause au lieu de deviner, puis écrire le test qui empêche le bug de revenir.

Ça ne marche pas. Tu changes une ligne au hasard, puis une autre. Une heure plus tard, tu as deux bugs. Il y a une méthode.

## Chercher, dans l'ordre

1. **Reproduis-le.** Un bug que tu sais provoquer est à moitié réparé.
2. **Lis le message en entier.** En Python, la dernière ligne dit quoi, celles du dessus disent où.
3. **Coupe en deux.** La donnée est-elle bonne à mi-chemin ? Tu sais déjà de quel côté chercher.
4. **Une hypothèse, un essai.** Change une seule chose à la fois.
5. **Trouve la cause**, pas l'endroit où ça se voit.

`breakpoint()` arrête Python à cette ligne et te laisse regarder les variables. C'est souvent plus rapide que vingt `print`.

## Trois étages de tests

| Test | Il vérifie | Combien |
|---|---|---|
| Unitaire | Une fonction | Beaucoup, en millisecondes |
| Intégration | Plusieurs pièces ensemble, avec une vraie base | Quelques-uns |
| De bout en bout | Le parcours d'une personne | Très peu, les plus importants |

```py
def nights(start, end):
    return (end - start).days

def test_one_night():
    assert nights(date(2026, 12, 24), date(2026, 12, 25)) == 1
```

Les bons cas sont aux **bords** : zéro, un, vide, énorme, minuit, le 29 février, un nom avec un accent.

## Et le modèle, là-dedans ?

Il ne répond jamais tout à fait pareil : on ne le teste pas avec `==`. Remplace-le par un **faux modèle** qui rend une réponse écrite d'avance, et teste tout ton code autour. Le vrai modèle, lui, se mesure avec des [[first-eval|évaluations]].

!job Pour chaque bug corrigé, écris d'abord le test qui échoue. Il prouve que tu as compris, et le bug ne reviendra pas en silence.

!try Une fonction coupe un texte en morceaux de 500 caractères. Écris la liste des cas à tester, sans le code.

!answer Texte vide ; plus court que 500 ; exactement 500 ; 501 ; des émojis et des accents ; un mot à cheval sur la coupure. Et surtout une propriété toujours vraie : les morceaux recollés redonnent le texte de départ. Ce genre de test en remplace dix.

@links
- [pytest](https://docs.pytest.org/en/stable/getting-started.html) : l'outil de test de Python.
- [Le débogueur de Python](https://docs.python.org/fr/3/library/pdb.html) : `breakpoint()` et ses commandes.
- [Software Testing Guide](https://martinfowler.com/testing/) : les articles de Martin Fowler sur les tests.

? Un bug arrive « de temps en temps ». Par quoi commencer ?
- Ajouter un `try/except` autour | Tu le caches, il continue.
+ Trouver comment le provoquer à coup sûr | Sans ça, tu ne sauras jamais s'il est réparé.
- Réécrire le module | Tu peux réécrire le même bug.

? Comment tester ton code sans appeler le vrai modèle ?
- On ne peut pas | On teste très bien tout ce qu'il y a autour.
- Avec une température de 0 | La réponse peut encore changer, et l'appel coûte.
+ Avec un faux modèle qui rend toujours la même réponse | Rapide, gratuit, et toujours pareil.

? Quel test ajouter après avoir corrigé un bug ?
+ Celui qui échouait avant la correction | C'est la preuve, et la protection.
- Aucun, il est corrigé | Il reviendra au prochain grand changement.
- Un test de tout le site | Trop lent et trop vague pour dire ce qui a cassé.

# clean-projects
title: Ranger un projet
short: Le code est lu bien plus souvent qu'il n'est écrit. Par les autres, par toi dans six mois, et par les agents.

Un fichier de 2 000 lignes nommé `agent.py`. Le prompt est au milieu, les prix sont écrits en dur, l'envoi de mail est mélangé à la boucle. Ça marche. Personne n'ose y toucher.

## Une forme qui tient

```out
src/
  agent.py        la boucle, et rien d'autre
  tools/          un fichier par outil
  prompts/        les consignes, en texte
  storage.py      tout ce qui parle à la base
  settings.py     ce qui change selon la machine
tests/
evals/
README.md
```

L'idée derrière : **ce qui change pour des raisons différentes vit à des endroits différents.** On modifie un prompt chaque semaine, la base deux fois par an.

## Cinq habitudes

- **Des noms qui disent tout.** `unpaid_bookings` plutôt que `data2`.
- **Des fonctions courtes**, qui font une chose. Si le nom contient « et », coupe.
- **Le calcul d'un côté, les effets de l'autre.** Une fonction qui décide se teste sans réseau. Une fonction qui envoie reste toute petite.
- **La configuration dehors.** Modèle, limites, adresses : dans un fichier ou des variables.
- **Un outil qui met en forme.** `ruff` pour Python, `prettier` pour le web. Plus aucune discussion sur les espaces.

## Ne pas trop en faire

Trois lignes répétées deux fois valent mieux qu'une construction savante faite trop tôt. Attends le troisième cas. Et supprime ce qui ne sert plus : Git s'en souvient.

!job Un projet bien rangé rend aussi les agents de code meilleurs. Ils trouvent le bon fichier, suivent les exemples, et abîment moins.

!try Prends ton dernier script. Dis à voix basse ce que fait chaque fonction, en une phrase. Où as-tu dit « et » ?

!answer Chaque « et » est une coupure possible. Le cas le plus courant : « elle calcule le remboursement **et** l'envoie ». Fais-en deux : `refund_amount(booking)`, qui se teste en une ligne, et `send_refund(amount)`, qui parle à la banque. Tu pourras alors vérifier tous les cas sans jamais envoyer d'argent.

@links
- [Ruff](https://docs.astral.sh/ruff/) : met en forme et signale les erreurs, en un éclair.
- [PEP 8](https://peps.python.org/pep-0008/) : les conventions d'écriture de Python.
- [Refactoring Guru](https://refactoring.guru/fr/refactoring) : améliorer du code pas à pas, en français.

? Pourquoi séparer le calcul de l'envoi ?
- Python l'exige | Rien ne l'impose.
+ Le calcul se teste alors sans rien envoyer | Pas de réseau, pas de risque, tous les cas en une seconde.
- C'est plus rapide | La vitesse est la même.

? Où ranger le nom du modèle utilisé ?
- Dans chaque fichier qui l'appelle | Le jour où il change, tu en oublieras un.
- Dans le prompt | Le modèle ne se choisit pas lui-même.
+ Dans la configuration | Un seul endroit, qu'on change sans toucher au code.

? Trois lignes sont répétées à deux endroits. Que faire ?
+ Attendre un troisième cas | Tu verras alors ce qui est vraiment commun.
- Créer une bibliothèque | Beaucoup de travail pour six lignes.
- Tout mettre dans un seul fichier | Ça ne supprime pas la répétition.

# maths-in-brief
title: Les maths, juste ce qu'il faut
short: Moyenne, dispersion, probabilités, vecteurs. De quoi ne pas se faire avoir par un chiffre.

Pas besoin de démontrer un théorème. Il faut savoir lire un chiffre, et sentir quand il ment.

## La moyenne ne dit pas tout

Dix réponses : neuf en 1 seconde, une en 41 secondes. La moyenne est de 5 secondes, et **personne** n'a attendu 5 secondes. La **médiane** (la valeur du milieu) dit 1 : le cas courant. Le **95e centile** montre les pires. Regarde toujours les deux.

## Les probabilités s'enchaînent

Un agent réussit chaque étape 95 fois sur 100. Et dix étapes de suite ?

```py
print(0.95 ** 10)  # 0.599 : quatre fois sur dix, il rate
```

C'est peut-être le calcul le plus utile du métier. Il explique pourquoi on raccourcit les chemins, et pourquoi on vérifie en route.

## Peu d'essais, peu de certitude

8 réussites sur 10, ce n'est pas « 80 % ». C'est « quelque part entre la moitié et presque tout ». Pour un résultat deux fois plus précis, il faut **quatre fois plus** d'essais. La leçon [[luck-or-progress|Progrès, ou coup de chance ?]] en fait une méthode.

## Se tromper de deux façons

| | L'agent bloque | L'agent laisse passer |
|---|---|---|
| **Vraie fraude** | Bien vu | Raté |
| **Client honnête** | Fausse alerte | Bien vu |

La **précision** : parmi ce que j'ai bloqué, combien étaient de vraies fraudes ? Le **rappel** : parmi les vraies fraudes, combien en ai-je bloqué ? Quand l'une monte, l'autre baisse souvent. C'est au métier de choisir, pas à toi.

## Les vecteurs

Un vecteur est une liste de nombres, comme une position sur une carte à mille directions. Deux textes proches par le sens pointent dans la même direction. On compare les directions avec le **cosinus** : 1, pareil ; 0, rien à voir.

!try Une fraude touche 1 client sur 1 000. Ton détecteur trouve toutes les fraudes, et se trompe sur 1 % des clients honnêtes. Il sonne : quelle chance que ce soit une vraie fraude ?

!answer Environ 9 %. Sur 1 000 clients, il y a 1 fraude, trouvée, et 999 honnêtes, dont 10 déclenchent l'alarme pour rien. Une vraie alerte sur onze. Quand ce qu'on cherche est rare, même un bon détecteur sonne surtout pour rien. C'est vrai aussi pour un filtre d'attaques.

@links
- [Seeing Theory](https://seeing-theory.brown.edu) : les probabilités à manipuler dans le navigateur.
- [3Blue1Brown, algèbre linéaire](https://www.3blue1brown.com/topics/linear-algebra) : les vecteurs en images.
- [Khan Academy](https://fr.khanacademy.org/math/statistics-probability) : les statistiques depuis le début, en français.

? Chaque étape réussit à 90 %. Et une tâche de cinq étapes ?
- 90 % | Il faut que les cinq réussissent.
- 50 % | On multiplie, on n'enlève pas 10 à chaque fois.
+ Environ 59 % | 0,9 multiplié cinq fois par lui-même.

? Ton filtre bloque toutes les attaques, et la moitié des clients honnêtes. Comment le décrire ?
+ Bon rappel, mauvaise précision | Il n'en rate aucune, mais il accuse beaucoup trop de monde.
- Bonne précision, mauvais rappel | C'est l'inverse.
- Parfait, il bloque tout | Les clients bloqués ne seront pas de cet avis.

? Le temps moyen est bon, mais des gens se plaignent. Que regardes-tu ?
- La moyenne sur un mois | Elle cache toujours les mêmes personnes.
+ Le 95e centile | Il montre ce que vivent les moins chanceux.
- Rien, la moyenne est bonne | Ils ne se plaignent pas pour le plaisir.

# machine-learning-in-brief
title: Le machine learning en une leçon
short: Apprendre à partir d'exemples, vérifier sur d'autres. Les mots et les réflexes qui servent même sans entraîner de modèle.

Tu n'entraîneras peut-être jamais un modèle. Mais tu parleras avec des gens qui le font, et leurs réflexes valent aussi pour les agents.

## L'idée

Un programme classique suit des règles que tu écris. Un modèle **trouve** les règles à partir d'exemples. Il essaie, mesure son erreur, corrige un peu ses réglages internes (les **poids**), et recommence des millions de fois. Mesurer l'erreur, c'est la **perte**. Descendre petit à petit vers moins d'erreur, c'est la **descente de gradient**.

## Trois paquets d'exemples

| Paquet | À quoi il sert |
|---|---|
| **Entraînement** | Le modèle apprend dessus |
| **Validation** | Tu choisis tes réglages avec |
| **Test** | Tu le regardes une fois, à la fin |

Si tu règles ton modèle sur les questions du test, ta note ne veut plus rien dire. Pour un prompt, c'est pareil : corrige-le sur certains cas, puis vérifie sur **d'autres**.

## Les mots qui reviennent

- **Surapprentissage** (*overfitting*) : il connaît ses exemples par cœur et rate le reste.
- **Fuite** (*leakage*) : la réponse s'est glissée dans les données. Le score est magnifique, puis tout s'écroule en vrai.
- **Dérive** (*drift*) : le monde a changé, pas le modèle.
- **Référence** (*baseline*) : la solution bête à battre. « Toujours répondre non » fait parfois 95 %.

## Quand un petit modèle suffit

Trier des messages en cinq catégories, mille fois par minute ? Un petit modèle classique, entraîné sur quelques milliers d'exemples, répond en une milliseconde et ne coûte presque rien. Un grand modèle de langage peut t'aider à **étiqueter** ces exemples.

!trap « 95 % de réussite » sur un problème où 95 % des réponses sont « non » : le modèle n'a peut-être rien appris. Demande toujours ce que fait la solution bête.

!try Tu veux prédire si un client va annuler. Dans tes données, une colonne s'appelle `refund_date`. Quel est le problème ?

!answer C'est une fuite. On ne rembourse que ceux qui ont déjà annulé, donc la colonne contient la réponse. Le modèle aura une note parfaite et ne servira à rien, car le jour de la prédiction cette case sera vide. La bonne question pour chaque colonne : « est-ce que je connais cette valeur **au moment** où je dois décider ? »

@links
- [Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course?hl=fr) : le cours gratuit de Google, en français.
- [scikit-learn](https://scikit-learn.org/stable/getting_started.html) : le machine learning classique en Python.
- [Kaggle Learn](https://www.kaggle.com/learn) : de petits cours pratiques et gratuits.

? Tu améliores un prompt jusqu'à réussir tes 20 cas. Que faut-il encore ?
- Rien, 20 sur 20 | Tu l'as peut-être seulement ajusté à ces vingt-là.
- Un modèle plus gros | Ce n'est pas la question.
+ L'essayer sur d'autres cas | C'est le même réflexe que le paquet de test.

? Qu'est-ce qu'une fuite de données, en machine learning ?
+ La réponse se cache dans les données d'entrée | Le score est faux, et on s'en aperçoit trop tard.
- Un vol de fichiers | C'est l'autre sens du mot, en sécurité.
- Un modèle qui oublie | Rien ne s'échappe du modèle ici.

? Trier 1 000 messages par minute en cinq catégories fixes. Le meilleur choix ?
- Un très grand modèle, avec un long prompt | Ça marche, mais c'est cher et lent pour un tri.
+ Un petit modèle entraîné pour ça | Rapide, presque gratuit, et assez bon.
- Un agent avec des outils | Il n'y a rien à décider ni à chercher.

# web-pages-in-brief
title: Montrer son agent : la page web
short: HTML, CSS, JavaScript, et ce qu'il faut de plus quand la réponse arrive mot par mot.

Un agent dans un terminal impressionne les développeurs. Pour les autres, il faut une page. Pas besoin d'être designer : il faut qu'on comprenne ce qui se passe.

## Les trois couches

**HTML** dit ce qu'il y a, **CSS** à quoi ça ressemble, **JavaScript** ce qui bouge. **TypeScript** est du JavaScript avec des types : dans les offres, c'est la deuxième langue du métier. **React** construit la page à partir de morceaux réutilisables.

## Lire une réponse au fur et à mesure

```js
const response = await fetch("/chat", { method: "POST", body: question });
const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
for (;;) {
  const { done, value } = await reader.read();
  if (done) break;
  answer.textContent += value;  // du texte, jamais du HTML
}
```

Le dernier commentaire compte. Avec `innerHTML`, un texte écrit par le modèle, donc peut-être par un inconnu, pourrait exécuter du code chez ton utilisateur. C'est une faille **XSS**.

## Ce qu'une bonne interface d'agent montre

- **Ce qu'il fait** : « je lis ta réservation… », pas une roue qui tourne.
- **Un bouton stop**, qui arrête vraiment.
- **Ses sources**, cliquables.
- **Ce qu'il va faire** avant un geste important, avec de quoi modifier.
- **L'échec**, avec une suite possible : réessayer, ou parler à quelqu'un.

Et pour tout le monde : au clavier, avec un lecteur d'écran, sur un petit téléphone.

## Aller vite au début

**Streamlit** et **Gradio** font une page en vingt lignes de Python. Parfait pour montrer une idée ou un outil interne. Pour un vrai produit, passe à une vraie page web.

!trap La clé d'API ne va **jamais** dans la page. Tout ce qui est dans un navigateur peut être lu. La page parle à ton serveur, et ton serveur parle au modèle.

!try Ton agent met vingt secondes à répondre. Sans le rendre plus rapide, trouve trois façons de rendre l'attente supportable.

!answer Afficher les étapes en vrai (« 3 studios trouvés, je compare les prix »). Montrer les premiers mots dès qu'ils arrivent. Laisser faire autre chose et prévenir à la fin. À éviter : la fausse barre de progression, qui reste bloquée à 99 % et fait perdre confiance.

@links
- [MDN : apprendre le web](https://developer.mozilla.org/fr/docs/Learn_web_development) : HTML, CSS et JavaScript, en français.
- [Le manuel TypeScript](https://www.typescriptlang.org/docs/handbook/intro.html) : l'officiel.
- [React : apprendre](https://fr.react.dev/learn) : le tutoriel officiel, en français.
- [Gradio](https://www.gradio.app/guides/quickstart) : une page pour ton agent, en quelques lignes.

? Où mettre la clé du modèle ?
- Dans le JavaScript, un peu cachée | Tout ce que le navigateur reçoit se lit en deux clics.
+ Sur ton serveur | La page parle au serveur, qui garde la clé.
- Dans un cookie | Il est dans le navigateur, lui aussi.

? Pourquoi `textContent` plutôt que `innerHTML` pour la réponse du modèle ?
- C'est plus joli | Le style n'y change rien.
- C'est obligatoire avec le streaming | Les deux fonctionnent.
+ Le texte ne pourra jamais devenir du code | Un inconnu a pu en glisser dans ce que le modèle a lu.

? L'agent travaille vingt secondes. Que montrer ?
+ Ce qu'il est en train de faire | On attend plus volontiers quand on comprend.
- Une roue qui tourne | On ne sait pas s'il travaille ou s'il est bloqué.
- Rien, pour ne pas déranger | On croira que c'est cassé, et on recliquera.

# security-basics
title: Les bases de la sécurité
short: Peu de droits, rien de secret dans le code, ne faire confiance à aucune entrée. Les règles d'avant l'IA, qui comptent encore plus avec elle.

Un agent ajoute de nouveaux dangers, mais la plupart des accidents viennent des anciens : une clé publiée, une porte laissée ouverte, un droit trop large.

## Cinq réflexes

1. **Le moins de droits possible.** Lecture seule par défaut. On ajoute quand c'est nécessaire, on retire après.
2. **Plusieurs barrières.** Suppose que chacune peut céder. Que reste-t-il derrière ?
3. **Ne crois aucune entrée** : formulaire, fichier, adresse, réponse d'API, texte du modèle.
4. **Refuse par défaut.** Une liste de ce qui est permis, pas de ce qui est interdit.
5. **Garde une trace** de qui a fait quoi.

## Les secrets

Dans un gestionnaire de secrets ou des variables d'environnement. Un `.gitignore` qui contient `.env`. Un détecteur avant chaque commit. Et une clé différente par usage : quand l'une fuit, tu ne coupes que celle-là.

## Les attaques à connaître

| Nom | Ce qui se passe | La parade |
|---|---|---|
| Injection SQL | Une valeur devient un ordre | Des paramètres |
| XSS | Un texte devient du code dans la page | Échapper, `textContent` |
| SSRF | Ton serveur va chercher une adresse interne | Une liste d'adresses permises |
| Accès direct | Changer `/bills/12` en `/bills/13` | Vérifier à qui est la facture |
| Dépendance piégée | Une bibliothèque presque du bon nom | Vérifier le nom, verrouiller les versions |

La **SSRF** mérite ton attention : un agent avec un outil « lire une page web » en est une toute prête.

## Chiffrer, hacher

**Chiffrer**, c'est réversible avec une clé : pour les données. **Hacher**, c'est à sens unique : pour les mots de passe, avec un algorithme lent fait pour ça (Argon2, bcrypt). Et n'invente jamais le tien.

!try Ton agent a un outil `fetch_page(url)`. Un client lui demande de lire `http://169.254.169.254/`. Qu'est-ce que c'est, et que fais-tu ?

!answer Chez beaucoup d'hébergeurs, cette adresse interne donne des informations sur la machine, parfois ses clés. C'est une SSRF. Dans le code de l'outil : n'accepter que `https`, résoudre le nom, refuser toute adresse interne, refaire le contrôle après chaque redirection. Et si possible, lancer l'outil sur un réseau qui n'a accès à rien d'interne.

@links
- [OWASP Top 10](https://owasp.org/www-project-top-ten/) : les failles les plus courantes du web.
- [Web Security Academy](https://portswigger.net/web-security) : apprendre en attaquant des sites faits pour ça, gratuitement.
- [Les guides de l'ANSSI](https://cyber.gouv.fr/publications) : les bonnes pratiques de l'agence française.

? Comment enregistrer les mots de passe de tes utilisateurs ?
- Chiffrés, avec une clé bien gardée | Si la clé fuit, tous les mots de passe sont lisibles.
+ Hachés, avec un algorithme lent | On peut vérifier un mot de passe sans jamais pouvoir le relire.
- En clair dans une base privée | Une seule fuite, et tout est perdu.

? Autoriser ce qui est permis, ou bloquer ce qui est dangereux ?
+ Autoriser une liste | Ce que tu n'as pas prévu est refusé.
- Bloquer une liste | Il manquera toujours un cas.
- Les deux se valent | En cas d'oubli, l'un bloque et l'autre laisse passer.

? Pourquoi une clé par usage ?
- C'est plus rapide | Ça n'a pas d'effet sur la vitesse.
- Les fournisseurs l'exigent | Ils le conseillent, sans l'imposer.
+ Quand l'une fuit, on la coupe sans tout arrêter | Et on sait tout de suite d'où vient la fuite.

# working-with-people
title: Travailler avec les autres
short: Comprendre le vrai besoin, écrire clairement, lire l'anglais, dire ce qu'on ne sait pas. La moitié du métier, et souvent celle qui décide.

On te demande « un agent pour le service client ». Tu en construis un. Personne ne s'en sert : le vrai problème, c'était un formulaire incompréhensible. Le code était bon.

## Trouver le vrai besoin

- **« Montre-moi. »** Une heure à côté de la personne qui fait le travail t'apprend plus que dix réunions.
- **« Et si on ne faisait rien ? »** La réponse donne la valeur du projet.
- **« Comment saurez-vous que ça marche ? »** Écris la réponse avec eux, en chiffres. Ce sera ta première évaluation.
- **« Qu'est-ce qui serait grave ? »** Ce sera ta liste de garde-fous.

## Écrire

Un bon message se comprend sans toi. D'abord la **conclusion**, puis ce que tu attends du lecteur, puis les détails.

> On garde le modèle actuel. Le nouveau est 12 % moins cher, mais il rate deux fois plus de remboursements. J'ai besoin de ton accord avant jeudi. Les 200 cas sont ici.

Pour demander de l'aide : ce que tu voulais, ce que tu as fait, ce qui est arrivé, ce que tu as déjà essayé. Souvent, tu trouves la réponse en l'écrivant.

## L'anglais

La documentation, les erreurs, les articles et beaucoup d'équipes sont en anglais. Tu n'as pas besoin d'un bel accent. Lis chaque jour une page de doc dans sa langue, et écris tes commits en anglais. En trois mois, ça change tout.

## Parler d'IA à ceux qui n'en font pas

Pas de « révolution », pas de « tokens ». Dis ce que ça fait, **combien de fois ça se trompe**, et ce qui se passe quand ça se trompe. On te fera davantage confiance avec « il a raison 92 fois sur 100, et passe la main sinon » qu'avec une démo parfaite.

!job Donner une durée ? Découpe en morceaux d'un ou deux jours, dis ce que tu ne sais pas encore, et préviens dès que ça glisse. Un retard annoncé tôt est un détail. Annoncé le dernier jour, c'est une crise.

!try Ton responsable te demande : « On peut mettre l'agent en ligne vendredi ? » Il réussit 41 cas sur 50, et deux échecs sont des remboursements à tort. Écris ta réponse en quatre phrases.

!answer Par exemple : « Pas pour les remboursements : sur 50 essais, il en a accordé deux à tort. Je propose de l'ouvrir vendredi pour les questions simples, et de faire valider chaque remboursement par une personne. Ça couvre l'essentiel des demandes sans risque d'argent. Il me faut ton accord, et le nom de la personne qui validera. » Un non, une solution, une raison, une demande claire.

@links
- [Technical Writing](https://developers.google.com/tech-writing) : les cours gratuits de Google pour écrire clairement.
- [How to ask good questions](https://jvns.ca/blog/good-questions/) : l'article de Julia Evans, très concret.
- [BBC Learning English](https://www.bbc.co.uk/learningenglish) : de l'anglais gratuit, un peu chaque jour.

? « Fais-nous un agent pour le support. » Ta première action ?
- Choisir un framework | Tu ne connais pas encore le problème.
- Écrire le prompt système | Pour dire quoi, au juste ?
+ Regarder quelqu'un faire ce travail | Le vrai problème est souvent ailleurs que dans la demande.

? Par quoi commence un bon compte rendu ?
+ La conclusion | Le lecteur pressé a l'essentiel, les autres continuent.
- Le contexte, dans l'ordre | On perd les gens avant l'information utile.
- La méthode | Elle intéresse surtout ceux qui voudront vérifier.

? Un directeur demande si l'agent est fiable. La meilleure réponse ?
- « Oui, c'est la dernière technologie » | Ça ne dit rien, et la première erreur coûtera cher.
+ « 92 fois sur 100, et sinon il passe la main » | Un chiffre, et ce qui se passe quand ça rate.
- « Personne ne peut le savoir » | On peut le mesurer, c'est même ton travail.
