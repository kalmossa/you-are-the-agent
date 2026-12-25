# lost-call
title: L'agent s'arrête au milieu
« Compare le prix à Lyon et à Lille. » Parfois, l'agent répond. Parfois, l'API rend une erreur 400.

```py
message = model.call(messages, tools)
messages.append(message)
if message.tool_calls:
    call = message.tool_calls[0]
    result = run(call.name, call.arguments)
    messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
```

===

Le modèle a demandé **deux** outils d'un coup, un par ville. Le code n'exécute que le premier. L'API voit une demande sans réponse et refuse la suite.

```py
for call in message.tool_calls:
    result = run(call.name, call.arguments)
    messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
```

Chaque appel doit recevoir un résultat, même quand il échoue ou qu'on le refuse. Voir [[parallel-calls]].

# expensive-clock
title: La facture a été multipliée par cinq
Le prompt a gagné une ligne, très utile. La qualité est la même. Le coût, non.

```py
system = f"""Nous sommes le {datetime.now():%d/%m/%Y %H:%M:%S}.
Tu réponds aux clients du studio de Yasmine.
{house_guide}"""
```

===

L'heure change **à chaque seconde**, et elle est tout au début. Le début n'est donc jamais identique, et le cache ne sert plus : le guide entier est repayé plein tarif à chaque étape.

Mets ce qui est stable au début, et la date à la fin, dans le dernier message. Si le jour suffit, donne seulement le jour. Voir [[prompt-caching]].

# new-key
title: Payé deux fois, malgré la clé
L'équipe a bien pensé à l'idempotence. Et pourtant.

```py
def pay(invoice):
    for attempt in range(3):
        try:
            return bank.pay(invoice.iban, invoice.amount, key=str(uuid4()))
        except TimeoutError:
            time.sleep(2 ** attempt)
```

===

La clé est créée **à chaque essai**. Pour la banque, ce sont trois paiements différents. La clé doit désigner l'action, pas la tentative :

```py
key = f"invoice-{invoice.number}"
```

Autre souci : après trois échecs, la fonction ne rend rien, et l'agent peut croire que tout va bien. Il faut lever une erreur claire : « statut inconnu, à vérifier avant de recommencer ». Voir [[resume-and-replay]].

# who-are-you
title: L'outil trop confiant
Un outil simple, bien décrit, avec des types. Qu'est-ce qui ne va pas ?

```py
@tool
def list_bookings(customer_email: str) -> list[dict]:
    """Rend les réservations du client. Demande-lui son adresse mail."""
    return db.query("SELECT * FROM bookings WHERE email = %s", [customer_email])
```

===

N'importe qui peut donner l'adresse de quelqu'un d'autre, et lire ses réservations. Le modèle remplit le champ avec ce qu'on lui dit.

L'identité doit venir de la connexion, dans le code, et ne pas être un argument :

```py
def list_bookings_for(user):
    @tool
    def list_bookings() -> list[dict]:
        """Rend les réservations de la personne connectée."""
        return db.query("SELECT number, start, nights FROM bookings WHERE user_id = %s", [user.id])
    return list_bookings
```

Au passage, `SELECT *` envoie au modèle tout ce que contient la table, téléphone et notes privées compris. Voir [[agent-identity]].

# perfect-score
title: 100 % de réussite
Le tableau de bord est tout vert depuis trois semaines. Méfiance.

```py
def grade(case):
    try:
        answer = agent(case["question"])
        verdict = judge(f"Cette réponse est-elle correcte ? {answer}")
        return "correct" in verdict.lower()
    except Exception:
        return True  # ne pas bloquer la mise en ligne
```

===

Trois erreurs, et chacune suffit.

1. **« incorrect » contient « correct ».** Le contrôle dit oui dans les deux cas. Demande une valeur fermée, comme `pass` ou `fail`.
2. **Une panne compte comme une réussite.** Une erreur doit être comptée à part, et visible.
3. **Le juge n'a pas la bonne réponse.** On lui demande si c'est juste sans lui donner la page de référence : il juge au style.

Le réflexe à garder : avant de croire un correcteur, donne-lui une réponse **fausse** et vérifie qu'il dit non. Voir [[llm-judge]].

# empty-search
title: « Je n'ai rien trouvé »
La recherche marche pour les administrateurs. Pour les autres, elle ne trouve presque jamais rien.

```py
passages = index.search(question, limit=5)
passages = [p for p in passages if user.can_read(p.document)]
return answer(question, passages)
```

===

On prend les cinq meilleurs passages **de toute la base**, puis on enlève ceux que la personne ne peut pas lire. S'ils viennent tous d'autres dossiers, il ne reste rien, alors que le sixième était le bon.

Le filtre doit être **dans** la recherche :

```py
passages = index.search(question, limit=5, where={"allowed_groups": user.groups})
```

C'est aussi plus sûr : ce qui n'est jamais sorti de la base ne peut pas fuiter. Et quand la liste est vide, dis « rien dans les documents auxquels tu as accès », ce qui n'est pas « ça n'existe pas ». Voir [[vector-search]].
