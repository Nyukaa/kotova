# Vuorojen ohjaus – minidemo

Selaimessa toimiva minidemo siivousyrityksen päivittäiseen työnjohtoon. Kun työntekijä sairastuu, järjestelmä ehdottaa sopivia sijaisia, järjestää heidät paremmuusjärjestykseen ja kertoo, miksi muut eivät sovi.

[**Demo**](https://kotova-beta.vercel.app/)

Kirjautumista ei tarvita. Kaikki data on kuvitteellista, eikä demo ole yhteydessä mihinkään oikeaan järjestelmään.

## Ratkaistava ongelma

Aamulla työntekijä ilmoittaa sairastuneensa. Työnjohtajan pitää nopeasti selvittää, kuka pystyy ottamaan vuoron: kenellä on aikaa, ehtiikö hän paikalle ja ylittyykö viikkotuntiraja.

Demo keskittyy tähän tilanteeseen ja sen ratkaisemiseen.

## Miksi juuri tämä työnkulku?

Halusin rakentaa yhden konkreettisen työnkulun monen irrallisen ominaisuuden sijaan. Tavoitteena oli tehdä käyttöliittymästä selkeä, sijaisen valinnasta perusteltu ja myös poikkeustilanteesta ymmärrettävä.

Siivousala ei ole minulle entuudestaan tuttu. Valitsin itse ongelman, jonka halusin toteuttaa, ja kysyin Claudelta jälkikäteen, onko se realistinen siivousyrityksen arjessa. En tiedä, onko tämä Kotovalle ajankohtainen tarve tai onko se jo ratkaistu heidän järjestelmässään. Demo onkin yksi mahdollinen ratkaisu rajattuun ongelmaan, ei kokonaisen järjestelmän korvaaja.

## Kokeile

1. Paina **Ilmoita sairastuminen** Aino Virtasen vuorolla (Kamppi). Järjestelmä ehdottaa sijaisia parhaasta alkaen ja näyttää lisämatkan sekä viikkotunnit.
2. Valitse sijaiseksi Joonas Koskinen. Vuoro päivittyy ja tapahtuma kirjautuu lokiin.
3. **Poikkeustilanne:** ilmoita sen jälkeen sairaaksi Sara Heikkinen (Tapiola). Sopivia sijaisia ei löydy, ja järjestelmä kertoo jokaisen kohdalla syyn (sairas tai päällekkäinen vuoro). Valitse sen jälkeen jatkotoimi: ehdota asiakkaalle uutta aikaa, tarjoa ylityötä tai peru vuoro ja ilmoita asiakkaalle.
4. **Nollaa demodata** palauttaa alkutilanteen.

## Näkymät

Kuvat ovat demon oikeasta käyttöliittymästä, ja ne vastaavat yllä olevia vaiheita. Kaikki data on kuvitteellista.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/01-sijaisehdotukset.png" alt="Aino Virtasen vuoro: kolme sopivaa sijaista, lisämatka ja viikkotunnit näkyvissä" width="100%"><br>
      <sub><b>1. Sijaisehdotukset.</b> Kolme sopivaa sijaista parhaasta alkaen, lisämatka ja viikkotunnit näkyvissä.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/02-sijainen-valittu.png" alt="Sijaiseksi valittu Joonas Koskinen, vuoro on hoidettu" width="100%"><br>
      <sub><b>2. Sijainen valittu.</b> Vuoro merkitään hoidetuksi ja tapahtuma kirjautuu lokiin.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/03-ei-sijaista.png" alt="Vapaata sijaista ei löytynyt: syy jokaiselle työntekijälle ja kolme jatkotoimea" width="100%"><br>
      <sub><b>3. Sijaista ei löydy.</b> Järjestelmä kertoo syyn jokaiselle työntekijälle ja tarjoaa jatkotoimet.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/04-jatkotoimi-valittu.png" alt="Jatkotoimi valittu: ehdota asiakkaalle uutta aikaa, vuoro käsitelty" width="100%"><br>
      <sub><b>4. Jatkotoimi valittu.</b> Vuoro merkitään käsitellyksi ja valinta kirjautuu lokiin.</sub>
    </td>
  </tr>
</table>
<p align="center">
  <img src="docs/screenshots/05-mobiili.png" alt="Mobiilinäkymä: sijaisehdotukset avautuvat valitun vuoron alle" width="280"><br>
  <sub><b>Mobiilinäkymä.</b> Ehdotukset avautuvat valitun vuoron alle.</sub>
</p>
## Käynnistys
 
Tarvitset Node.js:n (versio 20 tai uudempi).
 
```bash
npm install
npm run dev      # kehityspalvelin
npm test         # yksikkötestit
npm run build    # tuotantobuild
```
 
## Tärkeimmät tekniset valinnat
 
- **React + TypeScript + Vite.** Valitsin tutut teknologiat, joilla demo oli mahdollista toteuttaa ja julkaista nopeasti.
- **Ei taustapalvelua eikä tietokantaa.** Demo toimii ilman asennuksia, ja tila tallennetaan selaimen localStorageen. Jatkokehityksessä data siirrettäisiin rajapinnan ja PostgreSQL-tietokannan taakse.
- **Logiikka erillään käyttöliittymästä.** Sijaisen haku on toteutettu puhtaana funktiona (`src/domain/replacement.ts`), jota voi testata ilman käyttöliittymää.
- **Sijaisen valintaperusteet.** Sijainen ei saa olla sairas, hänellä ei saa olla päällekkäisiä vuoroja, hänen pitää ehtiä paikalle vuorojen välillä eikä viikkotuntiraja saa ylittyä. Sopivat sijaiset järjestetään sen mukaan, kuinka vähän ylimääräistä ajoa vuoro tuo päivään.
- **Selitettävyys.** Jos sopivaa sijaista ei löydy, järjestelmä kertoo syyn jokaisen työntekijän kohdalla sen sijaan, että näyttäisi tyhjän listan.
- **Matka-aika.** Arvio lasketaan kaupunginosien koordinaateista Haversine-kaavalla: 8 min + 2,5 min/km. Se ei ole oikea reittilaskenta. Tuotannossa tähän voisi käyttää reititysrajapintaa, esimerkiksi HSL:n Digitransitia.
## Testaus
 
- **Yksikkötestit (Vitest):** sijaisen haun säännöt (päällekkäisyys, matka-aika, viikkotuntiraja, järjestys, poissaolo), matka-aikalaskenta ja tilan muutokset.
- **Manuaalinen testaus:** Kokeilin demoa käsin selaimessa, myös mobiilinäkymässä.
## Keskeneräistä
 
- Tietokantaa ja kirjautumista ei ole.
- Matka-ajat ovat arvioita, eivät oikeita reittejä.
- Demo kattaa yhden päivän ja yhden poissaolotyypin (sairaus). Lomat ja useamman päivän poissaolot puuttuvat.
- Ylityön tarjoaminen ja asiakkaalle ilmoittaminen kirjataan vain lokiin. Viestejä ei lähetetä.
- Viikkotunnit ovat kiinteää demodataa.
## Tekoälyn käyttö kehityksessä
 
Käytin Claudea kehitystyössä paljon, erityisesti koodin generoinnissa. Vastasin itse demon rajauksesta, teknologioiden valinnasta, toteutuksen ohjaamisesta, koodin tarkistamisesta ja siistimisestä sekä testauksesta.
 
- **Toteutus ja koodin viimeistely.** Hyödynsin AI:ta koodin generoinnissa, mutta kävin toteutusta läpi, muokkasin ja siistin koodia sekä karsin ensimmäisestä versiosta ylimääräisiä ominaisuuksia. Tavoitteena oli selkeä rakenne ja yksi toimiva kokonaisuus.
- **Arkkitehtuuri.** Valitsin itse demon teknisen rajauksen ja toteutustavan. En luota tekoälyn tekemään arkkitehtuuriin sokeasti: harjoittelussa opin, että tietokannan ja taustapalvelun arkkitehtuuri kannattaa suunnitella itse, koska tekoäly lisää helposti turhaa monimutkaisuutta (overengineering). Jatkokehityksessä suunnittelisin tietokannan, taustapalvelun ja niiden väliset rajapinnat itse.
- **Ulkoasu.** Hyödynsin Kotovan verkkosivujen värejä ja fonttia demon visuaalisessa ilmeessä.
- **Tarkistus.** Kävin keskeisen logiikan läpi, ajoin yksikkötestit (17 testiä, kaikki läpi) ja kokeilin demoa selaimessa.
## Rakenne
 
```text
src/
  data/seed.ts           kuvitteelliset kaupunginosat, työntekijät ja vuorot
  domain/geo.ts           etäisyys ja matka-aika
  domain/replacement.ts   sijaisen haku ja järjestys
  state.ts                reducer (tilan muutokset)
  storage.ts              localStorage
  components/              käyttöliittymä
```
