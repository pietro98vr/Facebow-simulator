# Arco facciale in articolatore

Simulatore didattico in un unico file. Apri `index.html` nel browser, anche senza rete.

La scheda **Come funziona un arco facciale** mostra in dieci passaggi un arco ad appoggio auricolare: olive, nasion, forchetta, supporto snodato, rimozione dal paziente, distacco dell'arco, base di trasferimento, aggancio del supporto, modello superiore e modello inferiore. Sull'articolatore vanno solo il supporto e la forchetta. La tabella indica a cosa corrisponde ogni parte.

La scheda **DVO** ha tre passaggi:
1. Paziente, con il suo asse confrontato con quello di un articolatore medio.
2. Montaggio senza arco o con arco facciale.
3. Rialzo, con l'errore ai denti dei due montaggi.

La pagina è in italiano. Il pulsante EN in alto passa alla versione inglese, che si può anche aprire direttamente aggiungendo `#lang=en` all'indirizzo.

Nel disegno il paziente è rosso e resta fermo, l'articolatore è blu. Il pulsante (i) spiega ogni parametro. Tabelle, grafici e parametri secondari si aprono con "Parametri avanzati".

I valori impostati finiscono nell'indirizzo della pagina, che puoi copiare per riaprire lo stesso caso. Per cambiare passaggio si usano le frecce sinistra e destra, oppure PagSu e PagGiù del telecomando.

## Modifiche

Non modificare `index.html` a mano, perché viene generato dai file in `src/`. Il modello geometrico è in `engine.js`, l'interfaccia in `app.js`, la scheda sull'arco facciale in `arco.js`, la traduzione inglese in `en.js`, il resto in `body.html` e `style.css`. Serve Node 22 o successivo.

```
node build.mjs
node --test
```

## Ipotesi del modello

- Il calcolo riguarda la geometria sul piano sagittale e non l'esito clinico. Asimmetrie, lateralità e angolo di Bennett non sono considerati.
- Nel rialzo il condilo ruota senza traslare.
- L'articolatore a valori medi ha 100 mm tra asse e incisivi. Il suo angolo di Balkwill è regolabile e parte da 26°, mentre nei pazienti la media è circa 20°.
- Il secondo molare sta a 46,5 mm dagli incisivi.
- Con l'arco facciale la retta asse-incisivi forma sempre 26° con il piano di riferimento. Il piano occlusale del paziente risulta quindi inclinato di 26° meno il suo angolo di Balkwill.
- Con l'arco facciale l'asse dell'articolatore coincide con quello del paziente. È una semplificazione, nella pratica resta un piccolo errore.
- Nella scheda sull'arco facciale la distanza tra oliva e asse è 10 mm, valore medio di un sistema diffuso, e le due parti sono disegnate alla stessa altezza. La base di trasferimento riporta il supporto esattamente dove era sull'arco. Lì il paziente è un esempio fisso, con angolo di Balkwill di 20°. Arco e articolatore non riproducono un modello in commercio.
- L'allungamento dell'asta incisale vale solo per questo articolatore. L'arco facciale è disegnato in modo schematico.
- Le soglie di 0,3 e 0,5 mm sono indicative.
