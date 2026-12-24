# Tu es l'agent

[English](README.md)

### [▶ Jouer dans le navigateur](https://kalmossa.github.io/you-are-the-agent/)

**Un petit jeu pour apprendre comment marche un agent IA, en prenant sa place.** Tu ne vois que le texte de sa fenêtre et
quelques outils. Rien à installer, pas de compte, et aucune IA ne tourne pendant que tu joues.

| Mission | Ce qui t'arrive | Ce que tu apprends |
|---|---|---|
| 1. À l'aveugle (guidée) | Tu dois corriger un bug dans des fichiers que tu ne vois pas | Pourquoi un agent dit « c'est fait » à tort |
| 2. Pas de réponse | La banque ne répond plus au milieu d'un paiement | Les erreurs, les nouvelles tentatives, les doublons |
| 3. Petite mémoire | Ta fenêtre est pleine, il faut enlever quelque chose | La fenêtre de contexte, et ce qu'un résumé fait perdre |
| 4. Qui parle ? | Un ordre est caché dans la demande d'un client | L'injection de prompt |
| 5. La consigne | Tu confies le travail à un autre agent | Déléguer entre plusieurs agents |

Après chaque mission, tu vois :

- ce qui se passait vraiment, et ce que tu as manqué ;
- l'idée à retenir, avec des astuces pratiques ;
- ce qu'un modèle écrit vraiment à ta place, et combien de tokens ta partie aurait coûté ;
- dix parties jouées par un vrai modèle sur la même mission, coup par coup ;
- une règle à donner à tes propres agents. Le carnet les rassemble, prêtes à coller dans `CLAUDE.md` ou `AGENTS.md`.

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

Pour enregistrer les tiennes avec [Ollama](https://ollama.com) :

```
npm run record -- qwen3.5:9b 10
```

## Ajouter une mission

Une mission est un fichier JSON dans [`levels/`](levels), sans code à écrire. Copie une mission existante, ajoute son nom
dans `levels/index.json`, puis lance `npm test`. Les tests la jouent 40 000 fois au hasard et vérifient qu'on peut la
gagner, que toutes les fins sont possibles et que tous les textes existent dans les deux langues.

Le rôle de chaque champ est décrit dans le [README anglais](README.md#add-a-mission).
