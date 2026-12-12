/** Eingefrorener Spielstand im Format der Version 4 (Beat als ID), im alten Export-Overlay von Mission 1. Nicht ändern. */
export const SAVE_V4_EXPORT = {
  "scene": "desktop",
  "settings": {
    "style": "admin",
    "fontSize": "normal",
    "effects": true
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
    "terminal:whoami",
    "overlay.closed:rank-1"
  ],
  "overlay": "export",
  "tip": "tip.desktop",
  "puzzle": null,
  "toast": "toast.clue.collected",
  "counter": 20,
  "attempts": [
    {
      "result": "success",
      "code": "success"
    }
  ],
  "version": 4,
  "beatId": "m13-export"
} as const;

/** Dieselbe Spielstelle, aber im alten Ende-Overlay (Beat `ende`). */
export const SAVE_V4_ENDE = {
  ...SAVE_V4_EXPORT,
  overlay: 'end',
  beatId: 'ende',
  flags: [...SAVE_V4_EXPORT.flags, 'overlay.closed:export'],
} as const;
