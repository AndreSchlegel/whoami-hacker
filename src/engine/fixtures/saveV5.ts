/** Eingefrorener Spielstand im Format der Version 5 (ohne Notebook-Einstellungen), Mission 1 nach dem Auftrag. Nicht ändern. */
export const SAVE_V5 = {
  "scene": "desktop",
  "settings": {
    "style": "root",
    "fontSize": "gross",
    "effects": false
  },
  "name": "Nova-Fuchs",
  "rank": 0,
  "apps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat"
  ],
  "newApps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat"
  ],
  "commands": [],
  "handbook": [
    "kodex",
    "fake-kontakte"
  ],
  "newHandbook": [
    "kodex",
    "fake-kontakte"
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
  "clues": [],
  "flags": [
    "browser.visit:neon-home",
    "puzzle.solved:hidden-word",
    "name.chosen",
    "choice:fake-block",
    "choice:verify-match",
    "overlay.closed:reallife",
    "choice:kodex-accept",
    "overlay.closed:rank-0",
    "mail.action:auftrag"
  ],
  "overlay": null,
  "tip": "tip.desktop",
  "puzzle": {
    "id": "profile",
    "level": 0,
    "fails": 0,
    "totalFails": 0,
    "lastProgressAt": 1000,
    "offeredAtLevel": -1,
    "styleSuggested": false
  },
  "terminal": {
    "lines": [
      {
        "kind": "out",
        "key": "welcome"
      }
    ],
    "history": []
  },
  "toast": null,
  "counter": 13,
  "attempts": [],
  "version": 5,
  "beatId": "m3-profile"
}
;
