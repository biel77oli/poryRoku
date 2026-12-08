/*
  PYTANIA DO QUIZU "PORY ROKU"
  ============================
  Ten plik zawiera tylko pytania. Możesz go otworzyć w Notatniku i zmieniać.
  Po zapisaniu odśwież stronę w przeglądarce (klawisz F5).

  Każde pytanie to jeden blok w nawiasach { ... }. Bloki oddzielamy przecinkami.
  Pola:
    motyw        - tło slajdu: "zima", "wiosna", "lato" albo "jesien" (bez ogonka).
                   Wybierz takie tło, które NIE zdradza odpowiedzi
                   (np. przy pytaniu o lato nie dawaj tła "lato").
    pytanie      - treść pytania.
    odpowiedzi   - od 2 do 4 odpowiedzi w nawiasach [ ... ], w cudzysłowach.
    poprawna     - numer poprawnej odpowiedzi, liczony od 1
                   (1 = pierwsza na liście, 2 = druga itd.). Tylko jedna!
    wyjasnienie  - 1-2 proste zdania pokazywane po dobrej odpowiedzi
                   (nazwa pola jest pisana bez polskich liter; "wyjaśnienie" też zadziała).

  Zasady: pamiętaj o cudzysłowach i przecinkach. Jeśli w tekście potrzebujesz
  cudzysłowu, użyj apostrofu ' albo napisz \" . Liczba pytań może być inna niż 15 -
  numeracja i pasek postępu dostosują się same. Kolejność pytań jest stała.
  Gdyby coś było nie tak z tym plikiem, quiz pokaże komunikat z opisem błędu.
*/
window.PYTANIA = [
  // ---- Pory roku ----
  {
    motyw: "wiosna",
    pytanie: "Ile jest pór roku?",
    odpowiedzi: ["3", "4", "5", "6"],
    poprawna: 2,
    wyjasnienie: "Są cztery pory roku: wiosna, lato, jesień i zima."
  },
  {
    motyw: "lato",
    pytanie: "Jaka pora roku jest po zimie?",
    odpowiedzi: ["lato", "jesień", "wiosna"],
    poprawna: 3,
    wyjasnienie: "Po zimie przychodzi wiosna. Robi się cieplej i rozkwitają kwiaty."
  },
  {
    motyw: "zima",
    pytanie: "Kiedy liście żółkną i spadają z drzew?",
    odpowiedzi: ["jesienią", "zimą", "wiosną", "latem"],
    poprawna: 1,
    wyjasnienie: "Liście żółkną i spadają jesienią."
  },
  {
    motyw: "wiosna",
    pytanie: "Jaka pora roku jest w lipcu?",
    odpowiedzi: ["zima", "jesień", "wiosna", "lato"],
    poprawna: 4,
    wyjasnienie: "W lipcu jest lato. Jest ciepło i trwają wakacje."
  },
  {
    motyw: "jesien",
    pytanie: "W którym miesiącu zaczyna się wiosna?",
    odpowiedzi: ["w lutym", "w kwietniu", "w marcu", "w maju"],
    poprawna: 3,
    wyjasnienie: "Wiosna zaczyna się w marcu, około 21 marca."
  },

  // ---- Miesiące ----
  {
    motyw: "lato",
    pytanie: "Ile miesięcy ma rok?",
    odpowiedzi: ["12", "7", "30"],
    poprawna: 1,
    wyjasnienie: "Rok ma 12 miesięcy: od stycznia do grudnia."
  },
  {
    motyw: "jesien",
    pytanie: "Który miesiąc jest ostatni w roku?",
    odpowiedzi: ["listopad", "grudzień", "styczeń"],
    poprawna: 2,
    wyjasnienie: "Rok kończy się w grudniu, a po nim zaczyna się styczeń."
  },
  {
    motyw: "zima",
    pytanie: "Jaki miesiąc jest między majem a lipcem?",
    odpowiedzi: ["kwiecień", "sierpień", "wrzesień", "czerwiec"],
    poprawna: 4,
    wyjasnienie: "Po maju jest czerwiec, a dopiero potem lipiec."
  },
  {
    motyw: "zima",
    pytanie: "Czy luty ma 30 dni?",
    odpowiedzi: ["Tak", "Nie"],
    poprawna: 2,
    wyjasnienie: "Nie. Luty jest najkrótszy: ma 28 dni, a w roku przestępnym 29."
  },
  {
    motyw: "wiosna",
    pytanie: "Czy istnieje data 30.02?",
    odpowiedzi: ["Tak", "Nie"],
    poprawna: 2,
    wyjasnienie: "Nie. Luty ma najwyżej 29 dni, więc 30 lutego nigdy nie ma."
  },
  {
    motyw: "zima",
    pytanie: "Czy 29 lutego jest w każdym roku?",
    odpowiedzi: ["Tak", "Nie"],
    poprawna: 2,
    wyjasnienie: "Nie. 29 lutego jest tylko w roku przestępnym, czyli zwykle co 4 lata."
  },

  // ---- Dni tygodnia ----
  {
    motyw: "lato",
    pytanie: "Ile dni ma tydzień?",
    odpowiedzi: ["5", "6", "7", "8"],
    poprawna: 3,
    wyjasnienie: "Tydzień ma 7 dni: od poniedziałku do niedzieli."
  },
  {
    motyw: "jesien",
    pytanie: "Jaki dzień jest po środzie?",
    odpowiedzi: ["wtorek", "czwartek", "piątek"],
    poprawna: 2,
    wyjasnienie: "Po środzie jest czwartek."
  },
  {
    motyw: "wiosna",
    pytanie: "Dziś jest poniedziałek. Jaki dzień był wczoraj?",
    odpowiedzi: ["sobota", "wtorek", "niedziela", "piątek"],
    poprawna: 3,
    wyjasnienie: "Wczoraj była niedziela, bo niedziela jest tuż przed poniedziałkiem."
  },
  {
    motyw: "zima",
    pytanie: "Które dni to weekend?",
    odpowiedzi: ["piątek i sobota", "niedziela i poniedziałek", "sobota i niedziela"],
    poprawna: 3,
    wyjasnienie: "Weekend to sobota i niedziela. Wtedy zwykle nie ma lekcji."
  }
];
