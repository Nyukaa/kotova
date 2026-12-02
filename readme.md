# Vuorojen ohjaus – minidemo

Selaimessa toimiva minidemo siivousyrityksen päivittäiseen työnjohtoon. Kun työntekijä sairastuu, järjestelmä ehdottaa sopivia sijaisia, järjestää heidät paremmuusjärjestykseen ja kertoo, miksi muut eivät sovi.

[**Demo**](https://kotova-beta.vercel.app/)

Kokeile suoraan selaimessa, kirjautumista ei tarvita. Kaikki data on kuvitteellista. Jos haluat ajaa koodin itse, katso [Käynnistys](#käynnistys).

## Ratkaistava ongelma

Aamulla työntekijä ilmoittaa sairastuneensa. Työnjohtajan pitää nopeasti selvittää, kuka pystyy ottamaan vuoron: kenellä on aikaa, ehtiikö hän paikalle ja ylittyykö viikkotuntiraja.

Valitsin yhden konkreettisen työnkulun monen irrallisen ominaisuuden sijaan. Tavoitteena oli tehdä sijaisen valinnasta selkeä ja perusteltu myös silloin, kun sopivaa sijaista ei löydy.

## Kokeile

1. Paina **Ilmoita sairastuminen** Aino Virtasen vuorolla (Kamppi). Järjestelmä ehdottaa sijaisia parhaasta alkaen ja näyttää lisämatkan sekä viikkotunnit.
2. Valitse sijaiseksi Joonas Koskinen. Vuoro päivittyy ja tapahtuma kirjautuu lokiin.
3. **Poikkeustilanne:** ilmoita sairaaksi Sara Heikkinen (Tapiola). Sopivia sijaisia ei löydy, ja järjestelmä kertoo syyn jokaiselle. Valitse jatkotoimi: ehdota asiakkaalle uutta aikaa, tarjoa ylityötä tai peru vuoro ja ilmoita asiakkaalle.
4. **Nollaa demodata** palauttaa alkutilanteen.

## Näkymät

Kuvat ovat demon oikeasta käyttöliittymästä. Kaikki data on kuvitteellista.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/01-sijaisehdotukset.png" alt="Sijaisehdotukset" width="100%"><br>
      <sub><b>1. Sijaisehdotukset.</b> Sopivat sijaiset, lisämatka ja viikkotunnit.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/02-sijainen-valittu.png" alt="Sijainen valittu" width="100%"><br>
      <sub><b>2. Sijainen valittu.</b> Vuoro päivittyy ja tapahtuma kirjautuu lokiin.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/03-ei-sijaista.png" alt="Sijaista ei löydy" width="100%"><br>
      <sub><b>3. Sijaista ei löydy.</b> Syyt ja jatkotoimet näkyvissä.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/04-jatkotoimi-valittu.png" alt="Jatkotoimi valittu" width="100%"><br>
      <sub><b>4. Jatkotoimi valittu.</b> Valinta kirjautuu lokiin.</sub>
    </td>
  </tr>
</table>
<p align="center">
  <img src="docs/screenshots/05-mobiili.png" alt="Demon mobiilinäkymä" width="280"><br>
  <sub>Mobiilinäkymä.</sub>
</p>

## Tekninen toteutus

- **React, TypeScript, Vite.** Tutut teknologiat, joilla demo oli nopea toteuttaa ja julkaista Vercelissä.
- **localStorage, ei taustapalvelua eikä tietokantaa.** Demo toimii ilman asennuksia. Jatkokehityksessä data siirrettäisiin rajapinnan ja PostgreSQL-tietokannan taakse.
- **Sijaisen haku:** puhdas funktio (`src/domain/replacement.ts`), erillään käyttöliittymästä, joten sitä voi testata ilman käyttöliittymää.
- **Valintaperusteet:** poissaolo, päällekkäiset vuorot, matka-aika ja viikkotuntiraja. Sopivat sijaiset järjestetään ylimääräisen ajon perusteella.
- **Matka-aika:** arvio lasketaan kaupunginosien koordinaateista Haversine-kaavalla (8 min + 2,5 min/km). Ei oikeaa reititystä.
- **Selitettävyys:** järjestelmä kertoo, miksi työntekijä ei sovi sijaiseksi.
- **Ulkoasun** lähtökohtana ovat Kotovan verkkosivujen värit ja fontti.

## Testaus

- **Vitest:** 17 yksikkötestiä, kaikki läpi. Testattu sijaisen haku, matka-aika ja tilan muutokset.
- **Manuaalinen testaus:** kokeilin demoa selaimessa, myös mobiilinäkymässä.

## Keskeneräistä

- Ei tietokantaa eikä kirjautumista.
- Matka-ajat ovat arvioita, viikkotunnit kiinteää demodataa.
- Demo kattaa yhden päivän ja sairauspoissaolon.
- Jatkotoimet kirjataan lokiin, viestejä ei lähetetä.

## Tekoälyn käyttö

Käytin Claudea koodin generoinnissa. Valitsin itse teknologiat ja rajasin työnkulun. Kävin koodia läpi, muokkasin ja siistin sitä, karsin ylimääräisiä ominaisuuksia ja tarkistin toteutuksen testien sekä selaimessa kokeilun avulla.

Tietokannan ja taustapalvelun arkkitehtuurin suunnittelisin jatkossa itse, koska harjoittelussa opin, että tekoäly lisää helposti turhaa monimutkaisuutta.

## Käynnistys

Tarvitset Node.js:n (versio 20 tai uudempi).

```bash
npm install
npm run dev      # kehityspalvelin
npm test         # yksikkötestit
npm run build    # tuotantobuild
```

## Rakenne

```text
src/
  data/seed.ts            kuvitteelliset kaupunginosat, työntekijät ja vuorot
  domain/geo.ts           etäisyys ja matka-aika
  domain/replacement.ts   sijaisen haku ja järjestys
  state.ts                tilan muutokset (reducer)
  storage.ts              localStorage
  components/             käyttöliittymä
```
