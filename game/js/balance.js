/* Ball Arena v2.2.20 — independent immutable defaults; decimal values are not rounded at runtime.
 * Counts are integer-valued numbers. Time is seconds; distance is world units; damage is HP.
 * Each reset builds a fresh mode profile, so switching modes cannot leak previous overrides.
 */
const BallArenaBalance = (() => {
 const base = {
    "classes": {
      "kao": {
        "name": "KAO",
        "label": "เก้า · Cling Bite Rider",
        "color": "#ffd322",
        "hp": 100.000,
        "speed": 236.000,
        "damage": 8.000,
        "rate": 0.900,
        "reach": 0.000,
        "spin": 0.000,
        "type": "clinger",
        "armor": 1.000,
        "biteDamage": 4.750,
        "bikeDamage": 21.750,
        "bikeCooldown": 3.450,
        "dash": true,
        "clinger": true,
        "approach": 280.000
      },
      "kla": {
        "name": "KLA",
        "label": "กล้า · Architect / Furniture",
        "color": "#c6b1ff",
        "hp": 100.000,
        "speed": 242.000,
        "damage": 9.400,
        "rate": 1.050,
        "type": "shot",
        "bullet": 620.000,
        "slow": 0.400,
        "architect": true
      },
      "tes": {
        "name": "TES",
        "label": "เทส · Hook Spin / Shark",
        "color": "#48cddd",
        "hp": 100.000,
        "speed": 238.000,
        "damage": 10.000,
        "rate": 1.550,
        "type": "angler",
        "sharkDamage": 22.000,
        "sharkCooldown": 4.300,
        "angler": true,
        "approach": 265.000
      },
      "ay": {
        "name": "AY",
        "label": "อาย · Love Tes Trap / Heart Storm",
        "color": "#ff84c7",
        "hp": 100.000,
        "speed": 234.000,
        "damage": 7.000,
        "rate": 1.080,
        "reach": 62.000,
        "spin": 0.000,
        "type": "blade",
        "armor": 1.000,
        "love": true,
        "approach": 210.000
      },
      "ing": {
        "name": "INGFA",
        "label": "ผอ. อิงฟ้า · Assembly Call",
        "color": "#f48db8",
        "hp": 100.000,
        "speed": 232.000,
        "damage": 8.000,
        "rate": 1.150,
        "type": "shot",
        "bullet": 510.000,
        "school": true
      },
      "pi": {
        "name": "PEE",
        "label": "พี · Frog Barrage / Geometry",
        "color": "#ffb347",
        "hp": 100.000,
        "speed": 236.000,
        "damage": 2.600,
        "rate": 0.270,
        "type": "shot",
        "bullet": 660.000,
        "frogger": true
      },
      "nueng": {
        "name": "NUENG",
        "label": "ครูหนึ่ง · Physics Quiz",
        "color": "#79e3bd",
        "hp": 100.000,
        "speed": 238.000,
        "damage": 7.200,
        "rate": 0.920,
        "type": "shot",
        "bullet": 650.000,
        "physics": true
      },
      "mint": {
        "name": "MINT",
        "label": "ครูมิ้นท์ · Red Hand Stick",
        "color": "#45c2a0",
        "hp": 100.000,
        "speed": 238.000,
        "damage": 11.500,
        "rate": 0.720,
        "type": "stick",
        "stick": true,
        "approach": 500.000
      },
      "sirat": {
        "name": "SIRAT",
        "label": "ครูศิรัต · Ranat Rhythm",
        "color": "#649fff",
        "hp": 100.000,
        "speed": 238.000,
        "damage": 3.800,
        "rate": 0.950,
        "type": "shot",
        "bullet": 620.000,
        "slow": 0.140,
        "music": true
      },
      "immortal": {
        "name": "IMMORTAL",
        "label": "Immortal · บอลอมตะทดสอบ",
        "color": "#b4ffe1",
        "hp": 100.000,
        "speed": 220.000,
        "damage": 0.000,
        "rate": 1.000,
        "reach": 0.000,
        "spin": 0.000,
        "type": "dummy",
        "immortal": true
      }
    },
    "LUNGE": {
      "initial": 1.250,
      "cooldown": 3.900,
      "min": 160.000,
      "max": 360.000,
      "distance": 100.000,
      "fraction": 0.700,
      "duration": 0.200
    },
    "ULT": {
      "initial": 6.000,
      "cooldown": 14.000,
      "wallInterval": 0.225,
      "dropInterval": 0.360,
      "fallTime": 0.480,
      "dodge": 0.240,
      "damage": 4.000,
      "range": 46.000,
      "houseFallTime": 0.780,
      "houseDodge": 0.380,
      "houseDamage": 6.000,
      "houseRange": 75.000,
      "dotDamageFactor": 1.000
    },
    "ASSEMBLY": {
      "initial": 2.800,
      "cooldown": 7.500,
      "warning": 0.650,
      "travel": 1.200,
      "fade": 0.250,
      "damageNear": 18.000,
      "damageMid": 14.000,
      "damageFar": 10.000,
      "damageEdge": 7.000,
      "stunNear": 0.480,
      "stunMid": 0.340,
      "stunFar": 0.220,
      "stunEdge": 0.120,
      "slowNear": 1.350,
      "slowMid": 1.000,
      "slowFar": 0.720,
      "slowEdge": 0.460,
      "quote": "เสียง 1500 คนไม่ดังเลยย"
    },
    "LOVE": {
      "min": 4.000,
      "max": 5.000,
      "life": 3.000,
      "radius": 48.000,
      "dps": 6.200,
      "aimEvery": 4.000,
      "lead": 0.440,
      "scatter": 25.000,
      "slowFactor": 0.500,
      "extraSlowFactor": 0.750,
      "minSpeedFactor": 0.250,
      "flight": 0.250,
      "firstThrow": 0.100,
      "damageInterval": 0.250
    },
    "BANK": {
      "initial": 4.500,
      "cooldown": 11.000,
      "count": 3.000,
      "interval": 0.220,
      "speed": 830.000,
      "radius": 10.000,
      "damage": 3.500,
      "life": 2.300
    },
    "HEART": {
      "initial": 3.500,
      "cooldown": 12.000,
      "count": 3.000,
      "interval": 0.500,
      "flight": 0.550,
      "lock": 0.120,
      "radius": 84.000,
      "damage": 8.000,
      "slow": 0.500,
      "fade": 0.320,
      "deficit": 15.000
    },
    "BLUEPRINT": {
      "half": 68.000,
      "hp": 36.000,
      "life": 2.400,
      "initial": 1.800,
      "cooldown": 5.000,
      "retry": 0.450
    },
    "CLING": {
      "initial": 0.450,
      "cooldown": 1.180,
      "life": 0.840,
      "bites": [0.660, 0.420, 0.180],
      "stun": 0.180,
      "slow": 0.200,
      "holdSlow": 0.140,
      "holdStun": 0.090,
      "immune": 1.000,
      "releaseKick": 92.000
    },
    "R15": {
      "initial": 2.200,
      "speed": 780.000,
      "life": 1.300,
      "spawnBack": 85.000,
      "leadMax": 0.250,
      "leadFactor": 0.800,
      "wallRadius": 29.000,
      "hitRadius": 25.000,
      "stun": 0.240,
      "kickFactor": 0.260,
      "exitMargin": 55.000
    },
    "REEL": {
      "initial": 0.350,
      "life": 1.020,
      "tickInterval": 0.120,
      "tickFactor": 0.160,
      "tickMin": 1.100,
      "stun": 0.220,
      "slow": 0.220,
      "holdStun": 0.160,
      "holdSlow": 0.200,
      "immune": 1.000,
      "minReleaseCooldown": 1.000,
      "throwMin": 800.000,
      "throwMax": 1150.000,
      "throwFactor": 1.200,
      "throwTime": 0.250,
      "counterBites": [0.180, 0.420, 0.660],
      "counterRecovery": 0.340,
      "outsideDamageFactor": 1.000,
      "counterBiteFactor": 1.000
    },
    "SHARK": {
      "initial": 1.400,
      "lock": 0.320,
      "impact": 0.580,
      "life": 1.080,
      "radius": 56.000,
      "stun": 0.280,
      "kick": 125.000
    },
    "QUIZ": {
      "initial": 2.600,
      "cooldown": 6.500,
      "count": 3.000,
      "interval": 0.500,
      "flight": 0.800,
      "dodge": 0.320,
      "radius": 62.000,
      "damage": 8.200,
      "stun": 0.160,
      "fade": 0.300
    },
    "STICK": {
      "reach": 85.000,
      "headRadius": 12.000,
      "windup": 0.075,
      "swing": 0.145,
      "recover": 0.060,
      "arc": 2.600,
      "lead": 0.065,
      "kick": 72.000,
      "comboInitial": 2.600,
      "comboCooldown": 5.500,
      "comboCount": 3.000,
      "comboDamage": 9.500,
      "comboInterval": 0.310,
      "comboKick": 48.000,
      "retreatDistance": 110.000,
      "holdDistance": 135.000,
      "retreatFactor": 0.800,
      "holdFactor": 0.250
    },
    "MUSIC": {
      "beatGap": 0.150,
      "meleeRange": 92.000,
      "noteRadius": 7.000,
      "meleeKick": 24.000,
      "initial": 2.800,
      "cooldown": 7.000,
      "triggerRange": 215.000,
      "radius": 210.000,
      "warning": 0.350,
      "interval": 0.420,
      "travel": 0.460,
      "fade": 0.160,
      "count": 3.000,
      "damage": 6.500,
      "slow": 0.250,
      "kick": 45.000,
      "quote": "สาระแน!"
    },
    "COMBAT": {
      "slowFactor": 0.610,
      "stunFactor": 0.340,
      "shotLife": 2.500,
      "shotRadius": 4.000,
      "schoolRadius": 15.000,
      "shotLeadMax": 0.280,
      "shotLeadFactor": 0.520,
      "shotSpread": 0.370,
      "bladeKick": 90.000,
      "contactCooldown": 0.450,
      "contactMinSpeed": 70.000,
      "contactDamageDivisor": 120.000,
      "contactMinDamage": 1.500,
      "contactMaxDamage": 4.000
    }
  };
 const modes = {
    "1v1": {
      "classes": {
        "mint": {
          "damage": 11.200,
          "rate": 0.740,
          "approach": 575.000
        },
        "ay": {
          "damage": 7.650,
          "rate": 1.020,
          "reach": 70.000,
          "approach": 220.000
        },
        "tes": {
          "damage": 9.900,
          "sharkDamage": 21.900,
          "sharkCooldown": 4.350
        },
        "kao": {
          "bikeDamage": 22.000,
          "bikeCooldown": 3.400
        },
        "nueng": {
          "damage": 7.550
        },
        "pi": {
          "damage": 2.575
        }
      },
      "LOVE": {
        "aimEvery": 3.000,
        "dps": 6.150
      },
      "STICK": {
        "comboDamage": 9.400
      },
      "ULT": {
        "dotDamageFactor": 0.650
      },
      "REEL": {
        "counterBiteFactor": 0.980
      },
      "QUIZ": {
        "cooldown": 6.350
      }
    },
    "2v2": {
      "classes": {
        "tes": {
          "damage": 10.950,
          "sharkDamage": 24.000,
          "sharkCooldown": 4.000
        }
      },
      "MUSIC": {
        "damage": 6.000,
        "cooldown": 7.300
      },
      "LOVE": {
        "dps": 5.900
      },
      "QUIZ": {
        "damage": 9.000,
        "cooldown": 6.200
      },
      "ASSEMBLY": {
        "damageNear": 16.500,
        "damageMid": 12.500,
        "damageFar": 9.500,
        "damageEdge": 6.500,
        "cooldown": 8.650,
        "slowNear": 1.200,
        "slowMid": 0.900,
        "slowFar": 0.650,
        "slowEdge": 0.420
      },
      "REEL": {
        "outsideDamageFactor": 0.850
      },
      "STICK": {
        "retreatFactor": 0.000,
        "holdFactor": 1.000
      }
    }
  };
 function freeze(value){if(value&&typeof value==='object'){for(const v of Object.values(value))freeze(v);Object.freeze(value);}return value;}
 freeze(base);freeze(modes);
 function merge(target,patch){for(const [key,value] of Object.entries(patch)){if(value&&typeof value==='object'&&!Array.isArray(value))merge(target[key]??={},value);else target[key]=value;}return target;}
 return Object.freeze({version:'2.2.20',base,modes,create(mode){return merge(JSON.parse(JSON.stringify(base)),modes[mode==='2v2'?'2v2':'1v1']);}});
})();
