/**
 * Eingefrorener Spielstand im Format der Version 6 (mit Notebook-Einstellungen, ohne `remote`): Ende von Mission 1,
 * Abschluss-Overlay `rank-1` im Beat `m13-spark` offen. Nicht ändern.
 */
export const SAVE_V6 = {
  "scene": "desktop",
  "settings": {
    "style": "user",
    "fontSize": "gross",
    "effects": false,
    "frame": false,
    "background": "netz"
  },
  "name": "Nova-Fuchs",
  "rank": 1,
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
    "terminal"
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
    "terminal"
  ],
  "commands": [
    "help",
    "whoami",
    "clear"
  ],
  "handbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint"
  ],
  "newHandbook": [
    "kodex",
    "fake-kontakte",
    "passwoerter",
    "osint"
  ],
  "mails": [
    "auftrag"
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
    }
  ],
  "chosen": {
    "m5": "fake-block",
    "m3": "verify-match",
    "m10": "kodex-accept"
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
    "terminal:whoami"
  ],
  "overlay": "rank-1",
  "tip": "tip.desktop",
  "puzzle": null,
  "terminal": {
    "lines": [
      {
        "kind": "out",
        "key": "welcome"
      }
    ],
    "history": []
  },
  "toast": "toast.clue.collected",
  "counter": 20,
  "attempts": [
    {
      "result": "success",
      "code": "success"
    }
  ],
  "version": 6,
  "beatId": "m13-spark"
};

/** Wie `SAVE_V6`, aber in Mission 1 wurde zuerst das Teilen in der Gruppe gewählt (Flag `report.group`, E5). */
export const SAVE_V6_GROUP = { ...SAVE_V6, flags: [...SAVE_V6.flags.slice(0, -3), 'report.group', ...SAVE_V6.flags.slice(-3)] };
