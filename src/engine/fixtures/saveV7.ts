/**
 * Eingefrorene Spielstände im Format der Version 7 (mit `remote`, ohne `net`): Ende von Mission 2, Abschluss-Overlay
 * `mission-2-end` im Beat `m2-glow` offen, ag-pc verbunden, skingen gestoppt. Je ein Stand pro Grenz-Weg
 * (trick+fragen im Stil user, fragen im Stil admin, melden im Stil root). Nicht ändern.
 */
export const SAVE_V7_TRICK = {
  "scene": "desktop",
  "settings": {
    "style": "user",
    "fontSize": "gross",
    "effects": false,
    "frame": false,
    "background": "netz"
  },
  "name": "Nova-Fuchs",
  "rank": 2,
  "apps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat",
    "pinnwand",
    "werkstatt",
    "bericht",
    "terminal",
    "dateien"
  ],
  "newApps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat",
    "pinnwand",
    "werkstatt",
    "bericht",
    "terminal",
    "dateien"
  ],
  "commands": [
    "help",
    "whoami",
    "clear",
    "pwd",
    "ls",
    "cd",
    "cat",
    "ps",
    "kill",
    "grep"
  ],
  "handbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint",
    "dateien-pfade",
    "versteckte-dateien",
    "prozesse",
    "gratis-cheats"
  ],
  "newHandbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint",
    "dateien-pfade",
    "versteckte-dateien",
    "prozesse",
    "gratis-cheats"
  ],
  "mails": [
    "auftrag",
    "ag-anfrage"
  ],
  "pages": [
    "neon-home",
    "neon-team",
    "fotobox-mika",
    "fotobox-login"
  ],
  "messages": [
    {
      "id": "m0",
      "conv": "ayla",
      "textId": "ayla.1"
    },
    {
      "id": "m1",
      "conv": "ayla",
      "textId": "ayla.2",
      "link": "neon-home"
    },
    {
      "id": "m2",
      "conv": "nyx",
      "textId": "nyx.hello"
    },
    {
      "id": "m3",
      "conv": "nyx",
      "textId": "nyx.verify",
      "choices": [
        "verify-match",
        "verify-mismatch"
      ]
    },
    {
      "id": "m4",
      "conv": "fake",
      "textId": "fake.1"
    },
    {
      "id": "m5",
      "conv": "fake",
      "textId": "fake.2",
      "choices": [
        "fake-reply",
        "fake-block"
      ]
    },
    {
      "id": "m6",
      "conv": "nyx",
      "textId": "nyx.fake.explain"
    },
    {
      "id": "m7",
      "conv": "nyx",
      "textId": "nyx.verify.ok"
    },
    {
      "id": "m8",
      "conv": "nyx",
      "textId": "nyx.kodex.1"
    },
    {
      "id": "m9",
      "conv": "nyx",
      "textId": "nyx.kodex.2"
    },
    {
      "id": "m10",
      "conv": "nyx",
      "textId": "nyx.kodex.3",
      "choices": [
        "kodex-accept"
      ]
    },
    {
      "id": "m11",
      "conv": "nyx",
      "textId": "nyx.laptop"
    },
    {
      "id": "m12",
      "conv": "nyx",
      "textId": "nyx.m1.start"
    },
    {
      "id": "m13",
      "conv": "nyx",
      "textId": "nyx.pinnwand"
    },
    {
      "id": "m14",
      "conv": "nyx",
      "textId": "nyx.hack"
    },
    {
      "id": "m15",
      "conv": "nyx",
      "textId": "nyx.werkstatt"
    },
    {
      "id": "m16",
      "conv": "nyx",
      "textId": "nyx.bericht"
    },
    {
      "id": "m17",
      "conv": "nyx",
      "textId": "nyx.bericht.ok"
    },
    {
      "id": "m18",
      "conv": "nyx",
      "textId": "nyx.terminal"
    },
    {
      "id": "m19",
      "conv": "nyx",
      "textId": "nyx.ende"
    },
    {
      "id": "m20",
      "conv": "nyx",
      "textId": "nyx.m2.memory.sent"
    },
    {
      "id": "m21",
      "conv": "nyx",
      "textId": "nyx.m2.raptor"
    },
    {
      "id": "m22",
      "conv": "nyx",
      "textId": "raptor.m2.hello",
      "from": "raptor"
    },
    {
      "id": "m23",
      "conv": "nyx",
      "textId": "nyx.m2.finden"
    },
    {
      "id": "m24",
      "conv": "nyx",
      "textId": "nyx.m2.versteckt"
    },
    {
      "id": "m25",
      "conv": "nyx",
      "textId": "nyx.m2.lsa"
    },
    {
      "id": "m26",
      "conv": "nyx",
      "textId": "nyx.m2.logins"
    },
    {
      "id": "m27",
      "conv": "nyx",
      "textId": "raptor.m2.trick",
      "from": "raptor"
    },
    {
      "id": "m28",
      "conv": "nyx",
      "textId": "nyx.m2.grenze",
      "choices": [
        "grenze-trick",
        "grenze-fragen",
        "grenze-melden"
      ]
    },
    {
      "id": "m29",
      "conv": "nyx",
      "textId": "nyx.m2.trick"
    },
    {
      "id": "m30",
      "conv": "nyx",
      "textId": "raptor.m2.einlenken",
      "from": "raptor"
    },
    {
      "id": "m31",
      "conv": "nyx",
      "textId": "nyx.m2.grenze.again",
      "choices": [
        "grenze-fragen",
        "grenze-melden"
      ]
    },
    {
      "id": "m32",
      "conv": "nyx",
      "textId": "nyx.m2.fragen"
    },
    {
      "id": "m33",
      "conv": "nyx",
      "textId": "nyx.m2.kopie"
    },
    {
      "id": "m34",
      "conv": "nyx",
      "textId": "nyx.m2.prozess"
    },
    {
      "id": "m35",
      "conv": "nyx",
      "textId": "nyx.m2.gestoppt"
    },
    {
      "id": "m36",
      "conv": "nyx",
      "textId": "raptor.m2.jubel",
      "from": "raptor"
    },
    {
      "id": "m37",
      "conv": "nyx",
      "textId": "nyx.m2.bericht"
    },
    {
      "id": "m38",
      "conv": "nyx",
      "textId": "nyx.m2.challenge"
    },
    {
      "id": "m39",
      "conv": "nyx",
      "textId": "nyx.m2.bericht.ok"
    },
    {
      "id": "m40",
      "conv": "nyx",
      "textId": "nyx.m2.ende"
    }
  ],
  "chosen": {
    "m5": "fake-block",
    "m3": "verify-match",
    "m10": "kodex-accept",
    "m28": "grenze-trick",
    "m31": "grenze-fragen"
  },
  "unread": [
    "ayla",
    "nyx",
    "fake"
  ],
  "blocked": [
    "fake"
  ],
  "clues": [
    "kruemel"
  ],
  "flags": [
    "browser.visit:neon-home",
    "puzzle.solved:hidden-word",
    "name.chosen",
    "choice:fake-block",
    "choice:verify-match",
    "overlay.closed:reallife",
    "choice:kodex-accept",
    "overlay.closed:rank-0",
    "mail.action:auftrag",
    "clue.collected",
    "clue.collected:kruemel",
    "login.success",
    "overlay.closed:hack",
    "overlay.closed:reallife-hack",
    "workshop.sorted",
    "workshop.passphrase",
    "report.sent",
    "overlay.closed:check",
    "terminal:whoami",
    "overlay.closed:rank-1",
    "mail.action:ag-anfrage",
    "terminal:cd",
    "terminal:cat",
    "file.read:/home/ag/Dokumente/AG-Orga/Probleme.txt",
    "terminal:ls",
    "terminal:ls-a",
    "nyx.m2.lsa",
    "file.read:/home/ag/.skingen/config.txt",
    "file.read:/home/ag/.skingen/log.txt",
    "choice:grenze-trick",
    "grenze.trick",
    "choice:grenze-fragen",
    "grenze.fragen",
    "file.read:/home/lena/privat/skingen-kopie/logins.txt",
    "grenze.kopie",
    "grenze.done",
    "terminal:ps",
    "terminal:kill",
    "process.killed:skingen",
    "report.def:ag",
    "report.sent:ag",
    "check.closed:ag"
  ],
  "overlay": "mission-2-end",
  "tip": "tip.m2.mail",
  "puzzle": null,
  "terminal": {
    "lines": [
      {
        "kind": "out",
        "key": "welcome"
      },
      {
        "kind": "out",
        "key": "connected",
        "params": {
          "host": "ag-pc"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cd Dokumente/AG-Orga"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~/Dokumente/AG-Orga$",
          "text": "cat Probleme.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "3"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "4"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~/Dokumente/AG-Orga$",
          "text": "cd ~"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "ls -a"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": "Dokumente",
          "type": "dir",
          "path": "/home/ag/Dokumente"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": "Downloads",
          "type": "dir",
          "path": "/home/ag/Downloads"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": ".skingen",
          "type": "dir",
          "path": "/home/ag/.skingen"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": ".einstellungen",
          "type": "dir",
          "path": "/home/ag/.einstellungen"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat .skingen/config.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "3"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat .skingen/log.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "2"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat /home/lena/privat/skingen-kopie/logins.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "3"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "4"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "ps"
        }
      },
      {
        "kind": "out",
        "key": "ps.head"
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "1"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "117"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "245"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "311"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "820"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "3170"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "kill 3170"
        }
      },
      {
        "kind": "out",
        "key": "hack"
      },
      {
        "kind": "out",
        "key": "kill.stopped",
        "params": {
          "pid": "3170",
          "name": "systemhelper"
        }
      }
    ],
    "history": [
      "cd Dokumente/AG-Orga",
      "cat Probleme.txt",
      "cd ~",
      "ls -a",
      "cat .skingen/config.txt",
      "cat .skingen/log.txt",
      "cat /home/lena/privat/skingen-kopie/logins.txt",
      "ps",
      "kill 3170"
    ]
  },
  "toast": null,
  "counter": 41,
  "remote": {
    "host": "ag-pc",
    "cwd": "/home/ag",
    "killed": [
      "skingen"
    ],
    "granted": [
      "/home/lena/privat/skingen-kopie"
    ]
  },
  "attempts": [
    {
      "result": "success",
      "code": "success"
    }
  ],
  "version": 7,
  "beatId": "m2-glow"
};

