// Qué hay en cada espacio y dónde.
// [objeto, x, z, giro en grados, { y, sobre, id, args, s: escala, rx, rz }]
// "sobre" enlaza un objeto con el que tiene debajo: si quitas la mesa, se va lo de encima.
export const ESPACIOS = {
  piso: {
    lado: 5.2, alto: 2.65, suelo: 'madera', ventana: true, puerta: true,
    cosas: [
      ['alfombra', -.35, .75, 0],
      ['armario', -1.72, -2.2, 0, { id: 'arm' }], ['maleta', -1.95, -2.2, 0, { y: 2.13, sobre: 'arm', rx: 90, s: .9 }], ['caja', -1.3, -2.2, 8, { y: 2.13, sobre: 'arm', args: [.45, .3, .4] }],
      ['libreria', -.42, -2.38, 0], ['nevera', .5, -2.15, 0, { id: 'nev' }], ['caja', .5, -2.15, -10, { y: 1.76, sobre: 'nev', args: [.5, .32, .42] }],
      ['lavadora', 1.2, -2.2, 0, { id: 'lav' }], ['micro', 1.2, -2.2, 6, { y: .85, sobre: 'lav' }],
      ['mueblebajo', -2.3, -.95, 90, { id: 'mueble' }], ['tele', -2.28, -.95, 90, { y: .5, sobre: 'mueble' }],
      ['lampara', -2.25, .05, 0], ['colchon', -2.32, 1.55, 90, { rz: 0, rx: -7 }],
      ['sofa', -.9, .3, 25], ['mesita', -.35, 1.45, 0, { id: 'mesita' }], ['caja', -.35, 1.42, 25, { y: .42, sobre: 'mesita', args: [.4, .28, .32] }],
      ['sillon', 1.0, 1.55, -55], ['mesa', 1.15, -.65, 12, { id: 'mesa' }], ['sillareves', .95, -.68, 20, { y: .75, sobre: 'mesa' }], ['cajaabierta', 1.42, -.55, -6, { y: .75, sobre: 'mesa', s: .8 }],
      ['silla', .35, -1.0, 100], ['silla', 2.1, -.3, -80],
      ['bici', 2.22, .75, 80, { rz: 0 }], ['bolsa', .3, .55, 0], ['bolsa', .62, .85, 60, { args: ['#3a4657', .85] }], ['bolsa', 1.95, 2.1, 20], ['bolsa', 1.5, 2.3, 80, { args: ['#3a4657', .8] }],
      ['caja', -1.55, 1.75, 12, { id: 'c1', args: [.6, .45, .5] }], ['caja', -1.52, 1.78, -8, { y: .45, sobre: 'c1', args: [.5, .36, .42] }], ['cajaabierta', -.95, 2.2, -14],
      ['caja', -2.2, 2.3, 5, { id: 'c5', args: [.5, .42, .44] }], ['caja', .75, 2.3, -12, { id: 'c6', args: [.55, .4, .45] }], ['caja', .78, 2.28, 14, { y: .4, sobre: 'c6', args: [.4, .3, .34] }],
      ['silla', -.15, -.55, 20], ['caja', 1.75, .85, 30, { args: [.46, .5, .4] }], ['bolsa', -.35, 2.35, 10, { args: ['#3a4657', .8] }], ['maleta', 1.1, .45, 30, { args: ['#b9553a'] }], ['cajaabierta', -1.75, .95, 30, { s: .9 }],
      ['ventilador', -1.75, -1.35, 40], ['planta', 2.2, -1.3, 0], ['alfombrarollo', .02, -2.3, 0, { rz: -4 }], ['guitarra', .3, 2.2, 30, { rx: -4 }],
      ['cuadro', -.42, -2.55, 0, { y: 1.95, args: [.7, .5] }], ['cuadro', 1.2, -2.55, 0, { y: 1.5, args: [.5, .6, '#b9553a'] }],
    ],
  },
  nave: {
    lado: 5.2, alto: 3.1, suelo: 'hormigon', chapa: true, persiana: true, claraboya: true,
    cosas: [
      ['estanteria', -1.7, -2.22, 0, { args: [1.6, 2.5] }], ['estanteria', -2.22, -1.0, 90, { args: [1.5, 2.5] }], ['estanteria', -2.22, .62, 90, { args: [1.5, 2.5] }],
      ['banco', -.1, -2.2, 0], ['escalera', 1.0, -2.4, 0, { rx: -6 }], ['chapas', -2.35, 1.95, 90, { rx: -8 }],
      ['carretilla', .55, .1, 35], ['palet', -.9, .45, 8, { id: 'p1', args: [3] }], ['caja', -.9, .45, 20, { y: 1.05, sobre: 'p1', args: [.55, .3, .45] }],
      ['palet', 1.55, 1.75, -6, { args: [2] }], ['palet', 1.6, -1.3, 5, { args: [2, '#5d86b8'], id: 'p3' }], ['jaula', 1.6, -1.3, 15, { y: .74, sobre: 'p3', s: .85 }],
      ['sacos', -.6, 1.75, -8], ['bidon', 2.2, -.15, 0], ['bidon', 2.25, .5, 0, { args: ['#b9553a'] }], ['bidon', 1.7, .22, 0, { args: ['#4f7a5e'], id: 'bid' }], ['cono', 1.7, .22, 0, { y: .84, sobre: 'bid' }],
      ['ruedas', .55, 2.05, 0], ['ruedas', .1, 1.45, 0, { args: [2] }], ['bobina', -1.6, 1.75, 60], ['torno', -.75, -1.0, 0],
      ['tubos', 2.3, -1.4, 0, { s: .8, oculto: true }], ['carro', .6, -1.15, 60], ['cono', -.15, 2.35, 0], ['cono', 1.1, 1.0, 0], ['jaula', -1.45, 2.3, 10, { s: .7, oculto: true }],
      ['bolsa', 2.25, 2.3, 0], ['cajaabierta', .95, 2.4, 10, { s: .9 }], ['caja', -1.45, -.15, 10, { args: [.5, .4, .42] }],
    ],
  },
  obra: {
    lado: 5.2, alto: 3.1, suelo: 'hormigon', chapa: true, persiana: true, claraboya: true,
    cosas: [
      ['andamio', -.9, -1.85, 0], ['escalera', -2.35, -.4, 90, { rx: -7 }], ['hormigonera', -1.3, .55, 35], ['sacos', .35, .1, 12], ['palet', 1.5, -1.0, -6, { args: [1] }],
      ['valla', -.3, 1.95, 8], ['valla', 1.35, 1.75, -14], ['cono', -1.45, 2.05, 0], ['cono', 2.2, .7, 0], ['chapas', -2.35, 1.35, 90, { rx: -8 }], ['tubos', .85, 1.0, 75, { s: .75 }], ['carro', 1.75, .15, 50],
    ],
  },
  herencia: {
    lado: 4.2, alto: 2.6, suelo: 'madera', ventana: true,
    cosas: [
      ['alfombra', .1, .6, 0, { s: .8 }], ['cama', -1.2, .7, 90], ['reloj', -1.75, -1.75, 45], ['comoda', -.75, -1.8, 0, { id: 'com' }], ['cuadro', -.95, -1.75, 0, { y: .92, sobre: 'com', args: [.34, .4, '#d49a90'] }], ['flexo', -.45, -1.8, 0, { y: .92, sobre: 'com' }],
      ['maquinacoser', .4, -1.8, 0], ['armario', 1.35, -1.75, 0], ['sillon', .95, .15, -40, { args: ['#7d3340'] }], ['lampara', 1.6, -.7, 0], ['mesita', .3, 1.2, 0, { id: 'm' }], ['cajaabierta', .3, 1.2, 20, { y: .42, sobre: 'm', s: .8 }],
      ['caja', 1.4, 1.4, 10, { id: 'c' }], ['caja', 1.4, 1.4, -8, { y: .4, sobre: 'c', args: [.42, .3, .36] }], ['maleta', -.2, 1.75, 30], ['cuadro', -.75, -2.05, 0, { y: 1.55, args: [.8, .55] }], ['cuadro', .35, -2.05, 0, { y: 1.4, args: [.45, .6, '#5d86b8'] }],
    ],
  },
  local: {
    lado: 4.2, alto: 2.7, suelo: 'baldosa', escaparate: true,
    cosas: [
      ['gondola', -1.2, -1.75, 0], ['gondola', .1, -1.75, 0], ['gondola', 1.4, -1.75, 0], ['mostrador', .5, 1.0, 15], ['perchero', -.95, .1, 60], ['gondola', -1.75, -.55, 90], ['maniqui', -1.6, 1.0, 40], ['maniqui', -1.1, 1.6, 60],
      ['gondola', .65, -.35, 0, { s: .9 }], ['caja', 1.75, .1, 10, { id: 'c' }], ['caja', 1.75, .1, -5, { y: .4, sobre: 'c', args: [.42, .3, .36] }], ['cajaabierta', -.3, 1.7, 0], ['bolsa', 1.7, 1.75, 0],
    ],
  },
  trastero: {
    lado: 2.9, alto: 2.5, suelo: 'hormigon', persiana: true,
    cosas: [
      ['estanteria', -.55, -1.1, 0, { args: [1.5, 2.1] }], ['colchon', -1.2, .1, 90, { rx: -6, s: .85 }], ['bici', .45, .35, 35], ['ruedas', 1.0, 1.0, 0], ['caja', .55, -1.05, 0, { id: 'a', args: [.6, .5, .5] }], ['caja', .55, -1.05, 8, { y: .5, sobre: 'a', id: 'b' }], ['caja', .55, -1.05, -8, { y: .9, sobre: 'b', args: [.4, .3, .35] }],
      ['ventilador', 1.15, -.7, 0], ['maleta', -.55, .3, 40], ['caja', -.7, 1.05, 10, { id: 'd' }], ['cajaabierta', -.7, 1.05, -8, { y: .4, sobre: 'd', s: .8 }], ['bolsa', .1, 1.15, 0], ['silla', -.35, -.45, 30], ['guitarra', -.9, -.3, 60],
    ],
  },
  oficina: {
    lado: 4.2, alto: 2.6, suelo: 'moqueta', ventana: true,
    cosas: [
      ['escritorio', -.7, -.6, 0, { id: 'e1' }], ['monitor', -.8, -.7, 8, { y: .75, sobre: 'e1' }], ['escritorio', .75, -.6, 0, { id: 'e2' }], ['monitor', .65, -.7, -8, { y: .75, sobre: 'e2' }], ['escritorio', .6, 1.0, 0, { id: 'e3' }], ['monitor', .5, .9, 0, { y: .75, sobre: 'e3' }], ['flexo', 1.05, .9, 0, { y: .75, sobre: 'e3' }],
      ['sillaoficina', -.75, .05, 170], ['sillaoficina', .7, .1, 200], ['sillaoficina', .5, 1.7, 160, { args: ['#b9553a'] }], ['archivador', -1.75, -1.7, 0], ['archivador', -1.25, -1.7, 0], ['archivador', -.75, -1.7, 0, { args: ['#7f9a78'] }], ['libreria', .3, -1.88, 0], ['impresora', 1.3, -1.75, 0],
      ['planta', -1.7, .3, 0], ['caja', -1.3, 1.3, 10, { id: 'c' }], ['caja', -1.3, 1.3, -10, { y: .4, sobre: 'c', args: [.42, .3, .36] }], ['cajaabierta', -.55, 1.75, 10], ['cuadro', .3, -2.05, 0, { y: 1.95, args: [.8, .45, '#5d86b8'] }],
    ],
  },
};
for (const e of Object.values(ESPACIOS)) e.cosas = e.cosas.filter(c => !c[4]?.oculto);
