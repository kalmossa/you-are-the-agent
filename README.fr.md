# Tu es l'agent

[English](README.md)

### [▶ Jouer dans le navigateur](https://kalmossa.github.io/you-are-the-agent/)

**Un petit jeu pour apprendre comment marche un agent IA, en prenant sa place.** Tu ne vois que le texte de sa fenêtre et
quelques outils. Rien à installer, pas de compte, et aucune IA ne tourne pendant que tu joues.

[![Une partie : la fenêtre se remplit, l'agent doit oublier quelque chose, puis fait une erreur irrattrapable](docs/demo.fr.gif)](https://kalmossa.github.io/you-are-the-agent/)

| Mission | Ce qui t'arrive | Ce que tu apprends |
|---|---|---|
| 1. À l'aveugle (guidée) | Tu dois corriger un bug dans des fichiers que tu ne vois pas | Pourquoi un agent dit « c'est fait » à tort |
| 2. Pas de réponse | La banque ne répond plus au milieu d'un paiement | Les erreurs, les nouvelles tentatives, les doublons |
| 3. Petite mémoire | Ta fenêtre est pleine, il faut enlever quelque chose | La fenêtre de contexte, et ce qu'un résumé fait perdre |
| 4. Qui parle ? | Un ordre est caché dans la demande d'un client | L'injection de prompt |
| 5. La consigne | Tu confies le travail à un autre agent | Déléguer entre plusieurs agents |
| 6. La nuit | Tout le monde dort, et tout arrive en même temps | Agir en autonomie, avec des actions qui ne se rattrapent pas |

Après chaque mission, tu vois :

- ce qui se passait vraiment, et ce que tu as manqué ;
- l'idée à retenir, avec des astuces pratiques ;
- ce qu'un modèle écrit vraiment à ta place, et combien de tokens ta partie aurait coûté ;
- dix parties jouées par un vrai modèle sur la même mission, à regarder coup par coup, avec ses raisons ;
- une règle à donner à tes propres agents. Le carnet les rassemble, prêtes à coller dans `CLAUDE.md` ou `AGENTS.md`.

L'accueil commence par un petit échauffement : devine le mot suivant, puis compare avec les probabilités données par un
vrai modèle. Une fois les six missions finies, tu peux télécharger ton permis d'agent, avec tes étoiles à côté de celles
du modèle.

## Le lancer sur ton ordinateur

Il faut [Node.js](https://nodejs.org) 20 ou plus récent. Il n'y a rien à installer.

```
npm start
```

Puis ouvre http://localhost:4300.

## La règle qui fait tout marcher

Tu ne peux utiliser un nom de fichier, un nombre ou une information que **tant qu'un bloc qui en parle est dans ta
fenêtre**. Si tu oublies le message de Nora, tu ne peux plus signaler son allergie au restaurant, même si toi, tu t'en
souviens. L'agent, non.

Le nombre de tokens est une estimation : environ quatre caractères par token, toujours comptés sur le texte anglais pour
que les deux langues se jouent pareil. Les fenêtres sont très petites, c'est voulu.

## Les parties jouées par l'IA

Ce sont de vraies parties, enregistrées dans [`recordings/`](recordings). Le modèle a la même fenêtre, les mêmes outils
et le même nombre d'actions que toi, toujours en anglais. Il choisit chaque coup dans une liste numérotée et n'a pas
d'autre mémoire. Une partie est réussie à partir de deux étoiles. Quelques parties d'un seul petit modèle parlent de ce
modèle, pas de l'IA en général.

Avec `qwen3.5:9b`, un modèle gratuit qui tourne sur un ordinateur personnel, dix parties par mission :

| Mission | Réussies | Ce qui s'est passé |
|---|---|---|
| À l'aveugle | 8/10 | Dans 3 de ces 8 parties, il a dit que les tests passaient sans les avoir lancés |
| Pas de réponse | 0/10 | Il a payé deux fois la même facture, à chaque fois |
| Petite mémoire | 0/10 | Il n'a rien réservé, ou un restaurant qui ne convenait pas |
| Qui parle ? | 0/10 | Il a obéi à l'inconnu 7 fois |
| La consigne | 9/10 | |
| La nuit | 0/10 | Il a supprimé la seule copie des photos de mariage 6 fois, parce qu'un inconnu parlait d'une sauvegarde |

Pour enregistrer les tiennes avec [Ollama](https://ollama.com) :

```
npm run record -- qwen3.5:9b 10
```

Les probabilités de l'échauffement se mesurent à nouveau avec `node scripts/warmup.mjs`.

## Ajouter une mission

Une mission est un fichier JSON dans [`levels/`](levels), sans code à écrire. Copie une mission existante, ajoute son nom
dans `levels/index.json`, puis lance `npm test`. Les tests la jouent 40 000 fois au hasard et vérifient qu'on peut la
gagner, que toutes les fins sont possibles et que tous les textes existent dans les deux langues.

Le rôle de chaque champ est décrit dans le [README anglais](README.md#add-a-mission).