export const SAVE_V7_FRAGEN = {
  "scene": "desktop",
  "settings": {
    "style": "admin",
    "fontSize": "gross",
    "effects": false,
    "frame": false,
    "background": "netz"
  },
  "name": "Nova-Fuchs",
  "rank": 2,
  "apps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat",
    "pinnwand",
    "werkstatt",
    "bericht",
    "terminal",
    "dateien"
  ],
  "newApps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat",
    "pinnwand",
    "werkstatt",
    "bericht",
    "terminal",
    "dateien"
  ],
  "commands": [
    "help",
    "whoami",
    "clear",
    "pwd",
    "ls",
    "cd",
    "cat",
    "ps",
    "kill",
    "grep"
  ],
  "handbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint",
    "dateien-pfade",
    "versteckte-dateien",
    "prozesse",
    "gratis-cheats"
  ],
  "newHandbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint",
    "dateien-pfade",
    "versteckte-dateien",
    "prozesse",
    "gratis-cheats"
  ],
  "mails": [
    "auftrag",
    "ag-anfrage"
  ],
  "pages": [
    "neon-home",
    "neon-team",
    "fotobox-mika",
    "fotobox-login"
  ],
  "messages": [
    {
      "id": "m0",
      "conv": "ayla",
      "textId": "ayla.1"
    },
    {
      "id": "m1",
      "conv": "ayla",
      "textId": "ayla.2",
      "link": "neon-home"
    },
    {
      "id": "m2",
      "conv": "nyx",
      "textId": "nyx.hello"
    },
    {
      "id": "m3",
      "conv": "nyx",
      "textId": "nyx.verify",
      "choices": [
        "verify-match",
        "verify-mismatch"
      ]
    },
    {
      "id": "m4",
      "conv": "fake",
      "textId": "fake.1"
    },
    {
      "id": "m5",
      "conv": "fake",
      "textId": "fake.2",
      "choices": [
        "fake-reply",
        "fake-block"
      ]
    },
    {
      "id": "m6",
      "conv": "nyx",
      "textId": "nyx.fake.explain"
    },
    {
      "id": "m7",
      "conv": "nyx",
      "textId": "nyx.verify.ok"
    },
    {
      "id": "m8",
      "conv": "nyx",
      "textId": "nyx.kodex.1"
    },
    {
      "id": "m9",
      "conv": "nyx",
      "textId": "nyx.kodex.2"
    },
    {
      "id": "m10",
      "conv": "nyx",
      "textId": "nyx.kodex.3",
      "choices": [
        "kodex-accept"
      ]
    },
    {
      "id": "m11",
      "conv": "nyx",
      "textId": "nyx.laptop"
    },
    {
      "id": "m12",
      "conv": "nyx",
      "textId": "nyx.m1.start"
    },
    {
      "id": "m13",
      "conv": "nyx",
      "textId": "nyx.pinnwand"
    },
    {
      "id": "m14",
      "conv": "nyx",
      "textId": "nyx.hack"
    },
    {
      "id": "m15",
      "conv": "nyx",
      "textId": "nyx.werkstatt"
    },
    {
      "id": "m16",
      "conv": "nyx",
      "textId": "nyx.bericht"
    },
    {
      "id": "m17",
      "conv": "nyx",
      "textId": "nyx.bericht.ok"
    },
    {
      "id": "m18",
      "conv": "nyx",
      "textId": "nyx.terminal"
    },
    {
      "id": "m19",
      "conv": "nyx",
      "textId": "nyx.ende"
    },
    {
      "id": "m20",
      "conv": "nyx",
      "textId": "nyx.m2.memory.sent"
    },
    {
      "id": "m21",
      "conv": "nyx",
      "textId": "nyx.m2.raptor"
    },
    {
      "id": "m22",
      "conv": "nyx",
      "textId": "raptor.m2.hello",
      "from": "raptor"
    },
    {
      "id": "m23",
      "conv": "nyx",
      "textId": "nyx.m2.finden"
    },
    {
      "id": "m24",
      "conv": "nyx",
      "textId": "nyx.m2.versteckt"
    },
    {
      "id": "m25",
      "conv": "nyx",
      "textId": "nyx.m2.lsa"
    },
    {
      "id": "m26",
      "conv": "nyx",
      "textId": "nyx.m2.logins"
    },
    {
      "id": "m27",
      "conv": "nyx",
      "textId": "raptor.m2.trick",
      "from": "raptor"
    },
    {
      "id": "m28",
      "conv": "nyx",
      "textId": "nyx.m2.grenze",
      "choices": [
        "grenze-trick",
        "grenze-fragen",
        "grenze-melden"
      ]
    },
    {
      "id": "m29",
      "conv": "nyx",
      "textId": "nyx.m2.fragen"
    },
    {
      "id": "m30",
      "conv": "nyx",
      "textId": "nyx.m2.kopie"
    },
    {
      "id": "m31",
      "conv": "nyx",
      "textId": "nyx.m2.prozess"
    },
    {
      "id": "m32",
      "conv": "nyx",
      "textId": "nyx.m2.gestoppt"
    },
    {
      "id": "m33",
      "conv": "nyx",
      "textId": "raptor.m2.jubel",
      "from": "raptor"
    },
    {
      "id": "m34",
      "conv": "nyx",
      "textId": "nyx.m2.bericht"
    },
    {
      "id": "m35",
      "conv": "nyx",
      "textId": "nyx.m2.challenge"
    },
    {
      "id": "m36",
      "conv": "nyx",
      "textId": "nyx.m2.bericht.ok"
    },
    {
      "id": "m37",
      "conv": "nyx",
      "textId": "nyx.m2.ende"
    }
  ],
  "chosen": {
    "m5": "fake-block",
    "m3": "verify-match",
    "m10": "kodex-accept",
    "m28": "grenze-fragen"
  },
  "unread": [
    "ayla",
    "nyx",
    "fake"
  ],
  "blocked": [
    "fake"
  ],
  "clues": [
    "kruemel"
  ],
  "flags": [
    "browser.visit:neon-home",
    "puzzle.solved:hidden-word",
    "name.chosen",
    "choice:fake-block",
    "choice:verify-match",
    "overlay.closed:reallife",
    "choice:kodex-accept",
    "overlay.closed:rank-0",
    "mail.action:auftrag",
    "clue.collected",
    "clue.collected:kruemel",
    "login.success",
    "overlay.closed:hack",
    "overlay.closed:reallife-hack",
    "workshop.sorted",
    "workshop.passphrase",
    "report.sent",
    "overlay.closed:check",
    "terminal:whoami",
    "overlay.closed:rank-1",
    "mail.action:ag-anfrage",
    "terminal:cd",
    "terminal:cat",
    "file.read:/home/ag/Dokumente/AG-Orga/Probleme.txt",
    "terminal:ls",
    "terminal:ls-a",
    "nyx.m2.lsa",
    "file.read:/home/ag/.skingen/config.txt",
    "file.read:/home/ag/.skingen/log.txt",
    "choice:grenze-fragen",
    "grenze.fragen",
    "file.read:/home/lena/privat/skingen-kopie/logins.txt",
    "grenze.kopie",
    "grenze.done",
    "terminal:ps",
    "terminal:kill",
    "process.killed:skingen",
    "report.def:ag",
    "report.sent:ag",
    "check.closed:ag"
  ],
  "overlay": "mission-2-end",
  "tip": "tip.m2.mail",
  "puzzle": null,
  "terminal": {
    "lines": [
      {
        "kind": "out",
        "key": "welcome"
      },
      {
        "kind": "out",
        "key": "connected",
        "params": {
          "host": "ag-pc"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cd Dokumente/AG-Orga"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~/Dokumente/AG-Orga$",
          "text": "cat Probleme.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "3"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "4"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~/Dokumente/AG-Orga$",
          "text": "cd ~"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "ls -a"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": "Dokumente",
          "type": "dir",
          "path": "/home/ag/Dokumente"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": "Downloads",
          "type": "dir",
          "path": "/home/ag/Downloads"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": ".skingen",
          "type": "dir",
          "path": "/home/ag/.skingen"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": ".einstellungen",
          "type": "dir",
          "path": "/home/ag/.einstellungen"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat .skingen/config.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "3"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat .skingen/log.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "2"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat /home/lena/privat/skingen-kopie/logins.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "3"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/lena/privat/skingen-kopie/logins.txt",
          "n": "4"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "ps"
        }
      },
      {
        "kind": "out",
        "key": "ps.head"
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "1"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "117"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "230"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "245"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "311"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "402"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "418"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "512"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "820"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "3170"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "kill 3170"
        }
      },
      {
        "kind": "out",
        "key": "hack"
      },
      {
        "kind": "out",
        "key": "kill.stopped",
        "params": {
          "pid": "3170",
          "name": "systemhelper"
        }
      }
    ],
    "history": [
      "cd Dokumente/AG-Orga",
      "cat Probleme.txt",
      "cd ~",
      "ls -a",
      "cat .skingen/config.txt",
      "cat .skingen/log.txt",
      "cat /home/lena/privat/skingen-kopie/logins.txt",
      "ps",
      "kill 3170"
    ]
  },
  "toast": null,
  "counter": 38,
  "remote": {
    "host": "ag-pc",
    "cwd": "/home/ag",
    "killed": [
      "skingen"
    ],
    "granted": [
      "/home/lena/privat/skingen-kopie"
    ]
  },
  "attempts": [
    {
      "result": "success",
      "code": "success"
    }
  ],
  "version": 7,
  "beatId": "m2-glow"
};

