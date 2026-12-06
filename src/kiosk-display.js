import * as THREE from 'three';

export function clearDisplay(group) {
    const geometries = new Set(), materials = new Set();
    group.traverse(object => { if (object.geometry) geometries.add(object.geometry); if (object.material) materials.add(object.material); });
    geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); group.clear();
}

// Objets schématiques, placés dans le repère local du kiosque (façade vers +Z).
export function buildDisplay(group, { category, variant, width, id }) {
    const materials = new Map(), cube = new THREE.BoxGeometry(1, 1, 1);
    const sphere = new THREE.SphereGeometry(1, 8, 6);
    function material(color) {
        if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .85 }));
        return materials.get(color);
    }
    function mesh(geometry, color, x, y, z, sx, sy, sz) {
        const object = new THREE.Mesh(geometry, material(color)); object.position.set(x, y, z); object.scale.set(sx, sy, sz);
        object.castShadow = object.receiveShadow = true; object.userData.id = id; group.add(object); return object;
    }
    const box = (w, h, d, x, y, z, color) => mesh(cube, color, x, y, z, w, h, d);
    const ball = (rx, ry, rz, x, y, z, color) => mesh(sphere, color, x, y, z, rx, ry, rz);
    function cylinder(radius, height, x, y, z, color, top = radius) {
        return mesh(new THREE.CylinderGeometry(top, radius, 1, 10), color, x, y, z, 1, height, 1);
    }
    function ring(radius, x, y, z, color) { return mesh(new THREE.TorusGeometry(radius, .018, 5, 12), color, x, y, z, 1, 1, 1); }
    const wood = '#a7845d', cream = '#e9dec9', dark = '#435248';
    const tones = ['#798b75', '#c18e73', '#d2b56e', '#e7ddc9', '#987d88'];
    const spread = width * .65;
    if (category !== 'mode') {
        box(width * .82, 1.65, .18, 0, .86, -1.45, category === 'soins' ? '#dbcbd1' : '#d7bb8c');
        for (const height of [.55, 1.05, 1.55]) box(width * .86, .08, .45, 0, height, -1.32, wood);
    }
    if (category === 'livres') {
        for (const [row, base] of [.6, 1.1, 1.6].entries()) for (let i = 0; i < 9; i++) {
            const x = -spread / 2 + i * spread / 9;
            const height = .23 + ((i + row) % 3) * .07;
            const book = box(.12, height, .23, x, base + height / 2, -1.26, tones[(i + row) % tones.length]);
            if (i % 5 === 0) book.rotation.z = -.12;
            box(.09, .018, .008, x, base + height * .7, -1.14, cream);
        }
        for (let i = 0; i < 3; i++) box(.42, .06, .3, -.35, .99 + i * .06, .95, tones[i]);
        box(.36, .43, .05, .43, 1.17, .9, '#70846a').rotation.x = -.15;
    } else if (category === 'mode') {
        for (const x of [-spread / 2, spread / 2]) {
            box(.06, 1.9, .06, x, .98, -1.05, dark); box(.35, .06, .45, x, .08, -1.05, dark);
        }
        box(spread + .1, .06, .06, 0, 1.95, -1.05, dark);
        for (let i = 0; i < 4; i++) {
            const x = -spread * .36 + i * spread * .24;
            ring(.06, x, 1.96, -1.04, wood);
            box(.36, .53, .07, x, 1.45, -1.01, tones[i]);
            box(.16, .25, .07, x - .23, 1.58, -1.01, tones[i]).rotation.z = -.45;
            box(.16, .25, .07, x + .23, 1.58, -1.01, tones[i]).rotation.z = .45;
            box(.09, .03, .08, x, 1.71, -1, cream);
        }
        box(.38, .31, .18, -.4, 1.1, 1, '#bc8665'); ring(.12, -.4, 1.33, 1, '#86654a');
        for (let i = 0; i < 3; i++) box(.45, .055, .34, .35, .98 + i * .055, 1, tones[i]);
    } else if (category === 'alimentation' && variant === 'coffee') {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
            const x = -spread * .4 + i * spread * .16, y = .6 + row * .5;
            box(.22, .32, .15, x, y + .16, -1.3, '#e7dfcd'); box(.16, .15, .01, x, y + .15, -1.218, tones[(row + i) % 3]);
        }
        box(.68, .38, .32, -.42, 1.15, .96, '#405049'); box(.58, .04, .37, -.42, 1.36, .96, '#cec9bc');
        for (const x of [-.59, -.26]) { cylinder(.065, .12, x, 1, 1.08, cream); box(.035, .12, .04, x, 1.2, 1.14, '#c5beb0'); }
        cylinder(.1, .35, .47, 1.13, .92, '#8a765d'); cylinder(.13, .17, .47, 1.4, .92, '#aabc9b');
    } else if (category === 'alimentation' && variant === 'groceries') {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
            const x = -spread * .35 + i * spread * .175, y = .6 + row * .5;
            cylinder(.1, .25, x, y + .13, -1.28, tones[(row + i) % tones.length]);
            cylinder(.11, .035, x, y + .27, -1.28, '#cbb381');
        }
        box(.7, .1, .36, -.25, 1, 1, wood);
        for (let i = 0; i < 3; i++) ball(.09, .1, .09, -.47 + i * .2, 1.13, 1, tones[i]);
        box(.22, .34, .15, .43, 1.13, 1, cream);
    } else if (category === 'alimentation') {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
            const x = -spread * .33 + i * spread * .22, y = .67 + row * .5;
            box(.43, .07, .32, x, y - .06, -1.29, '#8b684c');
            const loaf = ball(.19, .12, .13, x, y + .04, -1.25, i % 2 ? '#c69b59' : '#dfbc7f');
            if (i % 2) loaf.scale.x *= 1.2;
            for (let j = 0; j < 2; j++) box(.025, .018, .15, x - .06 + j * .12, y + .15, -1.25, '#efe0ba');
        }
        box(.64, .07, .38, -.33, .98, 1, wood);
        for (const x of [-.5, -.18]) ball(.14, .1, .12, x, 1.08, 1, '#d1a066');
        cylinder(.17, .15, .4, 1.04, 1, '#af7659'); cylinder(.18, .035, .4, 1.14, 1, '#e9d9b8');
    } else if (category === 'maison') {
        for (let i = 0; i < 5; i++) {
            const x = -spread * .38 + i * spread * .19, y = i % 2 ? 1.1 : .6;
            cylinder(.11, .23, x, y + .12, -1.26, tones[i], .13);
            for (let j = 0; j < 3; j++) {
                const offset = (j - 1) * .07;
                box(.014, .35, .014, x + offset, y + .4, -1.26, '#647c56');
                ball(.09, .07, .07, x + offset, y + .58 + j * .025, -1.26, ['#c1838a', '#ddbf8d', '#e7d6bf'][j]);
            }
        }
        for (const x of [-.42, .4]) {
            cylinder(.14, .25, x, 1.06, 1, '#d7c4a0', .1);
            for (let i = 0; i < 3; i++) ball(.11, .18, .08, x + (i - 1) * .07, 1.4, 1, '#70846a');
        }
        for (const x of [-spread * .3, spread * .3]) cylinder(.16, .28, x, 1.73, -1.27, '#c0967e', .1);
    } else if (category === 'soins') {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) {
            const x = -spread * .4 + i * spread * .16, y = .6 + row * .5;
            if (i % 2) {
                cylinder(.07, .24, x, y + .12, -1.28, tones[(i + row) % tones.length]);
                cylinder(.045, .06, x, y + .27, -1.28, dark);
            } else box(.22, .14, .16, x, y + .07, -1.28, tones[(i + row) % tones.length]);
        }
        box(.68, .035, .35, -.3, .97, 1, '#ceb28e');
        for (let i = 0; i < 3; i++) box(.16, .07, .21, -.5 + i * .2, 1.02, 1, tones[i]);
        cylinder(.085, .3, .43, 1.1, .98, '#c49c72'); cylinder(.05, .05, .43, 1.28, .98, dark);
    } else if (category === 'artisanat' && variant === 'candles') {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
            const x = -spread * .35 + i * spread * .175, y = .6 + row * .5;
            cylinder(.12, .23, x, y + .115, -1.28, tones[(i + row) % tones.length]);
            cylinder(.1, .015, x, y + .24, -1.28, '#e9dfc7'); box(.012, .04, .012, x, y + .26, -1.28, '#655549');
        }
        for (const x of [-.4, .37]) { cylinder(.15, .25, x, 1.07, 1, x < 0 ? '#c4a594' : '#899578'); cylinder(.13, .015, x, 1.2, 1, '#e9dfc7'); }
    } else if (category === 'artisanat' && variant === 'jewelry') {
        for (const x of [-spread * .3, 0, spread * .3]) {
            box(.045, .55, .045, x, 1.34, -1.13, dark); box(.43, .04, .04, x, 1.62, -1.13, dark);
            for (const dx of [-.13, .13]) ring(.075, x + dx, 1.49, -1.09, '#c6a36b');
        }
        for (let i = 0; i < 3; i++) {
            box(.3, .04, .26, -.48 + i * .48, .98, 1, '#efe6d5'); ring(.07, -.48 + i * .48, 1.02, 1, '#bb9862').rotation.x = -Math.PI / 2;
        }
        for (const x of [-.6, .6]) { ball(.12, .15, .1, x, 1.75, -1.27, '#bc9569'); ball(.09, .09, .08, x, 1.94, -1.27, '#bc9569'); }
    } else if (category === 'artisanat') {
        for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) {
            const x = -spread * .32 + i * spread * .21, y = .6 + row * .5;
            cylinder(.12, .27, x, y + .135, -1.28, tones[(i + row) % tones.length], i % 2 ? .07 : .14);
        }
        for (const x of [-.4, .4]) cylinder(.16, .28, x, 1.1, 1, x < 0 ? '#c0967e' : '#839078', .11);
    } else if (category === 'services') {
        for (const x of [-spread * .25, spread * .25]) {
            box(.05, .47, .06, x, 1.28, -1.15, '#bc9569').rotation.z = .25;
            box(.3, .09, .13, x - .06, 1.52, -1.14, '#56625b');
            box(.34, .16, .2, x, .71, -1.25, '#8b6b53'); cylinder(.09, .26, x + .07, .89, -1.25, '#8b6b53');
        }
        box(.42, .15, .24, -.28, 1.03, 1, '#86644b'); cylinder(.1, .27, -.17, 1.2, 1, '#86644b');
        box(.28, .035, .2, .4, .99, 1, '#d2b58a');
    } else {
        for (let i = 0; i < 3; i++) cylinder(.1, .3, -.6 + i * .6, 1.24, -1.27, tones[i]);
    }
    // Les géométries non employées ne sont jamais ajoutées au graphe.
    if (!group.children.some(child => child.geometry === sphere)) sphere.dispose();
}