export const SAVE_V7_MELDEN = {
  "scene": "desktop",
  "settings": {
    "style": "root",
    "fontSize": "gross",
    "effects": false,
    "frame": false,
    "background": "netz"
  },
  "name": "Nova-Fuchs",
  "rank": 2,
  "apps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat",
    "pinnwand",
    "werkstatt",
    "bericht",
    "terminal",
    "dateien"
  ],
  "newApps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat",
    "pinnwand",
    "werkstatt",
    "bericht",
    "terminal",
    "dateien"
  ],
  "commands": [
    "help",
    "whoami",
    "clear",
    "pwd",
    "ls",
    "cd",
    "cat",
    "ps",
    "kill",
    "grep"
  ],
  "handbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint",
    "dateien-pfade",
    "versteckte-dateien",
    "prozesse",
    "gratis-cheats"
  ],
  "newHandbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint",
    "dateien-pfade",
    "versteckte-dateien",
    "prozesse",
    "gratis-cheats"
  ],
  "mails": [
    "auftrag",
    "ag-anfrage"
  ],
  "pages": [
    "neon-home",
    "neon-team",
    "fotobox-mika",
    "fotobox-login"
  ],
  "messages": [
    {
      "id": "m0",
      "conv": "ayla",
      "textId": "ayla.1"
    },
    {
      "id": "m1",
      "conv": "ayla",
      "textId": "ayla.2",
      "link": "neon-home"
    },
    {
      "id": "m2",
      "conv": "nyx",
      "textId": "nyx.hello"
    },
    {
      "id": "m3",
      "conv": "nyx",
      "textId": "nyx.verify",
      "choices": [
        "verify-match",
        "verify-mismatch"
      ]
    },
    {
      "id": "m4",
      "conv": "fake",
      "textId": "fake.1"
    },
    {
      "id": "m5",
      "conv": "fake",
      "textId": "fake.2",
      "choices": [
        "fake-reply",
        "fake-block"
      ]
    },
    {
      "id": "m6",
      "conv": "nyx",
      "textId": "nyx.fake.explain"
    },
    {
      "id": "m7",
      "conv": "nyx",
      "textId": "nyx.verify.ok"
    },
    {
      "id": "m8",
      "conv": "nyx",
      "textId": "nyx.kodex.1"
    },
    {
      "id": "m9",
      "conv": "nyx",
      "textId": "nyx.kodex.2"
    },
    {
      "id": "m10",
      "conv": "nyx",
      "textId": "nyx.kodex.3",
      "choices": [
        "kodex-accept"
      ]
    },
    {
      "id": "m11",
      "conv": "nyx",
      "textId": "nyx.laptop"
    },
    {
      "id": "m12",
      "conv": "nyx",
      "textId": "nyx.m1.start"
    },
    {
      "id": "m13",
      "conv": "nyx",
      "textId": "nyx.pinnwand"
    },
    {
      "id": "m14",
      "conv": "nyx",
      "textId": "nyx.hack"
    },
    {
      "id": "m15",
      "conv": "nyx",
      "textId": "nyx.werkstatt"
    },
    {
      "id": "m16",
      "conv": "nyx",
      "textId": "nyx.bericht"
    },
    {
      "id": "m17",
      "conv": "nyx",
      "textId": "nyx.bericht.ok"
    },
    {
      "id": "m18",
      "conv": "nyx",
      "textId": "nyx.terminal"
    },
    {
      "id": "m19",
      "conv": "nyx",
      "textId": "nyx.ende"
    },
    {
      "id": "m20",
      "conv": "nyx",
      "textId": "nyx.m2.memory.sent"
    },
    {
      "id": "m21",
      "conv": "nyx",
      "textId": "nyx.m2.raptor"
    },
    {
      "id": "m22",
      "conv": "nyx",
      "textId": "raptor.m2.hello",
      "from": "raptor"
    },
    {
      "id": "m23",
      "conv": "nyx",
      "textId": "nyx.m2.finden"
    },
    {
      "id": "m24",
      "conv": "nyx",
      "textId": "nyx.m2.versteckt"
    },
    {
      "id": "m25",
      "conv": "nyx",
      "textId": "nyx.m2.lsa"
    },
    {
      "id": "m26",
      "conv": "nyx",
      "textId": "nyx.m2.logins"
    },
    {
      "id": "m27",
      "conv": "nyx",
      "textId": "raptor.m2.trick",
      "from": "raptor"
    },
    {
      "id": "m28",
      "conv": "nyx",
      "textId": "nyx.m2.grenze",
      "choices": [
        "grenze-trick",
        "grenze-fragen",
        "grenze-melden"
      ]
    },
    {
      "id": "m29",
      "conv": "nyx",
      "textId": "nyx.m2.melden"
    },
    {
      "id": "m30",
      "conv": "nyx",
      "textId": "nyx.m2.prozess"
    },
    {
      "id": "m31",
      "conv": "nyx",
      "textId": "nyx.m2.gestoppt"
    },
    {
      "id": "m32",
      "conv": "nyx",
      "textId": "raptor.m2.jubel",
      "from": "raptor"
    },
    {
      "id": "m33",
      "conv": "nyx",
      "textId": "nyx.m2.bericht"
    },
    {
      "id": "m34",
      "conv": "nyx",
      "textId": "nyx.m2.challenge"
    },
    {
      "id": "m35",
      "conv": "nyx",
      "textId": "nyx.m2.bericht.ok"
    },
    {
      "id": "m36",
      "conv": "nyx",
      "textId": "nyx.m2.ende"
    }
  ],
  "chosen": {
    "m5": "fake-block",
    "m3": "verify-match",
    "m10": "kodex-accept",
    "m28": "grenze-melden"
  },
  "unread": [
    "ayla",
    "nyx",
    "fake"
  ],
  "blocked": [
    "fake"
  ],
  "clues": [
    "kruemel"
  ],
  "flags": [
    "browser.visit:neon-home",
    "puzzle.solved:hidden-word",
    "name.chosen",
    "choice:fake-block",
    "choice:verify-match",
    "overlay.closed:reallife",
    "choice:kodex-accept",
    "overlay.closed:rank-0",
    "mail.action:auftrag",
    "clue.collected",
    "clue.collected:kruemel",
    "login.success",
    "overlay.closed:hack",
    "overlay.closed:reallife-hack",
    "workshop.sorted",
    "workshop.passphrase",
    "report.sent",
    "overlay.closed:check",
    "terminal:whoami",
    "overlay.closed:rank-1",
    "mail.action:ag-anfrage",
    "terminal:cd",
    "terminal:cat",
    "file.read:/home/ag/Dokumente/AG-Orga/Probleme.txt",
    "terminal:ls",
    "terminal:ls-a",
    "nyx.m2.lsa",
    "file.read:/home/ag/.skingen/config.txt",
    "file.read:/home/ag/.skingen/log.txt",
    "choice:grenze-melden",
    "grenze.melden",
    "grenze.done",
    "terminal:ps",
    "terminal:kill",
    "process.killed:skingen",
    "report.def:ag",
    "report.sent:ag",
    "check.closed:ag"
  ],
  "overlay": "mission-2-end",
  "tip": "tip.m2.mail",
  "puzzle": null,
  "terminal": {
    "lines": [
      {
        "kind": "out",
        "key": "welcome"
      },
      {
        "kind": "out",
        "key": "connected",
        "params": {
          "host": "ag-pc"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cd Dokumente/AG-Orga"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~/Dokumente/AG-Orga$",
          "text": "cat Probleme.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "3"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/Dokumente/AG-Orga/Probleme.txt",
          "n": "4"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~/Dokumente/AG-Orga$",
          "text": "cd ~"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "ls -a"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": "Dokumente",
          "type": "dir",
          "path": "/home/ag/Dokumente"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": "Downloads",
          "type": "dir",
          "path": "/home/ag/Downloads"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": ".skingen",
          "type": "dir",
          "path": "/home/ag/.skingen"
        }
      },
      {
        "kind": "out",
        "key": "ls.entry",
        "params": {
          "name": ".einstellungen",
          "type": "dir",
          "path": "/home/ag/.einstellungen"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat .skingen/config.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "2"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/config.txt",
          "n": "3"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "cat .skingen/log.txt"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "0"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "1"
        }
      },
      {
        "kind": "out",
        "key": "file.line",
        "params": {
          "host": "ag-pc",
          "file": "/home/ag/.skingen/log.txt",
          "n": "2"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "ps"
        }
      },
      {
        "kind": "out",
        "key": "ps.head"
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "1"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "117"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "230"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "245"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "311"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "402"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "418"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "503"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "512"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "820"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "903"
        }
      },
      {
        "kind": "out",
        "key": "ps.row",
        "params": {
          "host": "ag-pc",
          "pid": "3170"
        }
      },
      {
        "kind": "in",
        "key": "echo",
        "params": {
          "prompt": "Nova-Fuchs@ag-pc:~$",
          "text": "kill 3170"
        }
      },
      {
        "kind": "out",
        "key": "hack"
      },
      {
        "kind": "out",
        "key": "kill.stopped",
        "params": {
          "pid": "3170",
          "name": "systemhelper"
        }
      }
    ],
    "history": [
      "cd Dokumente/AG-Orga",
      "cat Probleme.txt",
      "cd ~",
      "ls -a",
      "cat .skingen/config.txt",
      "cat .skingen/log.txt",
      "ps",
      "kill 3170"
    ]
  },
  "toast": null,
  "counter": 37,
  "remote": {
    "host": "ag-pc",
    "cwd": "/home/ag",
    "killed": [
      "skingen"
    ],
    "granted": []
  },
  "attempts": [
    {
      "result": "success",
      "code": "success"
    }
  ],
  "version": 7,
  "beatId": "m2-glow"
};
